import express from "express";
import path from "path";
import http from "http";
import { WebSocketServer } from "ws";
import { GoogleGenAI, ThinkingLevel, Modality, LiveServerMessage } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const server = http.createServer(app);
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

// Initialize GoogleGenAI
const getAi = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not set in environment.");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// ================= API ENDPOINTS =================

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Atlas Dubs API running" });
});

// 1. Donghua AI Search Endpoint
app.post("/api/gemini/search-donghua", async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) {
      return res.status(400).json({ error: "Query is required" });
    }

    const ai = getAi();
    const prompt = `You are the ultimate Donghua (Chinese Anime) and Anime database and recommendation AI for Atlas Dubs (a Hindi/Urdu dubbed & subbed Donghua platform).
The user is searching for: "${query}".

Analyze the query and generate a rich JSON object response. Return ONLY valid JSON in this exact structure without markdown backticks:
{
  "summary": "Brief Urdu/Hindi friendly overview explaining the match",
  "results": [
    {
      "id": "unique-id",
      "title": "Full Name (e.g., Perfect World / Wan Gu Shen Hua / Soul Land)",
      "chineseTitle": "Chinese name if known",
      "genre": "3D Cultivation, Action, Fantasy",
      "rating": "4.9 ★",
      "status": "Ongoing / Completed",
      "description": "2-3 sentence synopsis of the plot and main character",
      "episodesCount": 150,
      "audioLanguages": ["Hindi Dubbed", "Urdu Dubbed", "Chinese Audio + Subs"],
      "embedUrl": "https://playmogo.com/e/9xuyl8zieym0",
      "downloadUrl": "https://playmogo.com/d/9xuyl8zieym0",
      "isVipOnly": false
    }
  ],
  "aiRecommendation": "Pro tip or similar recommended Donghua titles"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "{}";
    const cleanJson = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const data = JSON.parse(cleanJson);
    res.json(data);
  } catch (error: any) {
    console.error("Error in Donghua search:", error);
    res.status(500).json({ error: error?.message || "AI Search failed" });
  }
});

// 2. Multi-turn Chatbot Endpoint
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { messages, model = "gemini-3.5-flash", systemInstruction } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required" });
    }

    const ai = getAi();
    // Valid model selection mapping
    let selectedModel = "gemini-3.5-flash";
    if (model === "gemini-3.1-pro-preview" || model === "pro") {
      selectedModel = "gemini-3.1-pro-preview";
    } else if (model === "gemini-3.1-flash-lite" || model === "lite") {
      selectedModel = "gemini-3.1-flash-lite";
    }

    const formattedContents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents: formattedContents,
      config: {
        systemInstruction: systemInstruction || "You are Atlas AI, an expert, friendly Assistant for Atlas Dubs specializing in Anime, Donghua, Hindi/Urdu dubbed shows, cultivation novels, and episode recommendations.",
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in Gemini chat:", error);
    res.status(500).json({ error: error?.message || "Chat failed" });
  }
});

// 3. Audio Transcription Endpoint
app.post("/api/gemini/transcribe", async (req, res) => {
  try {
    const { audioBase64, mimeType = "audio/webm" } = req.body;
    if (!audioBase64) {
      return res.status(400).json({ error: "audioBase64 is required" });
    }

    const ai = getAi();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: audioBase64,
            },
          },
          {
            text: "Transcribe this audio recording accurately into text. If spoken in Urdu or Hindi, transcribe or translate it clearly into clean text.",
          },
        ],
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in audio transcription:", error);
    res.status(500).json({ error: error?.message || "Transcription failed" });
  }
});

// 4. High Thinking Mode Endpoint
app.post("/api/gemini/think", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const ai = getAi();
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.HIGH,
        },
        systemInstruction: "You are Atlas AI operating in High Thinking Mode. Break down complex queries with deep step-by-step reasoning, clear explanations, and detailed analysis.",
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in high thinking mode:", error);
    res.status(500).json({ error: error?.message || "High Thinking failed" });
  }
});

// 5. Generate High-Quality Images Endpoint
app.post("/api/gemini/generate-image", async (req, res) => {
  try {
    const { prompt, imageSize = "1K", aspectRatio = "1:1" } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const ai = getAi();
    // Valid sizes: 1K, 2K, 4K
    const validSize = ["1K", "2K", "4K"].includes(imageSize) ? imageSize : "1K";

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-image",
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio || "1:1",
          imageSize: validSize,
        },
      },
    });

    let imageUrl: string | null = null;
    let descriptionText = "";

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType || "image/png";
          imageUrl = `data:${mime};base64,${part.inlineData.data}`;
        } else if (part.text) {
          descriptionText += part.text + " ";
        }
      }
    }

    if (!imageUrl) {
      return res.status(500).json({ error: "No image output received from model" });
    }

    res.json({ imageUrl, text: descriptionText.trim() });
  } catch (error: any) {
    console.error("Error in image generation:", error);
    res.status(500).json({ error: error?.message || "Image generation failed" });
  }
});

// 6. Text to Speech (TTS) Endpoint
app.post("/api/gemini/tts", async (req, res) => {
  try {
    const { text, voiceName = "Kore" } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text is required" });
    }

    const ai = getAi();
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName || "Kore" },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return res.status(500).json({ error: "No audio generated" });
    }

    res.json({ audioBase64: base64Audio, mimeType: "audio/pcm" });
  } catch (error: any) {
    console.error("Error in TTS:", error);
    res.status(500).json({ error: error?.message || "TTS generation failed" });
  }
});

// ================= WEBSOCKET FOR LIVE API =================
const wss = new WebSocketServer({ noServer: true });

server.on("upgrade", (request, socket, head) => {
  const pathname = request.url ? new URL(request.url, `http://${request.headers.host}`).pathname : "";
  if (pathname === "/live") {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit("connection", ws, request);
    });
  }
});

wss.on("connection", async (clientWs) => {
  console.log("Client connected to Gemini Live WebSocket");
  let liveSession: any = null;

  try {
    const ai = getAi();
    liveSession = await ai.live.connect({
      model: "gemini-3.1-flash-live-preview",
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
        },
        systemInstruction: "You are Atlas Voice AI, a real-time conversational voice assistant for Atlas Dubs streaming app. Speak concisely, clearly, and naturally.",
      },
      callbacks: {
        onmessage: (message: LiveServerMessage) => {
          const audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
          if (audio) {
            clientWs.send(JSON.stringify({ audio }));
          }
          if (message.serverContent?.interrupted) {
            clientWs.send(JSON.stringify({ interrupted: true }));
          }
        },
        onerror: (err) => {
          console.error("Live session error:", err);
          clientWs.send(JSON.stringify({ error: err?.message || "Live API error" }));
        },
        onclose: () => {
          console.log("Live session closed by server");
        },
      },
    });
  } catch (err: any) {
    console.error("Failed to connect Gemini Live session:", err);
    clientWs.send(JSON.stringify({ error: "Failed to initialize Live session" }));
    return;
  }

  clientWs.on("message", (data) => {
    try {
      const parsed = JSON.parse(data.toString());
      if (parsed.audio && liveSession) {
        liveSession.sendRealtimeInput({
          audio: { data: parsed.audio, mimeType: "audio/pcm;rate=16000" },
        });
      }
    } catch (err) {
      console.error("Error processing client live message:", err);
    }
  });

  clientWs.on("close", () => {
    console.log("Client disconnected from Live WebSocket");
    if (liveSession && typeof liveSession.close === "function") {
      liveSession.close();
    }
  });
});

// ================= VITE MIDDLEWARE / PRODUCTION SERVING =================
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
