import { Router } from "express";
import { prisma } from "../db.js";

export const notificationsRouter = Router();

function startOfToday() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

function endOfToday() {
  const date = startOfToday();
  date.setDate(date.getDate() + 1);
  return date;
}

notificationsRouter.get("/", async (_req, res) => {
  const now = new Date();
  const todayStart = startOfToday();
  const todayEnd = endOfToday();

  const cards = await prisma.card.findMany({
    where: {
      dueDate: { not: null },
      column: { name: { not: "Concluído" } },
    },
    include: {
      column: { include: { board: true } },
      tags: { include: { tag: true } },
    },
    orderBy: { dueDate: "asc" },
  });

  const overdue = cards.filter(
    (card) => card.dueDate && card.dueDate < todayStart,
  );
  const dueToday = cards.filter(
    (card) =>
      card.dueDate && card.dueDate >= todayStart && card.dueDate < todayEnd,
  );
  const upcoming = cards.filter(
    (card) =>
      card.dueDate &&
      card.dueDate >= todayEnd &&
      card.dueDate.getTime() - now.getTime() <= 3 * 24 * 60 * 60 * 1000,
  );

  const map = (card: (typeof cards)[number]) => ({
    id: card.id,
    title: card.title,
    dueDate: card.dueDate,
    priority: card.priority,
    boardId: card.column.boardId,
    boardName: card.column.board.name,
    columnName: card.column.name,
    tags: card.tags.map((entry) => entry.tag),
  });

  res.json({
    overdue: overdue.map(map),
    dueToday: dueToday.map(map),
    upcoming: upcoming.map(map),
    count: overdue.length + dueToday.length,
  });
});
