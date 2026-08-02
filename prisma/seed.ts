// prisma/seed.ts
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Очищення старих даних...");
  await prisma.booking.deleteMany();
  await prisma.table.deleteMany();
  await prisma.room.deleteMany();

  console.log("Створення переговорної...");
  const room = await prisma.room.create({
    data: {
      name: "Переговорна №1",
      capacity: 8,
      tables: {
        create: [
          { name: "Столик A" },
          { name: "Столик B" },
          { name: "Столик C" },
        ],
      },
    },
    include: { tables: true },
  });

  console.log("Створено кімнату:", room.name);
  console.log(
    "Столики:",
    room.tables.map((t) => t.name).join(", ")
  );

  console.log("Створення другої переговорної...");
  await prisma.room.create({
    data: {
      name: "Переговорна №2",
      capacity: 4,
      tables: {
        create: [{ name: "Столик A" }, { name: "Столик B" }],
      },
    },
  });

  console.log("Готово ✅");
}

main()
  .catch((e) => {
    console.error("Помилка при заповненні бази:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });