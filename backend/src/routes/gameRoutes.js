import { Router } from "express";
import prisma from "../lib/prisma.js";
import requireAuth from "../middleware/requireAuth.js";
import validate from "../middleware/validate.js";
import HttpError from "../utils/HttpError.js";
import {
  createGameSchema,
  gameIdParams,
  listGamesQuery,
  updateGameSchema,
} from "../validation/gameSchemas.js";

const router = Router();

router.use(requireAuth);

export async function findOwnGame(id, userId) {
  const game = await prisma.game.findFirst({ where: { id, userId } });
  if (!game) throw new HttpError(404, "Game not found.");
  return game;
}

router.get("/", validate(listGamesQuery, "query"), async (req, res) => {
  const { search, status } = req.validated.query;

  const games = await prisma.game.findMany({
    where: {
      userId: req.user.id,
      ...(status && { status }),
      ...(search && { title: { contains: search, mode: "insensitive" } }),
    },
    orderBy: { createdAt: "desc" },
  });

  res.json({ success: true, data: { games } });
});

router.get("/:id", validate(gameIdParams, "params"), async (req, res) => {
  const game = await findOwnGame(req.validated.params.id, req.user.id);
  res.json({ success: true, data: { game } });
});

function withProgress(data, existing) {
  const status = data.status ?? existing?.status ?? "backlog";
  const completed = status === "completed";
  const allAchievements = data.allAchievements ?? existing?.allAchievements ?? false;
  return {
    ...data,
    completedAt: completed ? (existing?.completedAt ?? new Date()) : null,
    allAchievements: completed && allAchievements,
  };
}

async function assertTitleAvailable(userId, title, exceptId) {
  const clash = await prisma.game.findFirst({
    where: {
      userId,
      title: { equals: title, mode: "insensitive" },
      ...(exceptId && { NOT: { id: exceptId } }),
    },
    select: { title: true },
  });
  if (clash) {
    throw new HttpError(409, `You already have "${clash.title}" in your library.`);
  }
}

function duplicateTitle(err, title) {
  if (err.code === "P2002") {
    return new HttpError(409, `You already have "${title}" in your library.`);
  }
  return err;
}

router.post("/", validate(createGameSchema), async (req, res) => {
  await assertTitleAvailable(req.user.id, req.body.title);
  try {
    const game = await prisma.game.create({
      data: { ...withProgress(req.body), userId: req.user.id },
    });
    res.status(201).json({ success: true, data: { game } });
  } catch (err) {
    if (err.code === "P2003") throw new HttpError(401, "This account no longer exists.");
    throw duplicateTitle(err, req.body.title);
  }
});

router.put(
  "/:id",
  validate(gameIdParams, "params"),
  validate(updateGameSchema),
  async (req, res) => {
    const existing = await findOwnGame(req.validated.params.id, req.user.id);
    if (req.body.title !== undefined) {
      await assertTitleAvailable(req.user.id, req.body.title, existing.id);
    }
    try {
      const game = await prisma.game.update({
        where: { id: existing.id },
        data: withProgress(req.body, existing),
      });
      res.json({ success: true, data: { game } });
    } catch (err) {
      throw duplicateTitle(err, req.body.title);
    }
  },
);

router.delete("/:id", validate(gameIdParams, "params"), async (req, res) => {
  const existing = await findOwnGame(req.validated.params.id, req.user.id);
  await prisma.game.delete({ where: { id: existing.id } });
  res.json({ success: true, data: { id: existing.id } });
});

export default router;
