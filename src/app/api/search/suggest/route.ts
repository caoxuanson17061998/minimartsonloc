import { NextRequest, NextResponse } from "next/server";
import { productService } from "@/modules/catalog/product.service";
import { checkRateLimit } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

export async function GET(request: NextRequest) {
  try {
    const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rateLimitRes = checkRateLimit(`suggest_${clientIp}`, {
      limit: 60,
      windowMs: 60_000,
    });

    if (!rateLimitRes.success) {
      return NextResponse.json(
        { items: [], error: "Too many requests" },
        { status: 429 }
      );
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") ?? "";

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ items: [] });
    }

    const suggestions = await productService.getSearchSuggestions(query);
    return NextResponse.json({ items: suggestions });
  } catch (error) {
    logger.error("Search suggestion error", error);
    return NextResponse.json({ items: [] }, { status: 200 });
  }
}

