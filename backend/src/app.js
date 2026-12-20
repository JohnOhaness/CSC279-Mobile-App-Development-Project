import cors from "cors";
import express from "express";

const app = express();

app.use(cors());
app.use(express.json());

// Simple check that the API is running and reachable from the phone/emulator.
app.get("/api/health", (req, res) => {
  res.json({ success: true, data: { status: "ok" } });
});

export default app;
