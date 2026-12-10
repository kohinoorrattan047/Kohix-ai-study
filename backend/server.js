import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import rateLimit from "express-rate-limit";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "20kb" }));

// Limit repeated requests
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
        error: "Too many requests. Please try again later."
    }
});

app.use("/api/", limiter);

// Gemini configuration
const ai = process.env.GEMINI_API_KEY
    ? new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
      })
    : null;

// Health check
app.get("/", (req, res) => {
    res.json({
        status: "success",
        message: "KOHIX AI Backend is running!"
    });
});

// AI connection check
app.get("/api/health", (req, res) => {
    res.json({
        status: "online",
        aiConfigured: Boolean(ai),
        project: "KOHIX AI"
    });
});

// Main AI Tutor
app.post("/api/chat", async (req, res) => {
    try {
        const question = req.body?.question?.trim();

        if (!question) {
            return res.status(400).json({
                error: "Please enter your question."
            });
        }

        if (question.length > 4000) {
            return res.status(400).json({
                error: "Question is too long. Maximum 4000 characters."
            });
        }

        if (!ai) {
            return res.status(503).json({
                error: "Gemini API key is not configured."
            });
        }

        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
            contents:
                "You are KOHIX AI, a helpful educational assistant. " +
                "Explain concepts clearly and accurately. " +
                "Use simple language and examples when useful.\n\n" +
                "Student question: " + question
        });
      const answer = response.text;

        if (!answer) {
            return res.status(502).json({
                error: "AI did not return an answer. Please try again."
            });
        }

        res.json({
            success: true,
            answer: answer
        });

    } catch (error) {
        console.error("Gemini API error:", error.message);

        res.status(500).json({
            error: "KOHIX AI could not generate an answer. Please try again."
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`KOHIX AI backend running on port ${PORT}`);
});
