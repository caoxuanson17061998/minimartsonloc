import { NextRequest, NextResponse } from "next/server";
import { productService } from "@/modules/catalog/product.service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") ?? "";

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ items: [] });
    }

    const suggestions = await productService.getSearchSuggestions(query);
    return NextResponse.json({ items: suggestions });
  } catch (error) {
    console.error("Search suggestion error:", error);
    return NextResponse.json({ items: [] }, { status: 200 });
  }
}
