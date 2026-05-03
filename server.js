import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();

// Fix for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 8080;

// Absolute path to dist folder
const distPath = path.join(__dirname, "dist");

// Debug log
console.log("Serving from:", distPath);

// Serve static files
app.use(express.static(distPath));

// SPA fallback (IMPORTANT)
app.get("*", (req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});