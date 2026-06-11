import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Creates a demo user (demo@taskboard.dev / password123) with one populated board,
// so the app shows something meaningful on first run.
async function main() {
  const email = "demo@taskboard.dev";
  await prisma.user.deleteMany({ where: { email } });

  const user = await prisma.user.create({
    data: { email, name: "Demo User", password: await bcrypt.hash("password123", 10) },
  });

  await prisma.board.create({
    data: {
      title: "Portfolio Sprint",
      ownerId: user.id,
      columns: {
        create: [
          {
            title: "To Do",
            position: 1,
            cards: { create: [{ title: "Write README", position: 1 }, { title: "Add tests", position: 2 }] },
          },
          {
            title: "In Progress",
            position: 2,
            cards: { create: [{ title: "Build Kanban UI", position: 1 }] },
          },
          {
            title: "Done",
            position: 3,
            cards: { create: [{ title: "Set up Prisma + JWT", position: 1 }] },
          },
        ],
      },
    },
  });

  console.log(`Seeded. Login with ${email} / password123`);
}

main().finally(() => prisma.$disconnect());
