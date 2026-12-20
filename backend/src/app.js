import cors from "cors";
import express from "express";
import errorHandler from "./middleware/errorHandler.js";
import notFound from "./middleware/notFound.js";
import authRoutes from "./routes/authRoutes.js";
import gameRoutes from "./routes/gameRoutes.js";
import steamRoutes from "./routes/steamRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

// Simple check that the API is running and reachable from the phone/emulator.
app.get("/api/health", (req, res) => {
  res.json({ success: true, data: { status: "ok" } });
});

app.use("/api/auth", authRoutes);
app.use("/api/games", gameRoutes);
app.use("/api/steam", steamRoutes);

// These must stay last: unknown routes, then the error handler.
app.use(notFound);
app.use(errorHandler);

export default app;
