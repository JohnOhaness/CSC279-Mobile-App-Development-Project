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

// Every games route needs a logged-in user.
router.use(requireAuth);

// Finds a game only if it belongs to the logged-in user. Another user's game gives
// the same 404 as a missing one, so ids of other people's games are not revealed.
export async function findOwnGame(id, userId) {
  const game = await prisma.game.findFirst({ where: { id, userId } });
  if (!game) throw new HttpError(404, "Game not found.");
  return game;
}

// GET /api/games - the logged-in user's games, newest first.
// Optional query: ?search=<part of title>&status=<status>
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

// GET /api/games/:id - one of the logged-in user's games.
router.get("/:id", validate(gameIdParams, "params"), async (req, res) => {
  const game = await findOwnGame(req.validated.params.id, req.user.id);
  res.json({ success: true, data: { game } });
});

// Keeps the completion fields consistent with the status, the same way the app did locally:
// completedAt is set when a game becomes "completed" and cleared when it leaves that status,
// and "all achievements" can only be true for a completed game.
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

// Turns the database's unique-constraint error into a clear message for this user.
function duplicateTitle(err, title) {
  if (err.code === "P2002") {
    return new HttpError(409, `You already have "${title}" in your library.`);
  }
  return err;
}

// POST /api/games - add a game to the logged-in user's library.
router.post("/", validate(createGameSchema), async (req, res) => {
  try {
    const game = await prisma.game.create({
      data: { ...withProgress(req.body), userId: req.user.id },
    });
    res.status(201).json({ success: true, data: { game } });
  } catch (err) {
    throw duplicateTitle(err, req.body.title);
  }
});

// PUT /api/games/:id - change some fields of one of the user's games.
router.put(
  "/:id",
  validate(gameIdParams, "params"),
  validate(updateGameSchema),
  async (req, res) => {
    // Ownership check: 404 unless this game belongs to the logged-in user.
    const existing = await findOwnGame(req.validated.params.id, req.user.id);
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

// DELETE /api/games/:id - remove one of the user's games.
router.delete("/:id", validate(gameIdParams, "params"), async (req, res) => {
  // Ownership check: 404 unless this game belongs to the logged-in user.
  const existing = await findOwnGame(req.validated.params.id, req.user.id);
  await prisma.game.delete({ where: { id: existing.id } });
  res.json({ success: true, data: { id: existing.id } });
});

export default router;
