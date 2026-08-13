import { Router } from "express";
import { prisma } from "../db.js";
import { logActivity } from "../helpers.js";

export const moveRouter = Router();

moveRouter.put("/move", async (req, res) => {
  const { cardId, toColumnId, toPosition } = req.body ?? {};
  if (!cardId || !toColumnId || typeof toPosition !== "number") {
    res.status(400).json({ error: "Dados de movimentação inválidos." });
    return;
  }

  const card = await prisma.card.findUnique({
    where: { id: cardId },
    include: { column: true },
  });
  const toColumn = await prisma.column.findUnique({ where: { id: toColumnId } });

  if (!card || !toColumn) {
    res.status(404).json({ error: "Cartão ou coluna não encontrados." });
    return;
  }

  await prisma.$transaction(async (tx) => {
    const fromColumnId = card.columnId;

    if (fromColumnId === toColumnId) {
      const siblings = await tx.card.findMany({
        where: { columnId: fromColumnId, NOT: { id: cardId } },
        orderBy: { position: "asc" },
      });
      siblings.splice(toPosition, 0, card);
      await Promise.all(
        siblings.map((item, index) =>
          tx.card.update({
            where: { id: item.id },
            data: { position: index, columnId: fromColumnId },
          }),
        ),
      );
    } else {
      const source = await tx.card.findMany({
        where: { columnId: fromColumnId, NOT: { id: cardId } },
        orderBy: { position: "asc" },
      });
      const target = await tx.card.findMany({
        where: { columnId: toColumnId },
        orderBy: { position: "asc" },
      });
      target.splice(toPosition, 0, card);

      await Promise.all([
        ...source.map((item, index) =>
          tx.card.update({
            where: { id: item.id },
            data: { position: index },
          }),
        ),
        ...target.map((item, index) =>
          tx.card.update({
            where: { id: item.id },
            data: { position: index, columnId: toColumnId },
          }),
        ),
      ]);
    }
  });

  const moved = card.columnId !== toColumnId;
  await logActivity({
    boardId: card.column.boardId,
    cardId: card.id,
    type: moved ? "card_moved" : "card_reordered",
    message: moved
      ? `Cartão "${card.title}" movido para "${toColumn.name}".`
      : `Cartão "${card.title}" reordenado em "${toColumn.name}".`,
  });

  res.json({ ok: true });
});
