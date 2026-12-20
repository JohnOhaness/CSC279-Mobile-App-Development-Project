import * as z from "zod";

// Same rules the mobile app shows, enforced again on the server.
export const registerSchema = z.object({
  email: z
    .string({ error: "Email is required." })
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "Enter a valid email address." })),
  password: z
    .string({ error: "Password is required." })
    .min(8, { error: "Password must be at least 8 characters." })
    .max(72, { error: "Password must be at most 72 characters." }) // bcrypt only uses the first 72 bytes
    .regex(/\p{N}/u, { error: "Password must include a number." })
    .regex(/[\p{P}\p{S}]/u, { error: "Password must include a symbol such as ! or #." }),
});

// Login only checks that both fields are present; the strength rules apply when registering.
export const loginSchema = z.object({
  email: z
    .string({ error: "Email is required." })
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "Enter a valid email address." })),
  password: z
    .string({ error: "Password is required." })
    .min(1, { error: "Password is required." }),
});
