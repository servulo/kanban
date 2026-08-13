import type { Prisma } from "@prisma/client";
import { prisma } from "./db.js";

export async function logActivity(data: {
  boardId: string;
  cardId?: string | null;
  type: string;
  message: string;
}) {
  return prisma.activity.create({
    data: {
      boardId: data.boardId,
      cardId: data.cardId ?? null,
      type: data.type,
      message: data.message,
    },
  });
}

export const cardInclude = {
  tags: { include: { tag: true } },
} satisfies Prisma.CardInclude;

export function mapCard<T extends { tags: { tag: unknown }[] }>(card: T) {
  return {
    ...card,
    tags: card.tags.map((entry) => entry.tag),
  };
}
