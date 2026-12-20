import * as z from "zod";

export const GAME_STATUSES = ["backlog", "playing", "completed", "dropped", "wishlist"];

// :id in the URL must be a positive whole number.
export const gameIdParams = z.object({
  id: z.coerce
    .number({ error: "Game id must be a number." })
    .int({ error: "Game id must be a whole number." })
    .positive({ error: "Game id must be a positive number." }),
});

// GET /api/games?search=elden&status=playing
export const listGamesQuery = z.object({
  search: z.string().trim().max(100, { error: "Search is too long." }).optional(),
  status: z.enum(GAME_STATUSES, { error: `Status must be one of: ${GAME_STATUSES.join(", ")}.` }).optional(),
});
