import OpenAI from "openai";

const openaiKey = process.env.OPENAI_API_KEY;
const groqKey = process.env.GROQ_API_KEY;
const geminiKey = process.env.GEMINI_API_KEY;

const client = openaiKey
  ? new OpenAI({ apiKey: openaiKey })
  : groqKey
  ? new OpenAI({
      apiKey: groqKey,
      baseURL: "https://api.groq.com/openai/v1",
    })
  : geminiKey
  ? new OpenAI({
      apiKey: geminiKey,
      baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
    })
  : null;

export const FAST_MODEL = openaiKey
  ? process.env.OPENAI_MODEL_FAST || "gpt-4o-mini"
  : groqKey
  ? process.env.GROQ_MODEL_FAST || "llama-3.3-70b-versatile"
  : process.env.GEMINI_MODEL_FAST || "gemini-2.5-flash";

export const WRITER_MODEL = openaiKey
  ? process.env.OPENAI_MODEL_WRITER || "gpt-4o"
  : groqKey
  ? process.env.GROQ_MODEL_WRITER || "llama-3.3-70b-versatile"
  : process.env.GEMINI_MODEL_WRITER || "gemini-2.5-flash";

export interface LlmResult<T> {
  data: T;
  costUsd: number;
  usedFallback: boolean;
}

function estimateCostUsd(model: string, promptTokens: number, completionTokens: number): number {
  if (!openaiKey && (groqKey || geminiKey)) {
    return Number(((promptTokens * 0.1 + completionTokens * 0.4) / 1_000_000).toFixed(5));
  }
  const isMini = model.includes("mini");
  const inRate = isMini ? 0.15 / 1_000_000 : 2.5 / 1_000_000;
  const outRate = isMini ? 0.6 / 1_000_000 : 10.0 / 1_000_000;
  return Number((promptTokens * inRate + completionTokens * outRate).toFixed(5));
}

export async function generateText(params: {
  system: string;
  user: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
}): Promise<LlmResult<string>> {
  const model = params.model || FAST_MODEL;
  if (!client) {
    return {
      data: `[Demo Mode — Add GROQ_API_KEY, GEMINI_API_KEY, or OPENAI_API_KEY in .env for real AI output]\n\n${params.user.slice(0, 400)}`,
      costUsd: 0,
      usedFallback: true,
    };
  }

  try {
    const res = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: params.system },
        { role: "user", content: params.user },
      ],
      max_tokens: params.maxTokens ?? 3500,
      temperature: params.temperature ?? 0.5,
    });

    const text = res.choices[0]?.message?.content || "";
    const costUsd = estimateCostUsd(
      model,
      res.usage?.prompt_tokens ?? 0,
      res.usage?.completion_tokens ?? 0
    );

    return { data: text, costUsd, usedFallback: false };
  } catch (err) {
    console.error("LLM generateText error, using fallback:", err);
    return {
      data: `[AI Provider Error — Check API key/billing]\n\n${params.user.slice(0, 400)}`,
      costUsd: 0,
      usedFallback: true,
    };
  }
}

export async function generateJson<T>(params: {
  system: string;
  user: string;
  model?: string;
  fallback: () => T;
}): Promise<LlmResult<T>> {
  const model = params.model || FAST_MODEL;
  if (!client) {
    return {
      data: params.fallback(),
      costUsd: 0,
      usedFallback: true,
    };
  }

  try {
    const res = await client.chat.completions.create({
      model,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: `${params.system}\nAlways respond with valid JSON only.` },
        { role: "user", content: params.user },
      ],
      temperature: 0.4,
    });

    const raw = res.choices[0]?.message?.content || "{}";
    const costUsd = estimateCostUsd(
      model,
      res.usage?.prompt_tokens ?? 0,
      res.usage?.completion_tokens ?? 0
    );

    return { data: JSON.parse(raw) as T, costUsd, usedFallback: false };
  } catch (err) {
    console.error("LLM generateJson error, using fallback:", err);
    return { data: params.fallback(), costUsd: 0, usedFallback: true };
  }
}
