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
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", SALT_ROUNDS);

export const publicUser = { id: true, email: true, createdAt: true };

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

router.post("/login", validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;

  const found = await prisma.user.findUnique({ where: { email } });
  const passwordOk = await bcrypt.compare(password, found?.passwordHash ?? DUMMY_HASH);

  if (!found || !passwordOk) throw new HttpError(401, "Email or password is incorrect.");

  const user = { id: found.id, email: found.email, createdAt: found.createdAt };
  res.json({ success: true, data: { user, token: signToken(user) } });
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: publicUser,
  });
  if (!user) throw new HttpError(401, "This account no longer exists.");
  res.json({ success: true, data: { user } });
});

export default router;
