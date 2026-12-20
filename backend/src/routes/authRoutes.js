import bcrypt from "bcrypt";
import { Router } from "express";
import prisma from "../lib/prisma.js";
import requireAuth from "../middleware/requireAuth.js";
import validate from "../middleware/validate.js";
import HttpError from "../utils/HttpError.js";
import { signToken } from "../utils/token.js";
import { loginSchema, registerSchema } from "../validation/authSchemas.js";

const router = Router();
const SALT_ROUNDS = 10;
// Compared against when the email is unknown, so a wrong email takes as long as a wrong password.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", SALT_ROUNDS);

// Only these fields are ever sent back. The password hash never leaves the server.
export const publicUser = { id: true, email: true, createdAt: true };

// POST /api/auth/register - create a new account and log it in.
router.post("/register", validate(registerSchema), async (req, res) => {
  const { email, password } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new HttpError(409, "An account with this email already exists.");

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await prisma.user.create({
    data: { email, passwordHash },
    select: publicUser,
  });

  res.status(201).json({ success: true, data: { user, token: signToken(user) } });
});

// POST /api/auth/login - check the password against the saved hash and return a token.
router.post("/login", validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;

  const found = await prisma.user.findUnique({ where: { email } });
  const passwordOk = await bcrypt.compare(password, found?.passwordHash ?? DUMMY_HASH);

  // Same message for an unknown email and a wrong password, so accounts can't be guessed.
  if (!found || !passwordOk) throw new HttpError(401, "Email or password is incorrect.");

  const user = { id: found.id, email: found.email, createdAt: found.createdAt };
  res.json({ success: true, data: { user, token: signToken(user) } });
});

// GET /api/auth/me - the logged-in user (used by the app to check a saved token).
router.get("/me", requireAuth, (req, res) => {
  res.json({ success: true, data: { user: req.user } });
});

export default router;
