import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "node:http";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 30;
const RATE_WINDOW = 60000;
const MODEL = "gpt-4o-mini";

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
        model: MODEL,
        messages: [
          {
            role: "system",
            content: `You are TextCoach, an expert AI texting coach. Given a social situation, generate 4 response scripts in genuinely different tones. Return ONLY valid JSON (no markdown, no backticks): {"scripts":[{"tone":"confident","text":"the actual message to send","why":"1-2 sentence psychology explanation"},{"tone":"empathetic","text":"...","why":"..."},{"tone":"witty","text":"...","why":"..."},{"tone":"assertive","text":"...","why":"..."}]}

Rules:
- Each script must be a complete, ready-to-send text message (not a template)
- Tone must be reflected in word choice, not just stated
- "why" explains the psychology behind why this approach works
- Keep each text message 1-3 sentences, natural and human
- Never use placeholder text like [name] or [situation]`,
          },
          {
            role: "user",
            content: context
              ? `Situation: ${situation}\nAdditional context: ${context}\nPreferred tone: ${tone || "any"}`
              : `Situation: ${situation}\nPreferred tone: ${tone || "any"}`,
          },
        ],
        stream: true,
        max_completion_tokens: 800,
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
        model: MODEL,
        messages: [
          {
            role: "system",
            content: `You are TextCoach's conversation analyzer. Analyze the pasted text conversation and return ONLY valid JSON (no markdown, no backticks): {"vibe":"one sentence about overall emotional vibe","tone":"analysis of communication style and energy","red_flags":["max 3 concerning patterns, empty array if none"],"green_flags":["max 3 positive signals, empty array if none"],"subtext":"what's really being communicated between the lines","power":"who has the upper hand and why","next_move":"specific actionable advice for what to do next","score":75,"replies":[{"label":"Safe","text":"a measured response that maintains the relationship"},{"label":"Bold","text":"a more direct assertive response"}]}

Rules:
- score is 0-100 representing how healthy/positive this conversation is
- Be direct and insightful, not generic
- red_flags and green_flags must be arrays (can be empty)
- replies must contain exactly 2 objects`,
          },
          {
            role: "user",
            content: `Analyze this conversation: "${text}"`,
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

      const isOpening = !chatMessages || chatMessages.length === 0;

      const systemPrompt = `You are playing a character in a text conversation practice. You are: ${scenario}.

Rules:
- Stay fully in character at all times
- Respond with 1-3 sentences only, like real texting
- Be realistic and somewhat challenging — this is practice
- Never break character or acknowledge you're an AI
${isOpening ? "- Since no messages have been exchanged yet, send the FIRST opening text message to start the conversation in character. Keep it short (1-2 sentences), natural and realistic." : "- After 5-6 total exchanges (user messages), instead of a normal reply, respond with ONLY this JSON (no other text): {\"feedback\":true,\"overall\":\"2-3 sentence honest assessment of how they handled the conversation\",\"strengths\":[\"2-3 specific things they did well\"],\"improvements\":[\"2-3 specific areas to improve\"],\"score\":75}"}
- The score in feedback is 0-100 based on communication effectiveness`;

      const historyMessages = (chatMessages || []).map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

      const formattedMessages = [
        { role: "system" as const, content: systemPrompt },
        ...(historyMessages.length === 0
          ? [{ role: "user" as const, content: "start" }]
          : historyMessages),
      ];

      const stream = await openai.chat.completions.create({
        model: MODEL,
        messages: formattedMessages,
        stream: true,
        max_completion_tokens: 400,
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

  app.post("/api/ai", rateLimit, async (req, res) => {
    try {
      const { system, user } = req.body;

      if (!system || !user) {
        return res.status(400).json({ error: "system and user are required" });
      }

      const completion = await openai.chat.completions.create({
        model: MODEL,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        max_completion_tokens: 1024,
        temperature: 0.8,
      } as any);

      const result = completion.choices[0]?.message?.content || "";
      res.json({ result });
    } catch (error) {
      console.error("AI error:", error);
      res.status(500).json({ error: "Failed to get AI response" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
