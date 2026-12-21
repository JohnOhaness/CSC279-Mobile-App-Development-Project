import * as z from "zod";

export const GAME_STATUSES = ["backlog", "playing", "completed", "dropped", "wishlist"];

export const gameIdParams = z.object({
  id: z.coerce
    .number({ error: "Game id must be a number." })
    .int({ error: "Game id must be a whole number." })
    .positive({ error: "Game id must be a positive number." }),
});

export const listGamesQuery = z.object({
  search: z.string().trim().max(100, { error: "Search is too long." }).optional(),
  status: z.enum(GAME_STATUSES, { error: `Status must be one of: ${GAME_STATUSES.join(", ")}.` }).optional(),
});

const gameFields = {
  title: z
    .string({ error: "Title is required." })
    .trim()
    .min(1, { error: "Please enter a title." })
    .max(200, { error: "Title must be at most 200 characters." }),
  platform: z.string().trim().max(50, { error: "Platform must be at most 50 characters." }),
  status: z.enum(GAME_STATUSES, { error: `Status must be one of: ${GAME_STATUSES.join(", ")}.` }),
  notes: z.string().trim().max(2000, { error: "Notes must be at most 2000 characters." }),
  coverUrl: z.url({ error: "Cover must be a valid URL." }).max(2000).nullable(),
  steamAppId: z.number().int().positive({ error: "Steam app id must be a positive whole number." }).nullable(),
  hoursPlayed: z
    .number({ error: "Hours played must be a number." })
    .min(0, { error: "Hours played can't be negative." })
    .max(100000, { error: "Hours played is too large." })
    .nullable(),
  allAchievements: z.boolean({ error: "All achievements must be true or false." }),
};

export const createGameSchema = z.object({
  title: gameFields.title,
  platform: gameFields.platform.default(""),
  status: gameFields.status.default("backlog"),
  notes: gameFields.notes.default(""),
  coverUrl: gameFields.coverUrl.default(null),
  steamAppId: gameFields.steamAppId.default(null),
  hoursPlayed: gameFields.hoursPlayed.default(null),
  allAchievements: gameFields.allAchievements.default(false),
});

export const updateGameSchema = z
  .object(gameFields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, { error: "Send at least one field to update." });
