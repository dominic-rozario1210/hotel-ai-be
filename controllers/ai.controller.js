
import gemini from "../config/gemini.js";
import path from "path";

// ========================================
// 1. Test Gemini API Connection
// ========================================

export const testGemini = async (req, res) => {
  try {
    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents:
        "Introduce yourself as the AI assistant of Grand Azure Hotel.",
    });

    res.status(200).json({
      success: true,
      message: "Gemini API connected successfully!",
      answer: response.text,
    });

  } catch (error) {
    console.error("Gemini Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Gemini API connection failed.",
      error: error.message,
    });
  }
};
// ========================================
// 2. Create Gemini File Search Store
// ========================================

export const createHotelStore = async (req, res) => {
  try {
    const store = await gemini.fileSearchStores.create({
      config: {
        displayName: "Grand Azure Hotel Knowledge Base",
      },
    });

    res.status(201).json({
      success: true,
      message: "Hotel File Search Store created successfully!",
      storeName: store.name,
    });

  } catch (error) {
    console.error("File Search Store Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to create File Search Store.",
      error: error.message,
    });
  }
};

// ========================================
// 3. Upload Hotel Information
// ========================================

export const uploadHotelFile = async (req, res) => {
  try {
    const storeName = process.env.GEMINI_FILE_SEARCH_STORE;

    if (!storeName) {
      return res.status(500).json({
        success: false,
        message: "Gemini File Search Store ID is missing.",
      });
    }

    // Get hotel document path
    const filePath = path.resolve(
      process.cwd(),
      "data",
      "hotel-info.txt"
    );

    // Upload document to Gemini File Search Store
    const operation =
      await gemini.fileSearchStores.uploadToFileSearchStore({
        fileSearchStoreName: storeName,
        file: filePath,
        config: {
          mimeType: "text/plain",
          displayName: "hotel-info.txt",
        },
      });

    res.status(202).json({
      success: true,
      message: "Hotel document upload started!",
      operationName: operation.name,
      operationDone: operation.done,
    });

  } catch (error) {
    console.error("Hotel File Upload Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to upload hotel document.",
      error: error.message,
    });
  }
};


// ========================================
// 4. Check Hotel File Upload Status
// ========================================


export const checkUploadStatus = async (req, res) => {
  try {
    const { operationName } = req.body;

    if (!operationName) {
      return res.status(400).json({
        success: false,
        message: "Operation name is required.",
      });
    }

    // Validate the operation resource name
    if (
      !operationName.startsWith("fileSearchStores/") ||
      !operationName.includes("/upload/operations/")
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid upload operation name.",
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    // Check operation status using Google's REST API
    const url = new URL(
      `https://generativelanguage.googleapis.com/v1beta/${operationName}`
    );

    url.searchParams.set("key", apiKey);

    const response = await fetch(url);

    const operation = await response.json();

    if (!response.ok) {
      throw new Error(
        operation.error?.message || "Failed to check upload status."
      );
    }

    if (operation.error) {
      return res.status(500).json({
        success: false,
        message: "Hotel document processing failed.",
        error: operation.error,
      });
    }

    res.status(200).json({
      success: true,
      message: operation.done
        ? "Hotel document indexed successfully!"
        : "Hotel document is still processing.",

      operationDone: operation.done || false,
      operationName: operation.name,
      result: operation.response || null,
    });

  } catch (error) {
    console.error("Upload Status Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to check upload status.",
      error: error.message,
    });
  }
};


// ========================================
// 5. Hotel AI Chatbot using Gemini RAG
// ========================================

export const chatWithHotelAI = async (req, res) => {
  try {
    const { question } = req.body;

    // Validate question
    if (
      !question ||
      typeof question !== "string" ||
      !question.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid question.",
      });
    }

    const storeName = process.env.GEMINI_FILE_SEARCH_STORE;

    if (!storeName) {
      return res.status(500).json({
        success: false,
        message: "Gemini File Search Store ID is missing.",
      });
    }

    // Generate answer using Gemini File Search
    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash-lite",

      contents: question.trim(),

      config: {
        systemInstruction: `
          You are the AI assistant for Grand Azure Hotel.

          Answer customer questions using information retrieved
          from the hotel's knowledge base.

          If the information is not available in the knowledge base,
          politely explain that you don't have that information.

          Do not invent hotel facilities, prices, policies,
          timings, or services.

          Keep your answers clear, friendly, and helpful.
        `,

        tools: [
          {
            fileSearch: {
              fileSearchStoreNames: [storeName],
            },
          },
        ],
      },
    });

    res.status(200).json({
      success: true,
      question: question.trim(),
      answer: response.text,
    });

  } catch (error) {
    console.error("Hotel AI Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to process your hotel question.",
      error: error.message,
    });
  }
};

