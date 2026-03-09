import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "node:http";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 20;
const RATE_WINDOW = 60000;

function rateLimit(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW });
    return next();
  }

  if (entry.count >= RATE_LIMIT) {
    return res.status(429).json({ error: "Too many requests. Please wait a moment." });
  }

  entry.count++;
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/coach", rateLimit, async (req, res) => {
    try {
      const { situation, context, tone } = req.body;

      if (!situation) {
        return res.status(400).json({ error: "Situation is required" });
      }

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("X-Accel-Buffering", "no");
      res.flushHeaders();

      const toneInstruction = tone ? `Write in a ${tone} tone.` : "Write in a confident, natural tone.";

      const stream = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          {
            role: "system",
            content: `You are TextCoach, an expert communication coach. You help people craft the perfect text messages for tricky situations. ${toneInstruction}

Your job:
1. Generate a ready-to-send text message for the given situation
2. Keep it natural, authentic, and human
3. Match the appropriate tone for the situation
4. Keep messages concise (1-3 sentences typically)
5. If context is provided, incorporate it naturally

Format your response as just the text message itself - no quotes, no explanation, no preamble. Just the message they can copy and send.`,
          },
          {
            role: "user",
            content: context
              ? `Situation: ${situation}\nAdditional context: ${context}`
              : `Situation: ${situation}`,
          },
        ],
        stream: true,
        max_completion_tokens: 500,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      res.write("data: [DONE]\n\n");
      res.end();
    } catch (error) {
      console.error("Coach error:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed to generate script" });
      } else {
        res.write(`data: ${JSON.stringify({ error: "Failed to generate" })}\n\n`);
        res.end();
      }
    }
  });

  app.post("/api/analyze", rateLimit, async (req, res) => {
    try {
      const { text } = req.body;

      if (!text) {
        return res.status(400).json({ error: "Text is required" });
      }

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("X-Accel-Buffering", "no");
      res.flushHeaders();

      const stream = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          {
            role: "system",
            content: `You are TextCoach, an expert communication analyst. Analyze the given text message or conversation and provide insights.

Your analysis should cover:
1. **Tone Reading** - What emotional tone does this message convey?
2. **Hidden Meaning** - What might the sender really be saying between the lines?
3. **Red/Green Flags** - Any concerning or positive patterns?
4. **Suggested Response** - A ready-to-send reply if appropriate

Keep your analysis concise, insightful, and actionable. Use a warm, coaching tone. Format with markdown-style headers using **bold** for section titles.`,
          },
          {
            role: "user",
            content: `Analyze this text: "${text}"`,
          },
        ],
        stream: true,
        max_completion_tokens: 1000,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      res.write("data: [DONE]\n\n");
      res.end();
    } catch (error) {
      console.error("Analyze error:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed to analyze" });
      } else {
        res.write(`data: ${JSON.stringify({ error: "Failed to analyze" })}\n\n`);
        res.end();
      }
    }
  });

  app.post("/api/practice", rateLimit, async (req, res) => {
    try {
      const { scenario, messages: chatMessages } = req.body;

      if (!scenario || !chatMessages) {
        return res.status(400).json({ error: "Scenario and messages are required" });
      }

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("X-Accel-Buffering", "no");
      res.flushHeaders();

      const systemPrompt = `You are roleplaying as ${scenario}. Stay in character throughout the conversation. Respond naturally and realistically as this person would in a text message conversation. Keep responses to 1-3 sentences, like real texting. Be authentic - sometimes be difficult, sometimes be understanding, depending on what fits the character. Never break character or acknowledge you're an AI.`;

      const formattedMessages = [
        { role: "system" as const, content: systemPrompt },
        ...chatMessages.map((m: { role: string; content: string }) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ];

      const stream = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: formattedMessages,
        stream: true,
        max_completion_tokens: 300,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      res.write("data: [DONE]\n\n");
      res.end();
    } catch (error) {
      console.error("Practice error:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed to get response" });
      } else {
        res.write(`data: ${JSON.stringify({ error: "Failed to respond" })}\n\n`);
        res.end();
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
