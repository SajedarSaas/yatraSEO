import { prisma } from "./prisma";
import { fetchKeywordIdeas } from "./providers/seo";
import { generateJson, FAST_MODEL } from "./providers/llm";

interface ProposedTopic {
  title: string;
  mainKeyword: string;
  type: "guide" | "list" | "comparison";
}

export async function generateContentPlanForProject(projectId: string, count = 20) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      sitePages: { select: { title: true, url: true } },
      topics: { select: { title: true, mainKeyword: true } },
    },
  });
  if (!project) throw new Error("Project not found");

  const job = await prisma.job.create({
    data: {
      projectId,
      type: "keywords",
      status: "writing",
      step: "fetching_keywords",
    },
  });

  try {
    // 1. Derive seed keywords from business profile
    const seedRes = await generateJson<{ seeds: string[] }>({
      model: FAST_MODEL,
      system: "Extract 4 concise 2-3 word SEO seed keywords for this business.",
      user: `Product: ${project.productSummary}\nAudience: ${project.audience}\nDomain: ${project.domain}\nReturn JSON: { "seeds": string[] }`,
      fallback: () => ({
        seeds: [
          project.domain.split(".")[0],
          `${project.domain.split(".")[0]} guide`,
          `${project.domain.split(".")[0]} tips`,
          `${project.domain.split(".")[0]} tools`,
        ],
      }),
    });

    // 2. Fetch keyword metrics (FR-05)
    const kwResult = await fetchKeywordIdeas(
      seedRes.data.seeds || [project.name],
      project.domain,
      project.productSummary
    );

    const savedKeywords: Array<{
      id: string;
      keyword: string;
      volume: number;
      difficulty: number;
      intent: string;
      cpc: number;
    }> = [];
    for (const kw of kwResult.keywords) {
      if (!kw.keyword) continue;
      const saved = await prisma.keyword.upsert({
        where: { projectId_keyword: { projectId, keyword: kw.keyword.toLowerCase() } },
        update: {
          volume: kw.volume,
          difficulty: kw.difficulty,
          intent: kw.intent,
          cpc: kw.cpc,
        },
        create: {
          projectId,
          keyword: kw.keyword.toLowerCase(),
          volume: kw.volume,
          difficulty: kw.difficulty,
          intent: kw.intent,
          cpc: kw.cpc,
        },
      });
      savedKeywords.push(saved);
    }

    // 3. Cluster keywords & propose >= 20 topics avoiding duplicates of existing pages (FR-06)
    const existingTitles = [
      ...project.sitePages.map((p) => p.title),
      ...project.topics.map((t) => t.title),
    ]
      .filter(Boolean)
      .slice(0, 60);

    const kwListText = savedKeywords
      .slice(0, 35)
      .map((k) => `${k.keyword} (vol:${k.volume}, kd:${k.difficulty}, intent:${k.intent})`)
      .join("\n");

    const planRes = await generateJson<{ topics: ProposedTopic[] }>({
      model: FAST_MODEL,
      system:
        "You are an SEO content strategist. Propose distinct blog article topics with title, mainKeyword, and type ('guide' | 'list' | 'comparison'). Avoid duplicating existing site pages and avoid prohibited topics.",
      user: `Business: ${project.productSummary}\nAudience: ${project.audience}\nLanguage: ${project.language}\nTone: ${project.tone}\nTopics to avoid: ${project.topicsToAvoid || "none"}\n\nExisting pages/topics to NOT duplicate:\n${existingTitles.join("\n")}\n\nAvailable keywords:\n${kwListText}\n\nReturn JSON with at least ${count} topics: { "topics": [{ "title": string, "mainKeyword": string, "type": "guide"|"list"|"comparison" }] }`,
      fallback: () => {
        const base = project.name || project.domain;
        const fallbackTopics: ProposedTopic[] = [];
        const templates: Array<{ prefix: string; type: "guide" | "list" | "comparison" }> = [
          { prefix: `Complete Guide to ${base} Workflows`, type: "guide" },
          { prefix: `10 Best Practices for ${base} Users`, type: "list" },
          { prefix: `${base} vs Traditional Alternatives`, type: "comparison" },
          { prefix: `How to Scale Results with ${base}`, type: "guide" },
          { prefix: `7 Common Mistakes to Avoid in ${base}`, type: "list" },
        ];
        for (let i = 0; i < count; i++) {
          const tpl = templates[i % templates.length];
          const kw = savedKeywords[i % Math.max(1, savedKeywords.length)]?.keyword || `${base} strategy ${i + 1}`;
          fallbackTopics.push({
            title: `${tpl.prefix} (${i + 1})`,
            mainKeyword: kw,
            type: tpl.type,
          });
        }
        return { topics: fallbackTopics };
      },
    });

    const maxPosAgg = await prisma.topic.aggregate({
      where: { projectId },
      _max: { position: true },
    });
    let nextPos = (maxPosAgg._max.position ?? -1) + 1;

    const existingSet = new Set(project.topics.map((t) => t.title.toLowerCase()));
    const kwByText = new Map(savedKeywords.map((k) => [k.keyword.toLowerCase(), k]));

    const createdTopics = [];
    for (const t of planRes.data.topics || []) {
      if (!t.title || existingSet.has(t.title.toLowerCase())) continue;
      existingSet.add(t.title.toLowerCase());

      const matchedKw = kwByText.get((t.mainKeyword || "").toLowerCase()) || savedKeywords[0];
      const validType = t.type === "list" || t.type === "comparison" ? t.type : "guide";

      const created = await prisma.topic.create({
        data: {
          projectId,
          keywordId: matchedKw?.id || null,
          title: t.title.slice(0, 200),
          mainKeyword: (t.mainKeyword || matchedKw?.keyword || project.name).slice(0, 120),
          type: validType,
          status: "suggested",
          position: nextPos++,
          volume: matchedKw?.volume ?? 320,
          difficulty: matchedKw?.difficulty ?? 30,
          intent: matchedKw?.intent ?? "informational",
        },
      });
      createdTopics.push(created);
    }

    await prisma.job.update({
      where: { id: job.id },
      data: {
        status: "completed",
        step: "done",
        costUsd: seedRes.costUsd + planRes.costUsd,
      },
    });

    return {
      keywordsCount: savedKeywords.length,
      topicsCreated: createdTopics.length,
      provider: kwResult.provider,
    };
  } catch (err) {
    await prisma.job.update({
      where: { id: job.id },
      data: {
        status: "failed",
        error: err instanceof Error ? err.message : "Failed to generate content plan",
      },
    });
    throw err;
  }
}

export async function refillContentPlanIfNeeded(projectId: string) {
  const remaining = await prisma.topic.count({
    where: {
      projectId,
      status: { in: ["suggested", "approved"] },
    },
  });

  if (remaining < 5) {
    return generateContentPlanForProject(projectId, 15);
  }
  return { skipped: true, remaining };
}
