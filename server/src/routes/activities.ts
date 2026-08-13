import { Router } from "express";
import { prisma } from "../db.js";
import { param } from "../params.js";

export const activitiesRouter = Router({ mergeParams: true });

activitiesRouter.get("/", async (req, res) => {
  const activities = await prisma.activity.findMany({
    where: { boardId: param(req, "boardId") },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  res.json(activities);
});
