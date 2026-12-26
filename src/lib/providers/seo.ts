import { generateJson } from "./llm";

export interface KeywordIdea {
  keyword: string;
  volume: number;
  difficulty: number;
  intent: string;
  cpc: number;
}

export interface SerpResult {
  position: number;
  title: string;
  url: string;
  snippet: string;
}

function getDataForSeoAuth(): string | null {
  const login = process.env.DATAFORSEO_LOGIN;
  const password = process.env.DATAFORSEO_PASSWORD;
  if (!login || !password) return null;
  return Buffer.from(`${login}:${password}`).toString("base64");
}

export async function fetchKeywordIdeas(seedKeywords: string[], domain: string, summary: string): Promise<{
  keywords: KeywordIdea[];
  provider: "dataforseo" | "llm_estimate";
}> {
  const auth = getDataForSeoAuth();
  if (auth && seedKeywords.length > 0) {
    try {
      const res = await fetch("https://api.dataforseo.com/v3/keywords_data/google_ads/keywords_for_keywords/live", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          {
            keywords: seedKeywords.slice(0, 5),
            location_code: 2840, // US
            language_code: "en",
            sort_by: "search_volume",
          },
        ]),
        signal: AbortSignal.timeout(15000),
      });

      if (res.ok) {
        const json = await res.json();
        const items = json?.tasks?.[0]?.result || [];
        if (Array.isArray(items) && items.length > 0) {
          const mapped: KeywordIdea[] = items.slice(0, 40).map((item: Record<string, unknown>) => {
            const comp = typeof item.competition_index === "number" ? item.competition_index : 35;
            return {
              keyword: String(item.keyword || ""),
              volume: Number(item.search_volume || 0),
              difficulty: Math.min(100, Math.max(5, Math.round(comp))),
              intent: String(item.keyword || "").match(/best|top|vs|review|compare/i)
                ? "commercial"
                : String(item.keyword || "").match(/buy|pricing|tool|software/i)
                ? "transactional"
                : "informational",
              cpc: Number(item.cpc || 0),
            };
          }).filter((k: KeywordIdea) => k.keyword.length > 2);

          if (mapped.length > 0) {
            return { keywords: mapped, provider: "dataforseo" };
          }
        }
      }
    } catch (err) {
      console.error("DataForSEO keyword lookup failed, falling back:", err);
    }
  }

  // Fallback: LLM-assisted keyword ideas
  const llmRes = await generateJson<{ keywords: KeywordIdea[] }>({
    system: "You are an SEO keyword researcher. Return 25 realistic long-tail keywords with estimated monthly search volume, keyword difficulty (0-100), search intent (informational, commercial, transactional), and CPC.",
    user: `Domain: ${domain}\nBusiness Summary: ${summary}\nSeed keywords: ${seedKeywords.join(", ")}\nReturn JSON: { "keywords": [{ "keyword": string, "volume": number, "difficulty": number, "intent": string, "cpc": number }] }`,
    fallback: () => ({
      keywords: [
        { keyword: `${domain} alternatives`, volume: 480, difficulty: 28, intent: "commercial", cpc: 2.1 },
        { keyword: `how to automate ${seedKeywords[0] || "seo content"}`, volume: 720, difficulty: 32, intent: "informational", cpc: 1.5 },
        { keyword: `best ${seedKeywords[0] || "seo"} tools for small business`, volume: 880, difficulty: 41, intent: "commercial", cpc: 3.4 },
        { keyword: `${seedKeywords[0] || "content marketing"} checklist`, volume: 590, difficulty: 24, intent: "informational", cpc: 1.1 },
        { keyword: `${seedKeywords[0] || "seo"} strategy guide`, volume: 1100, difficulty: 38, intent: "informational", cpc: 1.8 },
      ],
    }),
  });

  return {
    keywords: llmRes.data.keywords || [],
    provider: "llm_estimate",
  };
}

export async function fetchTopSerpResults(keyword: string): Promise<{
  results: SerpResult[];
  provider: "serper" | "dataforseo" | "fallback";
}> {
  const serperKey = process.env.SERPER_API_KEY;
  if (serperKey) {
    try {
      const res = await fetch("https://google.serper.dev/search", {
        method: "POST",
        headers: {
          "X-API-KEY": serperKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ q: keyword, num: 10 }),
        signal: AbortSignal.timeout(10000),
      });
      if (res.ok) {
        const json = await res.json();
        const organic = json?.organic || [];
        if (Array.isArray(organic) && organic.length > 0) {
          return {
            results: organic.slice(0, 10).map((item: Record<string, unknown>, idx: number) => ({
              position: idx + 1,
              title: String(item.title || ""),
              url: String(item.link || ""),
              snippet: String(item.snippet || ""),
            })),
            provider: "serper",
          };
        }
      }
    } catch (err) {
      console.error("Serper SERP failed:", err);
    }
  }

  const dfsAuth = getDataForSeoAuth();
  if (dfsAuth) {
    try {
      const res = await fetch("https://api.dataforseo.com/v3/serp/google/organic/live/advanced", {
        method: "POST",
        headers: {
          Authorization: `Basic ${dfsAuth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([{ keyword, location_code: 2840, language_code: "en", depth: 10 }]),
        signal: AbortSignal.timeout(12000),
      });
      if (res.ok) {
        const json = await res.json();
        const items = json?.tasks?.[0]?.result?.[0]?.items || [];
        const organic = items.filter((i: Record<string, unknown>) => i.type === "organic").slice(0, 10);
        if (organic.length > 0) {
          return {
            results: organic.map((item: Record<string, unknown>, idx: number) => ({
              position: idx + 1,
              title: String(item.title || ""),
              url: String(item.url || ""),
              snippet: String(item.description || ""),
            })),
            provider: "dataforseo",
          };
        }
      }
    } catch (err) {
      console.error("DataForSEO SERP failed:", err);
    }
  }

  return {
    results: [
      {
        position: 1,
        title: `Complete Guide to ${keyword}`,
        url: "https://example.com/guide",
        snippet: `Actionable steps, best practices, and common mistakes when implementing ${keyword}.`,
      },
      {
        position: 2,
        title: `${keyword}: Best Practices & Examples`,
        url: "https://example.com/best-practices",
        snippet: `Real-world examples and benchmarks for ${keyword}.`,
      },
    ],
    provider: "fallback",
  };
}
