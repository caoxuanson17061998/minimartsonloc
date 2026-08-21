import { NextRequest, NextResponse } from "next/server";
import { getCurrentActor } from "@/lib/actor";
import { uploadToStorage, validateImageUpload } from "@/lib/r2";
import { basename } from "path";
import { randomUUID } from "crypto";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const actor = await getCurrentActor();
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      return NextResponse.json(
        { error: "Bạn không có quyền tải ảnh lên." },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "Không tìm thấy file ảnh tải lên." },
        { status: 400 }
      );
    }

    const contentType = file.type || "image/jpeg";
    validateImageUpload(contentType, file.size, file.name);

    const { searchParams } = new URL(req.url);
    const rawKey = searchParams.get("key");
    let key = `products/${Date.now()}-${randomUUID()}.jpg`;
    if (rawKey) {
      const cleanBase = basename(rawKey.replace(/^products[\\/]/, "")).replace(/[^a-zA-Z0-9._-]/g, "_");
      if (cleanBase && !cleanBase.startsWith("..")) {
        key = `products/${cleanBase}`;
      }
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const publicUrl = await uploadToStorage(key, buffer, contentType);

    return NextResponse.json({ success: true, publicUrl });
  } catch (error: unknown) {
    console.error("Lỗi tải ảnh /api/uploads/direct:", error);
    const message = error instanceof Error ? error.message : "Tải ảnh thất bại.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
