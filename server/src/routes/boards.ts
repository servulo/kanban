import { Router } from "express";
import { prisma } from "../db.js";
import { logActivity } from "../helpers.js";
import { param } from "../params.js";

export const boardsRouter = Router();

boardsRouter.put("/reorder", async (req, res) => {
  const ids = req.body?.ids as string[] | undefined;
  if (!Array.isArray(ids)) {
    res.status(400).json({ error: "Lista de ids inválida." });
    return;
  }

  await prisma.$transaction(
    ids.map((id, position) =>
      prisma.board.update({ where: { id }, data: { position } }),
    ),
  );

  res.json({ ok: true });
});

boardsRouter.get("/", async (_req, res) => {
  const boards = await prisma.board.findMany({
    orderBy: { position: "asc" },
    include: {
      _count: { select: { columns: true } },
    },
  });
  res.json(boards);
});

boardsRouter.post("/", async (req, res) => {
  const name = String(req.body?.name ?? "").trim();
  if (!name) {
    res.status(400).json({ error: "Nome do quadro é obrigatório." });
    return;
  }

  const max = await prisma.board.aggregate({ _max: { position: true } });
  const board = await prisma.board.create({
    data: {
      name,
      position: (max._max.position ?? -1) + 1,
      columns: {
        create: [
          { name: "A Fazer", position: 0 },
          { name: "Em Progresso", position: 1 },
          { name: "Concluído", position: 2 },
        ],
      },
    },
    include: { columns: { orderBy: { position: "asc" } } },
  });

  await logActivity({
    boardId: board.id,
    type: "board_created",
    message: `Quadro "${board.name}" criado.`,
  });

  res.status(201).json(board);
});

boardsRouter.get("/:boardId", async (req, res) => {
  const board = await prisma.board.findUnique({
    where: { id: param(req, "boardId") },
    include: {
      columns: {
        orderBy: { position: "asc" },
        include: {
          cards: {
            orderBy: { position: "asc" },
            include: {
              tags: { include: { tag: true } },
            },
          },
        },
      },
      tags: { orderBy: { name: "asc" } },
    },
  });

  if (!board) {
    res.status(404).json({ error: "Quadro não encontrado." });
    return;
  }

  res.json({
    ...board,
    columns: board.columns.map((column) => ({
      ...column,
      cards: column.cards.map((card) => ({
        ...card,
        tags: card.tags.map((entry) => entry.tag),
      })),
    })),
  });
});

boardsRouter.patch("/:boardId", async (req, res) => {
  const name = String(req.body?.name ?? "").trim();
  if (!name) {
    res.status(400).json({ error: "Nome do quadro é obrigatório." });
    return;
  }

  try {
    const board = await prisma.board.update({
      where: { id: param(req, "boardId") },
      data: { name },
    });
    await logActivity({
      boardId: board.id,
      type: "board_renamed",
      message: `Quadro renomeado para "${board.name}".`,
    });
    res.json(board);
  } catch {
    res.status(404).json({ error: "Quadro não encontrado." });
  }
});

boardsRouter.delete("/:boardId", async (req, res) => {
  try {
    await prisma.board.delete({ where: { id: param(req, "boardId") } });
    res.status(204).end();
  } catch {
    res.status(404).json({ error: "Quadro não encontrado." });
  }
});
