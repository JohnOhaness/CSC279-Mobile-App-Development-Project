import "dotenv/config";
import app from "./app.js";

const PORT = Number(process.env.PORT) || 4000;

// Listen on all network interfaces so a physical device on the same Wi-Fi can connect.
app.listen(PORT, "0.0.0.0", () => {
  console.log(`GameLibrarian API listening on http://localhost:${PORT}`);
});
