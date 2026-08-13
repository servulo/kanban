import { Priority } from "@prisma/client";
import { Router } from "express";
import { prisma } from "../db.js";
import { cardInclude, logActivity, mapCard } from "../helpers.js";
import { param } from "../params.js";

export const cardsRouter = Router({ mergeParams: true });

function parsePriority(value: unknown): Priority {
  if (value === "baixa" || value === "media" || value === "alta") return value;
  return Priority.media;
}

cardsRouter.post("/", async (req, res) => {
  const columnId = param(req, "columnId");
  const title = String(req.body?.title ?? "").trim();
  if (!title) {
    res.status(400).json({ error: "Título é obrigatório." });
    return;
  }

  const column = await prisma.column.findUnique({ where: { id: columnId } });
  if (!column) {
    res.status(404).json({ error: "Coluna não encontrada." });
    return;
  }

  const max = await prisma.card.aggregate({
    where: { columnId },
    _max: { position: true },
  });

  const tagIds = Array.isArray(req.body?.tagIds)
    ? (req.body.tagIds as string[])
    : [];

  const dueDate = req.body?.dueDate ? new Date(req.body.dueDate) : null;

  const card = await prisma.card.create({
    data: {
      columnId,
      title,
      description: String(req.body?.description ?? ""),
      priority: parsePriority(req.body?.priority),
      dueDate,
      position: (max._max.position ?? -1) + 1,
      tags: {
        create: tagIds.map((tagId) => ({ tagId })),
      },
    },
    include: cardInclude,
  });

  await logActivity({
    boardId: column.boardId,
    cardId: card.id,
    type: "card_created",
    message: `Cartão "${card.title}" criado em "${column.name}".`,
  });

  res.status(201).json(mapCard(card));
});

cardsRouter.patch("/:cardId", async (req, res) => {
  const cardId = param(req, "cardId");
  const existing = await prisma.card.findUnique({
    where: { id: cardId },
    include: { column: true },
  });

  if (!existing) {
    res.status(404).json({ error: "Cartão não encontrado." });
    return;
  }

  const data: {
    title?: string;
    description?: string;
    priority?: Priority;
    dueDate?: Date | null;
  } = {};

  if (req.body?.title !== undefined) {
    const title = String(req.body.title).trim();
    if (!title) {
      res.status(400).json({ error: "Título é obrigatório." });
      return;
    }
    data.title = title;
  }
  if (req.body?.description !== undefined) {
    data.description = String(req.body.description);
  }
  if (req.body?.priority !== undefined) {
    data.priority = parsePriority(req.body.priority);
  }
  if (req.body?.dueDate !== undefined) {
    data.dueDate = req.body.dueDate ? new Date(req.body.dueDate) : null;
  }

  const tagIds = Array.isArray(req.body?.tagIds)
    ? (req.body.tagIds as string[])
    : null;

  const card = await prisma.$transaction(async (tx) => {
    if (tagIds) {
      await tx.cardTag.deleteMany({ where: { cardId } });
      if (tagIds.length) {
        await tx.cardTag.createMany({
          data: tagIds.map((tagId) => ({ cardId, tagId })),
        });
      }
    }

    return tx.card.update({
      where: { id: cardId },
      data,
      include: cardInclude,
    });
  });

  await logActivity({
    boardId: existing.column.boardId,
    cardId: card.id,
    type: "card_updated",
    message: `Cartão "${card.title}" atualizado.`,
  });

  res.json(mapCard(card));
});

cardsRouter.delete("/:cardId", async (req, res) => {
  const card = await prisma.card.findUnique({
    where: { id: param(req, "cardId") },
    include: { column: true },
  });

  if (!card) {
    res.status(404).json({ error: "Cartão não encontrado." });
    return;
  }

  await prisma.card.delete({ where: { id: card.id } });
  await logActivity({
    boardId: card.column.boardId,
    type: "card_deleted",
    message: `Cartão "${card.title}" removido.`,
  });

  res.status(204).end();
});
