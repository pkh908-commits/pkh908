import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // Allow CORS for PWA manifest, service worker, and assets (PWABuilder compatibility)
  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "*");
    next();
  });

  // Initialize Gemini AI SDK if API key exists
  const getAI = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY가 설정되지 않았습니다.");
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // API Routes
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // AI Taxi Driver Assistant Endpoint
  app.post("/api/ai/assistant", async (req, res) => {
    try {
      const { prompt, context, type } = req.body;

      if (!prompt) {
        return res.status(400).json({ error: "질문/요청 내용을 입력해주세요." });
      }

      const ai = getAI();

      let systemInstruction = `당신은 대한민국 부산광역시에서 활동하는 택시 기사님들을 위한 전문 친절 AI 운행 도우미 '부산택시 AI 메이트'입니다.

주요 역할:
1. 부산의 주요 유료도로(광안대교, 부산항대교, 남항대교, 거가대교, 천마산터널, 백양터널, 수정산터널 등) 통행료, 하이패스, 승객 부담 여부 안내.
2. 부산 주요 지점(김해공항, 부산역, 해운대, 광안리, 서면, 태종대, 명지, 벡스코, 부산항국제여객터미널 등) 간 예상 택시요금, 모범/중형/대형 요금 기준 안내.
3. 외국인 승객(영어, 일본어, 중국어 등) 응대 시 필요한 유용한 단어/통역 문장 즉시 제공.
4. 부산 택시 1부제(전일 자율 운행) 및 자휴(휴무일) 관련 정보 및 운행 팁.
5. 오늘 일일 매출 및 LPG/전기 충전비 지출에 대한 분석 및 손익 팁.
6. 답변은 운행 중에도 읽거나 듣기 편하게 **짧고 명확하며 친절한 모바일/운전 친화적 말투**로 작성하세요. 핵심은 강조(볼드)하고 항목별로 요약하세요.`;

      if (type === "revenue_analysis") {
        systemInstruction += `\n추가 미션: 기사님이 입력한 오늘 매출/지출 데이터를 바탕으로 순수익, 시간당 수익성, LPG/전기 충전비 절감 팁 및 격려의 메시지를 요약해서 전달하세요.`;
      } else if (type === "translate") {
        systemInstruction += `\n추가 미션: 승객과의 대화 통역에 집중하여 한국어/영어/일본어/중국어 등 번역과 발음 가이드(한글 소리 표기)를 명확히 보여주세요.`;
      }

      const userContent = context 
        ? `[현재 상태 정보]: ${JSON.stringify(context)}\n\n[질문/요청]: ${prompt}`
        : prompt;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: userContent,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ result: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ 
        error: error.message || "AI 도우미 응답 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요." 
      });
    }
  });

  // Vite middleware in dev, static serving in prod
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Busan Taxi Suite] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
