import jwt from "jsonwebtoken";

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value) throw new Error("JWT_SECRET is not set in .env");
  return value;
}

export function signToken(user) {
  return jwt.sign({ sub: String(user.id) }, secret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

export function verifyToken(token) {
  return jwt.verify(token, secret());
}
