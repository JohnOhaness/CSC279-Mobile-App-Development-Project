import bcrypt from "bcrypt";
import { Router } from "express";
import prisma from "../lib/prisma.js";
import validate from "../middleware/validate.js";
import HttpError from "../utils/HttpError.js";
import { registerSchema } from "../validation/authSchemas.js";

const router = Router();
const SALT_ROUNDS = 10;

// Only these fields are ever sent back. The password hash never leaves the server.
export const publicUser = { id: true, email: true, createdAt: true };

// POST /api/auth/register - create a new account.
router.post("/register", validate(registerSchema), async (req, res) => {
  const { email, password } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new HttpError(409, "An account with this email already exists.");

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await prisma.user.create({
    data: { email, passwordHash },
    select: publicUser,
  });

  res.status(201).json({ success: true, data: { user } });
});

export default router;
