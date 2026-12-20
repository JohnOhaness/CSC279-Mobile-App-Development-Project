import jwt from "jsonwebtoken";

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value) throw new Error("JWT_SECRET is not set in .env");
  return value;
}

// Creates a signed token that identifies the user. Only the user id goes inside it.
export function signToken(user) {
  return jwt.sign({ sub: String(user.id) }, secret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

// Returns the token's payload, or throws if it is invalid or expired.
export function verifyToken(token) {
  return jwt.verify(token, secret());
}
