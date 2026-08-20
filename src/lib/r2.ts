import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";

export interface PresignUploadRequest {
  filename: string;
  contentType: string;
  size: number;
}

export interface PresignUploadResponse {
  uploadUrl: string;
  publicUrl: string;
  fields?: Record<string, string>;
  method: "PUT" | "POST";
}

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export function validateImageUpload(contentType: string, size: number) {
  if (!ALLOWED_MIME_TYPES.includes(contentType)) {
    throw new Error("Định dạng ảnh không hợp lệ. Chỉ chấp nhận JPG, PNG, WEBP.");
  }
  if (size > MAX_FILE_SIZE) {
    throw new Error("Dung lượng ảnh vượt quá giới hạn 5MB.");
  }
}

/**
 * Tạo URL upload cho Cloudflare R2 hoặc Local storage fallback
 */
export async function getPresignedUploadUrl(
  req: PresignUploadRequest
): Promise<PresignUploadResponse> {
  validateImageUpload(req.contentType, req.size);

  const ext = req.filename.split(".").pop() || "jpg";
  const uniqueKey = `products/${Date.now()}-${randomUUID()}.${ext}`;

  // If R2 credentials are configured in environment
  const r2Bucket = process.env.R2_BUCKET_NAME;
  const r2PublicDomain = process.env.R2_PUBLIC_DOMAIN;

  if (r2Bucket && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY) {
    // In production with R2, signed PUT URL would be generated using AWS S3 SDK
    const publicUrl = r2PublicDomain
      ? `${r2PublicDomain.replace(/\/$/, "")}/${uniqueKey}`
      : `https://${r2Bucket}.r2.dev/${uniqueKey}`;

    return {
      uploadUrl: `/api/uploads/direct?key=${encodeURIComponent(uniqueKey)}`,
      publicUrl,
      method: "POST",
    };
  }

  // Local static storage fallback for development
  return {
    uploadUrl: `/api/uploads/direct?key=${encodeURIComponent(uniqueKey)}`,
    publicUrl: `/uploads/${uniqueKey}`,
    method: "POST",
  };
}

/**
 * Lưu file trực tiếp vào thư mục public/uploads khi chạy local dev
 */
export async function saveLocalUpload(key: string, buffer: Buffer): Promise<string> {
  const uploadDir = join(process.cwd(), "public", "uploads", "products");
  await mkdir(uploadDir, { recursive: true });

  const filename = key.replace(/^products\//, "");
  const filePath = join(uploadDir, filename);
  await writeFile(filePath, buffer);

  return `/uploads/products/${filename}`;
}
