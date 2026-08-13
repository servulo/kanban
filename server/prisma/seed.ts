import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.board.count();
  if (existing > 0) {
    console.log("Banco já possui dados. Seed ignorado.");
    return;
  }

  const board = await prisma.board.create({
    data: {
      name: "Meu quadro",
      position: 0,
      columns: {
        create: [
          { name: "A Fazer", position: 0 },
          { name: "Em Progresso", position: 1 },
          { name: "Concluído", position: 2 },
        ],
      },
      tags: {
        create: [
          { name: "estudos", color: "#1d6f8a" },
          { name: "pessoal", color: "#2a9d8f" },
          { name: "projeto", color: "#c4783a" },
        ],
      },
    },
    include: { columns: true },
  });

  await prisma.activity.create({
    data: {
      boardId: board.id,
      type: "board_created",
      message: `Quadro "${board.name}" criado com as colunas iniciais.`,
    },
  });

  console.log(`Quadro inicial criado: ${board.name}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
