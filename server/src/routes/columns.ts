import { Router } from "express";
import { prisma } from "../db.js";
import { logActivity } from "../helpers.js";
import { param } from "../params.js";

export const columnsRouter = Router({ mergeParams: true });

columnsRouter.post("/", async (req, res) => {
  const boardId = param(req, "boardId");
  const name = String(req.body?.name ?? "").trim();
  if (!name) {
    res.status(400).json({ error: "Nome da coluna é obrigatório." });
    return;
  }

  const board = await prisma.board.findUnique({ where: { id: boardId } });
  if (!board) {
    res.status(404).json({ error: "Quadro não encontrado." });
    return;
  }

  const max = await prisma.column.aggregate({
    where: { boardId },
    _max: { position: true },
  });

  const column = await prisma.column.create({
    data: {
      boardId,
      name,
      position: (max._max.position ?? -1) + 1,
    },
  });

  await logActivity({
    boardId,
    type: "column_created",
    message: `Coluna "${column.name}" criada.`,
  });

  res.status(201).json(column);
});

columnsRouter.put("/reorder", async (req, res) => {
  const boardId = param(req, "boardId");
  const ids = req.body?.ids as string[] | undefined;
  if (!Array.isArray(ids)) {
    res.status(400).json({ error: "Lista de ids inválida." });
    return;
  }

  await prisma.$transaction(
    ids.map((id, position) =>
      prisma.column.update({
        where: { id },
        data: { position, boardId },
      }),
    ),
  );

  await logActivity({
    boardId,
    type: "columns_reordered",
    message: "Colunas reordenadas.",
  });

  res.json({ ok: true });
});

columnsRouter.patch("/:columnId", async (req, res) => {
  const name = String(req.body?.name ?? "").trim();
  if (!name) {
    res.status(400).json({ error: "Nome da coluna é obrigatório." });
    return;
  }

  try {
    const column = await prisma.column.update({
      where: { id: param(req, "columnId") },
      data: { name },
    });
    await logActivity({
      boardId: column.boardId,
      type: "column_renamed",
      message: `Coluna renomeada para "${column.name}".`,
    });
    res.json(column);
  } catch {
    res.status(404).json({ error: "Coluna não encontrada." });
  }
});

columnsRouter.delete("/:columnId", async (req, res) => {
  try {
    const column = await prisma.column.delete({
      where: { id: param(req, "columnId") },
    });
    await logActivity({
      boardId: column.boardId,
      type: "column_deleted",
      message: `Coluna "${column.name}" removida.`,
    });
    res.status(204).end();
  } catch {
    res.status(404).json({ error: "Coluna não encontrada." });
  }
});
