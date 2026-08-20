import { NextRequest, NextResponse } from "next/server";
import { getCurrentActor } from "@/lib/actor";
import { saveLocalUpload } from "@/lib/r2";

export async function POST(req: NextRequest) {
  try {
    const actor = await getCurrentActor();
    if (!actor.isAuthenticated) {
      return NextResponse.json(
        { error: "Bạn cần đăng nhập để tải ảnh lên." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const key = searchParams.get("key") || `products/${Date.now()}.jpg`;

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "Không tìm thấy file ảnh tải lên." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const publicUrl = await saveLocalUpload(key, buffer);

    return NextResponse.json({ success: true, publicUrl });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Tải ảnh thất bại.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
