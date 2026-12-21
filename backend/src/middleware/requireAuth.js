import HttpError from "../utils/HttpError.js";
import { verifyToken } from "../utils/token.js";

export default function requireAuth(req, res, next) {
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

  const id = Number(payload.sub);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(401, "Your login is no longer valid. Please log in again.");
  }

  req.user = { id };
  next();
}
