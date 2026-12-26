import OpenAI from "openai";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export const FAST_MODEL = process.env.OPENAI_MODEL_FAST || "gpt-4o-mini";
export const WRITER_MODEL = process.env.OPENAI_MODEL_WRITER || "gpt-4o";

export interface LlmResult<T> {
  data: T;
  costUsd: number;
  usedFallback: boolean;
}

function estimateCostUsd(model: string, promptTokens: number, completionTokens: number): number {
  // Approximate pricing per 1M tokens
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
  if (!openai) {
    return {
      data: `[Demo Mode — Add OPENAI_API_KEY in .env for real AI output]\n\n${params.user.slice(0, 400)}`,
      costUsd: 0,
      usedFallback: true,
    };
  }

  const res = await openai.chat.completions.create({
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
}

export async function generateJson<T>(params: {
  system: string;
  user: string;
  model?: string;
  fallback: () => T;
}): Promise<LlmResult<T>> {
  const model = params.model || FAST_MODEL;
  if (!openai) {
    return {
      data: params.fallback(),
      costUsd: 0,
      usedFallback: true,
    };
  }

  const res = await openai.chat.completions.create({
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

  try {
    return { data: JSON.parse(raw) as T, costUsd, usedFallback: false };
  } catch {
    return { data: params.fallback(), costUsd, usedFallback: true };
  }
}
