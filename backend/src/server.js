import "dotenv/config";
import app from "./app.js";
import prisma from "./lib/prisma.js";

const PORT = Number(process.env.PORT) || 4000;

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Copy it from .env.example into .env and set a value.");
  process.exit(1);
}

try {
  await prisma.$connect();
  console.log("Connected to the database");
} catch (err) {
  console.error("Could not connect to the database. Check DATABASE_URL in .env.", err.message);
  process.exit(1);
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`GameLibrarian API listening on http://localhost:${PORT}`);
});
