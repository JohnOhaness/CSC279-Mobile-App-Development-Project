import prisma from "../lib/prisma.js";
import HttpError from "../utils/HttpError.js";
import { verifyToken } from "../utils/token.js";

// Protects a route: expects the header "Authorization: Bearer <token>".
// On success the logged-in user is available as req.user for the route handler.
export default async function requireAuth(req, res, next) {
  const header = req.get("Authorization") ?? "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    throw new HttpError(401, "You need to log in to do that.");
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    const expired = err.name === "TokenExpiredError";
    throw new HttpError(401, expired ? "Your session has expired. Please log in again." : "Your login is no longer valid. Please log in again.");
  }

  // Make sure the account in the token still exists.
  const user = await prisma.user.findUnique({
    where: { id: Number(payload.sub) },
    select: { id: true, email: true, createdAt: true },
  });
  if (!user) throw new HttpError(401, "This account no longer exists.");

  req.user = user;
  next();
}
