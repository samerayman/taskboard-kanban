import { Router, type Response } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { requireAuth, type AuthedRequest } from "../auth/jwt.js";

export const boardsRouter = Router();
boardsRouter.use(requireAuth);

// Ensures the board exists AND belongs to the caller. Returns the board id or null.
async function ownsBoard(boardId: string, userId: string): Promise<boolean> {
  const board = await prisma.board.findFirst({ where: { id: boardId, ownerId: userId } });
  return Boolean(board);
}

// --- Boards -----------------------------------------------------------------

boardsRouter.get("/", async (req: AuthedRequest, res: Response) => {
  const boards = await prisma.board.findMany({
    where: { ownerId: req.userId },
    orderBy: { createdAt: "asc" },
    select: { id: true, title: true, createdAt: true },
  });
  res.json(boards);
});

boardsRouter.post("/", async (req: AuthedRequest, res: Response) => {
  const title = z.string().min(1).safeParse(req.body?.title);
  if (!title.success) return res.status(400).json({ error: "title required" });

  // New boards start with the three classic Kanban columns.
  const board = await prisma.board.create({
    data: {
      title: title.data,
      ownerId: req.userId!,
      columns: {
        create: [
          { title: "To Do", position: 1 },
          { title: "In Progress", position: 2 },
          { title: "Done", position: 3 },
        ],
      },
    },
  });
  res.status(201).json({ id: board.id, title: board.title });
});

// Full board with nested columns + cards, each ordered by position.
boardsRouter.get("/:id", async (req: AuthedRequest, res: Response) => {
  const board = await prisma.board.findFirst({
    where: { id: req.params.id, ownerId: req.userId },
    include: {
      columns: {
        orderBy: { position: "asc" },
        include: { cards: { orderBy: { position: "asc" } } },
      },
    },
  });
  if (!board) return res.status(404).json({ error: "Not found" });
  res.json(board);
});

boardsRouter.delete("/:id", async (req: AuthedRequest, res: Response) => {
  if (!(await ownsBoard(req.params.id, req.userId!))) return res.status(404).json({ error: "Not found" });
  await prisma.board.delete({ where: { id: req.params.id } });
  res.status(204).end();
});

// --- Cards ------------------------------------------------------------------

const newCard = z.object({ columnId: z.string(), title: z.string().min(1) });

boardsRouter.post("/:id/cards", async (req: AuthedRequest, res: Response) => {
  if (!(await ownsBoard(req.params.id, req.userId!))) return res.status(404).json({ error: "Not found" });
  const parsed = newCard.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });

  // Append to the bottom of the column.
  const last = await prisma.card.findFirst({
    where: { columnId: parsed.data.columnId },
    orderBy: { position: "desc" },
  });
  const card = await prisma.card.create({
    data: {
      title: parsed.data.title,
      columnId: parsed.data.columnId,
      position: (last?.position ?? 0) + 1,
    },
  });
  res.status(201).json(card);
});

const moveCard = z.object({ columnId: z.string(), position: z.number() });

// The drag-and-drop endpoint: move a card to a column at a given position.
boardsRouter.patch("/:id/cards/:cardId", async (req: AuthedRequest, res: Response) => {
  if (!(await ownsBoard(req.params.id, req.userId!))) return res.status(404).json({ error: "Not found" });
  const parsed = moveCard.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });

  const card = await prisma.card.update({
    where: { id: req.params.cardId },
    data: { columnId: parsed.data.columnId, position: parsed.data.position },
  });
  res.json(card);
});

boardsRouter.delete("/:id/cards/:cardId", async (req: AuthedRequest, res: Response) => {
  if (!(await ownsBoard(req.params.id, req.userId!))) return res.status(404).json({ error: "Not found" });
  await prisma.card.delete({ where: { id: req.params.cardId } });
  res.status(204).end();
});
