import "dotenv/config";
import cors from "cors";
import express from "express";
import { prisma } from "./db.js";
import { activitiesRouter } from "./routes/activities.js";
import { boardsRouter } from "./routes/boards.js";
import { cardsRouter } from "./routes/cards.js";
import { columnsRouter } from "./routes/columns.js";
import { moveRouter } from "./routes/move.js";
import { notificationsRouter } from "./routes/notifications.js";
import { tagsRouter } from "./routes/tags.js";

const app = express();
const port = Number(process.env.PORT ?? 3001);
const origin = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

app.use(cors({ origin }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/boards", boardsRouter);
app.use("/api/boards/:boardId/columns", columnsRouter);
app.use("/api/columns/:columnId/cards", cardsRouter);
app.use("/api/cards", moveRouter);
app.use("/api/boards/:boardId/tags", tagsRouter);
app.use("/api/boards/:boardId/activities", activitiesRouter);
app.use("/api/notifications", notificationsRouter);

app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(err);
    res.status(500).json({ error: "Erro interno do servidor." });
  },
);

async function start() {
  await prisma.$connect();
  app.listen(port, () => {
    console.log(`API Kanban em http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error("Falha ao iniciar API:", error);
  process.exit(1);
});
