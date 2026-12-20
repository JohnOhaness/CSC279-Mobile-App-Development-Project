import "dotenv/config";
import app from "./app.js";
import prisma from "./lib/prisma.js";

const PORT = Number(process.env.PORT) || 4000;

// Check the database connection before accepting requests.
try {
  await prisma.$connect();
  console.log("Connected to the database");
} catch (err) {
  console.error("Could not connect to the database. Check DATABASE_URL in .env.", err.message);
  process.exit(1);
}

// Listen on all network interfaces so a physical device on the same Wi-Fi can connect.
app.listen(PORT, "0.0.0.0", () => {
  console.log(`GameLibrarian API listening on http://localhost:${PORT}`);
});
