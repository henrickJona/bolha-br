import { getDb } from "../../../../lib/db";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: pollId } = await params;
  const body = await req.json().catch(() => null);
  const optionId = body?.optionId;
  const voterId = body?.voterId;
  if (typeof optionId !== "string" || typeof voterId !== "string") {
    return Response.json({ error: "optionId and voterId are required" }, { status: 400 });
  }

  const db = getDb();
  const poll = await db.poll.findUnique({ where: { id: pollId }, select: { closesAt: true } });
  if (!poll) return Response.json({ error: "poll not found" }, { status: 404 });
  if (poll.closesAt.getTime() < Date.now()) {
    return Response.json({ error: "poll closed" }, { status: 409 });
  }

  const option = await db.pollOption.findUnique({ where: { id: optionId }, select: { pollId: true } });
  if (!option || option.pollId !== pollId) {
    return Response.json({ error: "invalid option for this poll" }, { status: 400 });
  }

  await db.pollVote.upsert({
    where: { pollId_voterId: { pollId, voterId } },
    create: { pollId, optionId, voterId },
    update: { optionId },
  });

  const options = await db.pollOption.findMany({
    where: { pollId },
    select: { id: true, _count: { select: { votes: true } } },
  });

  return Response.json({
    counts: Object.fromEntries(options.map((o) => [o.id, o._count.votes])),
  });
}
