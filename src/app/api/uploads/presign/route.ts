import { NextRequest, NextResponse } from "next/server";
import { getCurrentActor } from "@/lib/actor";
import { getPresignedUploadUrl } from "@/lib/r2";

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

    const body = await req.json();
    const { filename, contentType, size } = body;

    if (!filename || !contentType || typeof size !== "number") {
      return NextResponse.json(
        { error: "Thông tin file tải lên không đầy đủ." },
        { status: 400 }
      );
    }

    const presignedData = await getPresignedUploadUrl({
      filename,
      contentType,
      size,
    });

    return NextResponse.json(presignedData);
  } catch (error: unknown) {
    console.error("Lỗi cấp presign URL /api/uploads/presign:", error);
    const message = error instanceof Error ? error.message : "Không thể tạo URL tải ảnh.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
