
import express from "express";

import {
  testGemini,
  createHotelStore,
  uploadHotelFile,
  checkUploadStatus,
  chatWithHotelAI,
} from "../controllers/ai.controller.js";

const router = express.Router();

// Test Gemini API
router.get("/test-gemini", testGemini);

// Create File Search Store
router.post("/create-store", createHotelStore);

// Upload Hotel Document
router.post("/upload-hotel-file", uploadHotelFile);

// show upload status
router.post("/upload-status", checkUploadStatus);

// Hotel AI Chatbot
router.post("/chat",chatWithHotelAI);

export default router;
