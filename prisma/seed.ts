import { PrismaClient } from "@prisma/client";
import games from "../src/data/games.json";

const prisma = new PrismaClient();

async function main() {
  for (const game of games) {
    await prisma.game.upsert({
      where: { externalId: game.externalId },
      update: {},
      create: game,
    });
  }

  const demo = await prisma.user.upsert({
    where: { username: "demo" },
    update: {},
    create: { username: "demo", name: "Jogador Demo", bio: "Conta de exemplo do GameDiary." },
  });

  const hollow = await prisma.game.findUnique({ where: { slug: "hollow-knight" } });
  const elden = await prisma.game.findUnique({ where: { slug: "elden-ring" } });

  if (hollow && (await prisma.entry.count({ where: { userId: demo.id } })) === 0) {
    await prisma.entry.create({
      data: {
        userId: demo.id,
        gameId: hollow.id,
        rating: 10,
        status: "completed",
        review: "Melhor metroidvania que já joguei. O mapa te recompensa por prestar atenção.",
        liked: true,
        playedOn: new Date("2024-11-02"),
      },
    });
  }

  if (elden) {
    const existing = await prisma.entry.findFirst({ where: { userId: demo.id, gameId: elden.id } });
    if (!existing) {
      await prisma.entry.create({
        data: {
          userId: demo.id,
          gameId: elden.id,
          rating: 9,
          status: "playing",
          review: "Ainda no Limgrave e já perdi 40 horas.",
          playedOn: new Date("2025-01-15"),
        },
      });
    }
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
