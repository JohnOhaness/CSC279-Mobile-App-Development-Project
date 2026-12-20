import { Router } from "express";
import prisma from "../lib/prisma.js";
import requireAuth from "../middleware/requireAuth.js";
import validate from "../middleware/validate.js";
import HttpError from "../utils/HttpError.js";
import { gameIdParams, listGamesQuery } from "../validation/gameSchemas.js";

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

export default router;
