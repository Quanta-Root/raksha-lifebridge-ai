
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is missing from .env");
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173").split(",").map(origin => origin.trim());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (
      file.mimetype.startsWith("image/") &&
      ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG and WEBP images are supported."));
    }
  },
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "RAKSHA API" });
});

app.post("/api/analyze", upload.single("image"), async (req, res) => {
  try {
    const description = String(req.body.description || "").trim();
    const language = req.body.language === "hi" ? "Hindi" : "English";

    if (!description && !req.file) {
      res.status(400).json({ error: "Provide a description or image." });
      return;
    }

    const prompt = `
You are RAKSHA, an emergency information assistant.

Analyze the user-provided emergency information.
Respond in ${language}.

Return ONLY valid JSON with this structure:
{
  "category": "Flood | Accident | Medical | Missing Person | Food Shortage | Public Safety | Other",
  "severity": "Critical | High | Moderate | Low",
  "summary": "Short incident summary",
  "location": "Location or Unknown",
  "peopleAffected": "Known information or Unknown",
  "risks": ["risk 1", "risk 2"],
  "immediateActions": ["action 1", "action 2", "action 3"],
  "authoritiesToContact": ["relevant authority"],
  "missingInformation": ["information needed"],
  "confidence": "Low | Medium | High",
  "reasoning": "Brief explanation of severity"
}

Safety rules:
- Never invent a location, casualty count or confirmed fact.
- Separate user-reported information from assumptions.
- Treat image interpretations as uncertain observations.
- Never claim emergency services have been contacted.
- Prioritize immediate life safety.
- Do not recommend entering floodwater or approaching hazards.
- If immediate danger is possible, advise contacting official emergency services.
- Do not invent phone numbers or organizations.
- If information is insufficient, say so.
- This analysis is guidance, not a professional emergency assessment.

USER REPORT:
${description || "No text description provided."}
`;

    const parts: any[] = [{ text: prompt }];

    if (req.file) {
      parts.push({
        inlineData: {
          mimeType: req.file.mimetype,
          data: req.file.buffer.toString("base64"),
        },
      });
    }

    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [{ role: "user", parts }],
      config: {
        responseMimeType: "application/json",
      },
    });

    const raw = result.text;

    if (!raw) {
      throw new Error("Gemini returned an empty response.");
    }

    const analysis = JSON.parse(raw);

    res.json({
      success: true,
      analysis,
      disclaimer:
        "AI-generated guidance. Verify information with official emergency responders.",
    });
  } catch (error) {
    console.error("Analysis error:", error);
    res.status(500).json({
      error: "Unable to analyze the incident. Please try again.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`RAKSHA API running at http://localhost:${PORT}`);
});
