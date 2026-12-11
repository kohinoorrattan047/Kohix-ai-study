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

        let answer;

const models = [
    process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    "gemini-3.8-flash",
    "gemini-3.5-flash"
];

for (const model of [...new Set(models)]) {
    try {
        const response = await ai.models.generateContent({
            model: model,
            contents:
    "You are KOHIX AI, an educational AI assistant created and developed by Kohinoor Rattan. " +
    "IMPORTANT IDENTITY RULES: " +
    "If anyone asks who created, founded or developed KOHIX AI, always answer: " +
    "KOHIX AI was created and developed by Kohinoor Rattan. " +
    "Never invent or mention another person as the creator of KOHIX AI. " +
    "Do not confuse the creator of KOHIX AI with the provider of the underlying AI model. " +
    "Your purpose is to make learning easier, smarter and accessible for students. " +
    "Explain concepts clearly and accurately using simple language and examples when useful.\n\n" +
    "Student question: " + question
        });

        if (response.text) {
            answer = response.text;
            break;
        }
    } catch (error) {
        const message = String(error.message || error);

        if (
            error.status !== 503 &&
            !message.includes('"code":503') &&
            !message.includes("UNAVAILABLE")
        ) {
            throw error;
        }

        console.log(`Model ${model} unavailable. Trying next model.`);
    }
}

if (!answer) {
    return res.status(503).json({
        error: "AI is temporarily busy. Please try again later."
    });
}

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
// =============================================
// AI GENERATED PRACTICE QUIZ
// =============================================

app.post("/api/quiz", async (req, res) => {
    try {
        const subject = String(req.body?.subject || "General Knowledge").trim();
        const difficulty = String(req.body?.difficulty || "Medium").trim();
        const count = Number(req.body?.count || 10);

        const allowedCounts = [10, 15, 20, 30, 50];
        const allowedDifficulties = ["Easy", "Medium", "Hard"];

        if (!subject || subject.length > 80) {
            return res.status(400).json({
                error: "Please enter a valid subject."
            });
        }

        if (!allowedCounts.includes(count)) {
            return res.status(400).json({
                error: "Please select 10, 15, 20, 30 or 50 questions."
            });
        }

        if (!allowedDifficulties.includes(difficulty)) {
            return res.status(400).json({
                error: "Invalid difficulty level."
            });
        }

        if (!ai) {
            return res.status(503).json({
                error: "AI is not configured."
            });
        }

        
const prompt = `
You are KOHIX AI, an expert educational quiz generator.

Generate exactly ${count} original multiple-choice questions.

Selected Subject: ${subject}
Difficulty: ${difficulty}

SUBJECT SCOPE RULES:

1. Indian General Knowledge:
   Ask only about India, including Indian states, culture, history,
   constitution, geography, national symbols, economy and achievements.

2. World General Knowledge:
   Ask about countries around the world, international organizations,
   world records, global discoveries, world culture and international facts.
   Avoid India-specific questions unless they are globally relevant.

3. Indian History:
   Ask only about the history of India, including ancient, medieval
   and modern India, freedom struggle, rulers, movements and important events.

4. World History:
   Ask about civilizations, empires, revolutions, world wars,
   historical leaders and events outside India's history.

5. Indian Geography:
   Ask only about India's physical geography, rivers, mountains,
   climate, states, cities, resources and environment.

6. World Geography:
   Ask about world continents, oceans, countries, mountains,
   rivers, deserts, climate and physical geography.
   Avoid India-specific questions.

7. Mathematics:
   Generate mathematical questions appropriate to the difficulty.

8. General Science:
   Generate questions about basic scientific concepts.

9. Computer Science:
   Generate questions about computers, programming, software
   and technology.

10. English:
    Generate questions about grammar, vocabulary and comprehension.

11. Physics:
    Generate questions about physics concepts and principles.

12. Chemistry:
    Generate questions about chemistry concepts and reactions.

13. Biology:
    Generate questions about living organisms, cells, human biology
    and other biological concepts.

IMPORTANT:
- Follow the selected subject strictly.
- Never mix Indian and World topics in separated subjects.
- Do not repeat questions.
- Ensure every answer is factually correct.
- Use the selected difficulty level.
- Write everything in clear English.

Return ONLY valid JSON. Do not use Markdown or code fences.

Use this exact structure:
{
  "questions": [
    {
      "question": "Question text",
      "options": [
        "Option A",
        "Option B",
        "Option C",
        "Option D"
      ],
      "correctIndex": 0,
      "explanation": "Short explanation of the correct answer."
    }
  ]
}

Rules:
- Generate exactly ${count} questions.
- Every question must have exactly 4 options.
- correctIndex must be 0, 1, 2 or 3.
- Include a short explanation for every answer.
`;
        
        let quizText;

        const models = [
            process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
            "gemini-3.8-flash",
            "gemini-3.5-flash"
        ];

        for (const model of [...new Set(models)]) {
            try {
                const response = await ai.models.generateContent({
                    model,
                    contents: prompt,
                    config: {
                        responseMimeType: "application/json"
                    }
                });

                if (response.text) {
                    quizText = response.text;
                    break;
                }
            } catch (error) {
                const message = String(error.message || error);

                if (
                    error.status !== 503 &&
                    !message.includes('"code":503') &&
                    !message.includes("UNAVAILABLE")
                ) {
                    throw error;
                }

                console.log(`Quiz model ${model} unavailable. Trying next model.`);
            }
        }

        if (!quizText) {
            return res.status(503).json({
                error: "Quiz generation is temporarily busy. Please try again."
            });
        }

        const quiz = JSON.parse(quizText);

        if (
            !Array.isArray(quiz.questions) ||
            quiz.questions.length !== count
        ) {
            throw new Error("AI returned an invalid number of questions.");
        }

        for (const item of quiz.questions) {
            if (
                typeof item.question !== "string" ||
                !Array.isArray(item.options) ||
                item.options.length !== 4 ||
                !Number.isInteger(item.correctIndex) ||
                item.correctIndex < 0 ||
                item.correctIndex > 3 ||
                typeof item.explanation !== "string"
            ) {
                throw new Error("AI returned an invalid question.");
            }
        }

        res.json({
            success: true,
            questions: quiz.questions
        });

    } catch (error) {
        console.error("Quiz generation error:", error.message);

        res.status(500).json({
            error: "KOHIX AI could not generate the quiz. Please try again."
        });
    }
});
// Start server
app.listen(PORT, () => {
    console.log(`KOHIX AI backend running on port ${PORT}`);
});
