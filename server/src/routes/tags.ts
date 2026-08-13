import { Router } from "express";
import { prisma } from "../db.js";
import { logActivity } from "../helpers.js";
import { param } from "../params.js";

export const tagsRouter = Router({ mergeParams: true });

tagsRouter.get("/", async (req, res) => {
  const tags = await prisma.tag.findMany({
    where: { boardId: param(req, "boardId") },
    orderBy: { name: "asc" },
  });
  res.json(tags);
});

tagsRouter.post("/", async (req, res) => {
  const boardId = param(req, "boardId");
  const name = String(req.body?.name ?? "").trim().toLowerCase();
  const color = String(req.body?.color ?? "#2a9d8f");

  if (!name) {
    res.status(400).json({ error: "Nome da tag é obrigatório." });
    return;
  }

  try {
    const tag = await prisma.tag.create({
      data: { boardId, name, color },
    });
    await logActivity({
      boardId,
      type: "tag_created",
      message: `Tag "${tag.name}" criada.`,
    });
    res.status(201).json(tag);
  } catch {
    res.status(409).json({ error: "Já existe uma tag com esse nome." });
  }
});

tagsRouter.delete("/:tagId", async (req, res) => {
  try {
    const tag = await prisma.tag.delete({ where: { id: param(req, "tagId") } });
    await logActivity({
      boardId: tag.boardId,
      type: "tag_deleted",
      message: `Tag "${tag.name}" removida.`,
    });
    res.status(204).end();
  } catch {
    res.status(404).json({ error: "Tag não encontrada." });
  }
});
