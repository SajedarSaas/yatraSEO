import OpenAI from "openai";

export interface CoverImageResult {
  url: string;
  alt: string;
  source: string;
  costUsd: number;
}

export async function generateCoverImage(title: string, keyword: string): Promise<CoverImageResult> {
  const provider = process.env.IMAGE_PROVIDER || "auto";
  const openaiKey = process.env.OPENAI_API_KEY;
  const unsplashKey = process.env.UNSPLASH_ACCESS_KEY;

  if ((provider === "auto" || provider === "dall-e-3") && openaiKey) {
    try {
      const openai = new OpenAI({ apiKey: openaiKey });
      const res = await openai.images.generate({
        model: "dall-e-3",
        prompt: `Clean, modern editorial blog cover illustration for an article titled "${title}" about "${keyword}". Minimalist SaaS aesthetic, high contrast, no text inside the image.`,
        n: 1,
        size: "1792x1024",
      });
      const url = res.data?.[0]?.url;
      if (url) {
        return {
          url,
          alt: `${title} - editorial illustration`,
          source: "openai:dall-e-3",
          costUsd: 0.04,
        };
      }
    } catch (err) {
      console.error("DALL-E 3 cover image failed:", err);
    }
  }

  if ((provider === "auto" || provider === "unsplash") && unsplashKey) {
    try {
      const q = encodeURIComponent(keyword);
      const res = await fetch(`https://api.unsplash.com/search/photos?query=${q}&per_page=1&orientation=landscape`, {
        headers: { Authorization: `Client-ID ${unsplashKey}` },
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        const json = await res.json();
        const photo = json?.results?.[0];
        if (photo?.urls?.regular) {
          return {
            url: photo.urls.regular,
            alt: photo.alt_description || title,
            source: `unsplash:${photo.user?.name || "stock"}`,
            costUsd: 0,
          };
        }
      }
    } catch (err) {
      console.error("Unsplash image lookup failed:", err);
    }
  }

  return {
    url: `https://placehold.co/1200x630/0f172a/f8fafc?text=${encodeURIComponent(title.slice(0, 48))}`,
    alt: `${title} cover image`,
    source: "placeholder",
    costUsd: 0,
  };
}
