import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

// Initialize Google Gen AI
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// REST API Routes

// 1. Generate Voiceover/Storyboard structure
app.post("/api/generate-project", async (req: Request, res: Response) => {
  try {
    if (!ai) {
      return res.status(500).json({ 
        error: "Sistem membutuhkan API Key Gemini. Hubungi admin atau atur di panel Secrets Anda." 
      });
    }

    const { topic, audience, tone, visualStyle, language } = req.body;

    const prompt = `
      Buatlah satu storyboard detail untuk video pendek/reel/Tiktok (durasi sekitar 30-45 detik, terdiri atas 5 scene berturut-turut).
      Topik: ${topic || "Tips Mengatur Waktu Sehari-hari"}
      Target Audiens: ${audience || "Umum"}
      Nada Bicara / Tone: ${tone || "Inspiratif & Semangat"}
      Gaya Visual: ${visualStyle || "Cinematic 3D render"}
      Bahasa Narasi: ${language || "Indonesian"}

      Buatlah judul menarik yang eye-catching untuk video ini, deskripsi singkat, 
      dan 5 halaman papan cerita (scenes) terstruktur.
      Setiap scene harus berisi:
      1. Scene Number (1-5)
      2. Narration text: Teks sulih suara (voiceover) pembacaan narator dalam bahasa ${language || "Indonesian"}. Harus terdengar alami, bersahabat, mengalir, dan bernada sesuai dengan tone requested.
      3. Caption text: teks overlay/subtitle pendek untuk ditampilkan di layar (singkat, padat, gaya pop-up TikTok).
      4. Image prompt (HARUS ditulis dalam bahasa Inggris): prompt kustom yang sangat detail dan visual menggambarkan isi scene tersebut. Sertakan petunjuk gaya '${visualStyle || "Cinematic 3D render"}' di dalam setiap prompt tersebut secara kreatif, berpencahayaan dramatis, detail tinggi.
      5. Duration: Durasi scene dalam detik (misal: 6 atau 7 detik).
      6. Music mood: Rekomendasi mood musik untuk scene tersebut.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Anda adalah Scriptwriter Profesional & Ahli Editor Video Pendek (TikTok, Instagram Reels, YouTube Shorts). Anda selalu memberikan respon berformat JSON yang komperhensif, mengutamakan estetika tinggi dan narasi voiceover yang sangat natural.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["title", "description", "targetAudience", "overallTone", "visualStyle", "scenes"],
          properties: {
            title: { type: Type.STRING, description: "Judul video pendek yang sangat catch dan mengundang klik" },
            description: { type: Type.STRING, description: "Deskripsi singkat isi video" },
            targetAudience: { type: Type.STRING },
            overallTone: { type: Type.STRING },
            visualStyle: { type: Type.STRING },
            scenes: {
              type: Type.ARRAY,
              description: "Daftar 5 scene video pendek berturutan",
              items: {
                type: Type.OBJECT,
                required: ["sceneNumber", "narrationText", "captionText", "imagePrompt", "durationSec", "musicMood"],
                properties: {
                  sceneNumber: { type: Type.INTEGER },
                  narrationText: { type: Type.STRING, description: "Teks sulih suara yang diucapkan narator dengan alami" },
                  captionText: { type: Type.STRING, description: "Teks overlay subtitle yang tampil di video (pendek, 3-6 kata)" },
                  imagePrompt: { type: Type.STRING, description: "Deskripsi detail dalam bahasa Inggris untuk generator gambar" },
                  durationSec: { type: Type.INTEGER, description: "Durasi scene dalam detik (4 hingga 9 detik)" },
                  musicMood: { type: Type.STRING, description: "Mood instrumen latar belakang yang cocok" }
                }
              }
            }
          }
        }
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("Gagal memperoleh respon teks dari Gemini.");
    }

    const data = JSON.parse(textOutput.trim());
    return res.json({ success: true, project: data });
  } catch (error: any) {
    console.error("Error generating project:", error);
    return res.status(500).json({ error: error.message || "Terjadi kesalahan internal saat membuat proyek." });
  }
});

// Helper keyword fallback to curate beautiful vertical images when Gemini Image API limits are hit or key is not provided.
function getThematicFallbackImage(prompt: string): string {
  const lowercasePrompt = prompt.toLowerCase();
  
  if (lowercasePrompt.includes("money") || lowercasePrompt.includes("gold") || lowercasePrompt.includes("financial") || lowercasePrompt.includes("coin") || lowercasePrompt.includes("rich") || lowercasePrompt.includes("save") || lowercasePrompt.includes("boncos") || lowercasePrompt.includes("pocket")) {
    return "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=500&auto=format&fit=crop&q=80&sig=money";
  }
  if (lowercasePrompt.includes("phone") || lowercasePrompt.includes("mobile") || lowercasePrompt.includes("gadget") || lowercasePrompt.includes("tech") || lowercasePrompt.includes("circuit") || lowercasePrompt.includes("cyberpunk")) {
    return "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&auto=format&fit=crop&q=80&sig=tech";
  }
  if (lowercasePrompt.includes("clock") || lowercasePrompt.includes("time") || lowercasePrompt.includes("focus") || lowercasePrompt.includes("pomodoro") || lowercasePrompt.includes("habit") || lowercasePrompt.includes("study") || lowercasePrompt.includes("work")) {
    return "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=500&auto=format&fit=crop&q=80&sig=time";
  }
  if (lowercasePrompt.includes("meditation") || lowercasePrompt.includes("peace") || lowercasePrompt.includes("calm") || lowercasePrompt.includes("motivate") || lowercasePrompt.includes("failure") || lowercasePrompt.includes("dream") || lowercasePrompt.includes("mind") || lowercasePrompt.includes("heart") || lowercasePrompt.includes("breath")) {
    return "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?w=500&auto=format&fit=crop&q=80&sig=motivation";
  }
  if (lowercasePrompt.includes("sea") || lowercasePrompt.includes("ocean") || lowercasePrompt.includes("bioluminescent") || lowercasePrompt.includes("space") || lowercasePrompt.includes("universe") || lowercasePrompt.includes("dark") || lowercasePrompt.includes("star") || lowercasePrompt.includes("sky")) {
    return "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=500&auto=format&fit=crop&q=80&sig=space";
  }
  if (lowercasePrompt.includes("water") || lowercasePrompt.includes("paint") || lowercasePrompt.includes("art") || lowercasePrompt.includes("watercolor") || lowercasePrompt.includes("color") || lowercasePrompt.includes("illustration")) {
    return "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=500&auto=format&fit=crop&q=80&sig=art";
  }
  
  // General atmospheric defaults matching based on prompt hash to maintain consistency
  const hash = prompt.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const fallbacks = [
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop&q=80&sig=1", // Beach
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=500&auto=format&fit=crop&q=80&sig=2", // Forest fog
    "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=500&auto=format&fit=crop&q=80&sig=3", // Whimsical sky
    "https://images.unsplash.com/photo-1519751138087-5bf79df62d5b?w=500&auto=format&fit=crop&q=80&sig=4", // Golden glitter stars
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=80&sig=5"  // Abstract render
  ];
  return fallbacks[hash % fallbacks.length];
}

// 2. Generate Image for a scene
app.post("/api/generate-scene-image", async (req: Request, res: Response) => {
  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Prompt gambar wajib dikirimkan." });
  }

  try {
    if (!ai) {
      const fallbackUrl = getThematicFallbackImage(prompt);
      return res.json({ 
        success: true, 
        imageUrl: fallbackUrl,
        isFallback: true,
        message: "Menggunakan fallback gambar artistik bertema karena API key tidak ditemukan."
      });
    }

    // Call Gemini 2.5 flash image or similar
    console.log("Generating image with prompt via Gemini:", prompt);
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: [
        {
          text: `Create a gorgeous artistic scene illustration. High quality representation, detailed digital concept art. Prompt: ${prompt}`
        }
      ],
      config: {
        imageConfig: {
          aspectRatio: "9:16", // Perfect portrait orientation for short videos
        }
      }
    });

    let base54Data = "";
    if (response.candidates && response.candidates[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          base54Data = part.inlineData.data;
          break;
        }
      }
    }

    if (base54Data) {
      return res.json({
        success: true,
        imageUrl: `data:image/png;base64,${base54Data}`
      });
    } else {
      const fallbackUrl = getThematicFallbackImage(prompt);
      return res.json({
        success: true,
        imageUrl: fallbackUrl,
        isFallback: true
      });
    }
  } catch (error: any) {
    console.warn("Error generating scene image via Gemini:", error.message || error);
    // Graceful thematic fallback instead of raising raw 500 error on client
    const fallbackUrl = getThematicFallbackImage(prompt);
    return res.json({ 
      success: true, 
      imageUrl: fallbackUrl,
      isFallback: true,
      errorMsg: error.message 
    });
  }
});

// Configure Vite or Static Asset delivery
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
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server AI Short Video Studio berjalan di http://localhost:${PORT}`);
  });
}

startServer();
