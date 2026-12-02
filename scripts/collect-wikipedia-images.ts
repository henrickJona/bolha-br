import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { findFreeLicensedPhoto } from "../app/lib/wikipedia";

const adapter = new PrismaPg(process.env.DIRECT_URL!);
const prisma = new PrismaClient({ adapter });

const DELAY_MS = 250;
const RECHECK_AFTER_DAYS = 90;

async function main() {
  const since = new Date(Date.now() - RECHECK_AFTER_DAYS * 24 * 60 * 60 * 1000);
  const candidates = await prisma.influencer.findMany({
    where: {
      imageUrl: null,
      OR: [{ wikipediaCheckedAt: null }, { wikipediaCheckedAt: { lt: since } }],
    },
    select: { id: true, name: true },
  });

  console.log(`Checking ${candidates.length} influencer(s) without a photo yet...`);

  let found = 0;
  for (const c of candidates) {
    try {
      const photo = await findFreeLicensedPhoto(c.name);
      if (photo) {
        await prisma.influencer.update({
          where: { id: c.id },
          data: {
            imageUrl: photo.imageUrl,
            imageCredit: photo.imageCredit,
            imageSourceUrl: photo.imageSourceUrl,
            wikipediaCheckedAt: new Date(),
          },
        });
        found++;
        console.log(`+ ${c.name} -> ${photo.imageCredit}`);
      } else {
        await prisma.influencer.update({
          where: { id: c.id },
          data: { wikipediaCheckedAt: new Date() },
        });
      }
    } catch (err) {
      console.error(`Failed for "${c.name}":`, err instanceof Error ? err.message : err);
    }
    await new Promise((r) => setTimeout(r, DELAY_MS));
  }

  console.log(`\nDone. Found a free-licensed photo for ${found} of ${candidates.length} influencer(s).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
