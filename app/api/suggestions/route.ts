import { getDb } from "../../lib/db";

const MAX_LEN = 1000;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const type = body?.type;
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  const name = typeof body?.name === "string" ? body.name.trim() : null;
  const link = typeof body?.link === "string" ? body.link.trim() : null;

  if (type !== "influencer" && type !== "feedback") {
    return Response.json({ error: "invalid type" }, { status: 400 });
  }
  if (type === "influencer" && !name) {
    return Response.json({ error: "name is required for influencer suggestions" }, { status: 400 });
  }
  if (type === "feedback" && !message) {
    return Response.json({ error: "message is required for feedback" }, { status: 400 });
  }
  if (message.length > MAX_LEN || (name && name.length > MAX_LEN) || (link && link.length > MAX_LEN)) {
    return Response.json({ error: "too long" }, { status: 400 });
  }

  const db = getDb();
  await db.suggestion.create({
    data: { type, name: name || null, link: link || null, message },
  });

  return Response.json({ ok: true });
}
