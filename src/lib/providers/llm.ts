import OpenAI from "openai";

const openaiKey = process.env.OPENAI_API_KEY;
const groqKey = process.env.GROQ_API_KEY;

const client = openaiKey
  ? new OpenAI({ apiKey: openaiKey })
  : groqKey
  ? new OpenAI({
      apiKey: groqKey,
      baseURL: "https://api.groq.com/openai/v1",
    })
  : null;

export const FAST_MODEL = openaiKey
  ? process.env.OPENAI_MODEL_FAST || "gpt-4o-mini"
  : process.env.GROQ_MODEL_FAST || "openai/gpt-oss-20b";

export const WRITER_MODEL = openaiKey
  ? process.env.OPENAI_MODEL_WRITER || "gpt-4o"
  : process.env.GROQ_MODEL_WRITER || "openai/gpt-oss-120b";

export interface LlmResult<T> {
  data: T;
  costUsd: number;
}

function estimateCostUsd(model: string, promptTokens: number, completionTokens: number): number {
  if (!openaiKey && groqKey) {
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
  if (!client) {
    throw new Error("No LLM API key configured. Set GROQ_API_KEY or OPENAI_API_KEY.");
  }

  const model = params.model || FAST_MODEL;
  const res = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: params.system },
      { role: "user", content: params.user },
    ],
    max_tokens: params.maxTokens ?? 4000,
    temperature: params.temperature ?? 0.5,
  });

  const text = res.choices[0]?.message?.content?.trim();
  if (!text) {
    throw new Error("LLM returned an empty response.");
  }

  const costUsd = estimateCostUsd(
    model,
    res.usage?.prompt_tokens ?? 0,
    res.usage?.completion_tokens ?? 0
  );

  return { data: text, costUsd };
}

export async function generateJson<T>(params: {
  system: string;
  user: string;
  model?: string;
}): Promise<LlmResult<T>> {
  if (!client) {
    throw new Error("No LLM API key configured. Set GROQ_API_KEY or OPENAI_API_KEY.");
  }

  const model = params.model || FAST_MODEL;
  const res = await client.chat.completions.create({
    model,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: `${params.system}\nAlways respond with valid JSON only.` },
      { role: "user", content: params.user },
    ],
    temperature: 0.4,
  });

  const raw = res.choices[0]?.message?.content;
  if (!raw) {
    throw new Error("LLM returned empty JSON.");
  }

  const costUsd = estimateCostUsd(
    model,
    res.usage?.prompt_tokens ?? 0,
    res.usage?.completion_tokens ?? 0
  );

  return { data: JSON.parse(raw) as T, costUsd };
}
