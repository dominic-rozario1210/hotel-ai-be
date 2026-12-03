
import "dotenv/config";

import express from "express";
import cors from "cors";
import aiRoutes from "./routes/ai.routes.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// AI Routes
app.use("/api/ai", aiRoutes);

// Backend Health Check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Hotel AI Chatbot Backend is running!",
  });
});

// Server Configuration
const PORT = process.env.PORT || 5000;

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
