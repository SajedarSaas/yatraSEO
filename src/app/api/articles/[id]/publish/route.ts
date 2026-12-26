import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { publishArticleToIntegrations } from "@/lib/publishing";

export async function POST(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const result = await publishArticleToIntegrations(id, user.id);
    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Publish failed";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 400 });
  }
}
