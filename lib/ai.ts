import { fetch } from "expo/fetch";
import { getApiUrl } from "@/lib/query-client";

const TIMEOUT_MS = 15000;

export async function callAI(system: string, user: string): Promise<string | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const baseUrl = getApiUrl();
    const response = await fetch(`${baseUrl}api/ai`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ system, user }),
      signal: controller.signal,
    });

    clearTimeout(timeout);
    if (!response.ok) return null;

    const data = await response.json();
    if (data.error) return null;

    return data.result ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export function tryParseJSON<T>(raw: string): T | null {
  try {
    const cleaned = raw.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}
