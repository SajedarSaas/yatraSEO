import * as cheerio from "cheerio";
import { prisma } from "./prisma";
import { safeFetchText, validatePublicUrl } from "./ssrf";

interface RobotsRules {
  disallow: string[];
}

function parseRobotsTxt(content: string): RobotsRules {
  const lines = content.split(/\r?\n/);
  let inGlobalAgent = false;
  const disallow: string[] = [];

  for (const rawLine of lines) {
    const line = rawLine.split("#")[0].trim();
    if (!line) continue;
    const lower = line.toLowerCase();
    if (lower.startsWith("user-agent:")) {
      const agent = line.slice("user-agent:".length).trim();
      inGlobalAgent = agent === "*";
    } else if (inGlobalAgent && lower.startsWith("disallow:")) {
      const path = line.slice("disallow:".length).trim();
      if (path) disallow.push(path);
    }
  }
  return { disallow };
}

function isAllowedByRobots(pathname: string, rules: RobotsRules): boolean {
  for (const rule of rules.disallow) {
    if (rule === "/") return false;
    if (pathname.startsWith(rule)) return false;
  }
  return true;
}

async function fetchSitemapUrls(origin: string, maxUrls = 200): Promise<string[]> {
  const urls: string[] = [];
  const visited = new Set<string>();

  async function readSitemap(sitemapUrl: string, depth = 0) {
    if (depth > 2 || urls.length >= maxUrls || visited.has(sitemapUrl)) return;
    visited.add(sitemapUrl);
    try {
      const res = await safeFetchText(sitemapUrl, 2_000_000, 6000);
      if (!res.ok) return;
      const $ = cheerio.load(res.text, { xmlMode: true });

      const childSitemaps = $("sitemap > loc")
        .map((_, el) => $(el).text().trim())
        .get()
        .slice(0, 5);

      for (const child of childSitemaps) {
        if (urls.length >= maxUrls) break;
        await readSitemap(child, depth + 1);
      }

      $("url > loc").each((_, el) => {
        if (urls.length < maxUrls) {
          const loc = $(el).text().trim();
          if (loc) urls.push(loc);
        }
      });
    } catch {
      // Ignore missing or invalid sitemaps
    }
  }

  await readSitemap(`${origin}/sitemap.xml`);
  if (urls.length === 0) {
    await readSitemap(`${origin}/sitemap_index.xml`);
  }
  return Array.from(new Set(urls)).slice(0, maxUrls);
}

export interface CrawlResult {
  pagesCount: number;
  homepageSummary: string;
  homepageTitle: string;
}

export async function crawlProjectWebsite(projectId: string, rawUrl: string): Promise<CrawlResult> {
  const parsed = await validatePublicUrl(rawUrl);
  const origin = parsed.origin;

  // 1. Fetch robots.txt
  let robotsRules: RobotsRules = { disallow: [] };
  try {
    const robotsRes = await safeFetchText(`${origin}/robots.txt`, 200_000, 5000);
    if (robotsRes.ok) {
      robotsRules = parseRobotsTxt(robotsRes.text);
    }
  } catch {
    // No robots.txt
  }

  // 2. Fetch homepage first to validate reachability (FR-02)
  const homeRes = await safeFetchText(origin, 1_500_000, 8000);
  if (!homeRes.ok) {
    throw new Error(`Website returned HTTP ${homeRes.status}`);
  }

  const $home = cheerio.load(homeRes.text);
  const homepageTitle = $home("title").first().text().trim() || parsed.hostname;
  const homepageMeta = $home('meta[name="description"]').attr("content")?.trim() || "";
  const homepageH1 = $home("h1").first().text().trim() || "";

  // Extract clean text from homepage (data only, strip scripts/styles)
  $home("script, style, noscript, svg").remove();
  const bodyText = $home("body").text().replace(/\s+/g, " ").trim().slice(0, 3500);
  const homepageSummary = `Title: ${homepageTitle}\nMeta: ${homepageMeta}\nH1: ${homepageH1}\nContent: ${bodyText}`;

  // 3. Collect URLs from sitemap + homepage links (up to 200)
  const discovered = new Set<string>([origin]);
  const sitemapUrls = await fetchSitemapUrls(origin, 200);
  for (const u of sitemapUrls) {
    if (discovered.size >= 200) break;
    try {
      const uObj = new URL(u);
      if (uObj.hostname === parsed.hostname && isAllowedByRobots(uObj.pathname, robotsRules)) {
        discovered.add(uObj.origin + uObj.pathname);
      }
    } catch {
      // skip invalid url
    }
  }

  if (discovered.size < 20) {
    const $links = cheerio.load(homeRes.text);
    $links("a[href]").each((_, el) => {
      if (discovered.size >= 200) return;
      const href = $links(el).attr("href");
      if (!href) return;
      try {
        const resolved = new URL(href, origin);
        if (
          resolved.hostname === parsed.hostname &&
          (resolved.protocol === "http:" || resolved.protocol === "https:") &&
          isAllowedByRobots(resolved.pathname, robotsRules)
        ) {
          discovered.add(resolved.origin + resolved.pathname);
        }
      } catch {
        // skip
      }
    });
  }

  const allUrls = Array.from(discovered).slice(0, 200);

  // Crawl metadata for up to 25 pages in parallel batches so onboarding stays fast
  const toFetch = allUrls.slice(1, 26);
  const pageRecords: Array<{
    url: string;
    title: string;
    metaDescription: string;
    h1: string;
    wordCount: number;
  }> = [
    {
      url: origin,
      title: homepageTitle,
      metaDescription: homepageMeta,
      h1: homepageH1,
      wordCount: bodyText.split(/\s+/).filter(Boolean).length,
    },
  ];

  const batchSize = 5;
  for (let i = 0; i < toFetch.length; i += batchSize) {
    const batch = toFetch.slice(i, i + batchSize);
    const results = await Promise.allSettled(
      batch.map(async (pageUrl) => {
        const res = await safeFetchText(pageUrl, 500_000, 5000);
        if (!res.ok) return { url: pageUrl, title: pageUrl, metaDescription: "", h1: "", wordCount: 0 };
        const $ = cheerio.load(res.text);
        const title = $("title").first().text().trim() || pageUrl;
        const metaDescription = $('meta[name="description"]').attr("content")?.trim() || "";
        const h1 = $("h1").first().text().trim() || "";
        $("script, style, noscript").remove();
        const words = $("body").text().replace(/\s+/g, " ").trim().split(/\s+/).filter(Boolean).length;
        return { url: pageUrl, title, metaDescription, h1, wordCount: words };
      })
    );

    for (const r of results) {
      if (r.status === "fulfilled") {
        pageRecords.push(r.value);
      }
    }
  }

  // Remaining discovered URLs (up to 200) stored with slug-derived titles for internal linking
  for (const remainingUrl of allUrls.slice(26)) {
    const slugTitle = new URL(remainingUrl).pathname.replace(/[-_/]+/g, " ").trim() || remainingUrl;
    pageRecords.push({
      url: remainingUrl,
      title: slugTitle,
      metaDescription: "",
      h1: "",
      wordCount: 0,
    });
  }

  // Upsert into site_pages
  await prisma.sitePage.deleteMany({ where: { projectId } });
  for (const p of pageRecords) {
    await prisma.sitePage.create({
      data: {
        projectId,
        url: p.url,
        title: p.title.slice(0, 300),
        metaDescription: p.metaDescription.slice(0, 500),
        h1: p.h1.slice(0, 300),
        wordCount: p.wordCount,
      },
    });
  }

  return {
    pagesCount: pageRecords.length,
    homepageSummary,
    homepageTitle,
  };
}
