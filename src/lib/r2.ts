import { writeFile, mkdir } from "fs/promises";
import { basename, resolve } from "path";
import { randomUUID } from "crypto";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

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

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/pjpeg",
  "image/jfif",
  "image/png",
  "image/x-png",
  "image/webp",
  "image/gif",
  "image/avif",
];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export function validateImageUpload(contentType: string, size: number, filename?: string) {
  const cleanMime = (contentType || "").toLowerCase().split(";")[0].trim();
  const ext = filename ? filename.split(".").pop()?.toLowerCase() : undefined;
  const isAllowedExt = ext && ["jpg", "jpeg", "png", "webp", "gif", "avif"].includes(ext);

  if (!ALLOWED_MIME_TYPES.includes(cleanMime) && !isAllowedExt) {
    throw new Error("Định dạng ảnh không hợp lệ. Chỉ chấp nhận JPG, PNG, WEBP, GIF, AVIF.");
  }
  if (size > MAX_FILE_SIZE) {
    throw new Error("Dung lượng ảnh vượt quá giới hạn 10MB.");
  }
}

/**
 * Khởi tạo Cloudflare R2 Client (tương thích AWS S3 SDK)
 */
export function getR2Client(): S3Client | null {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (accountId && accessKeyId && secretAccessKey) {
    return new S3Client({
      region: "auto",
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }
  return null;
}

/**
 * Tạo URL upload cho Cloudflare R2 hoặc Local storage fallback
 */
export async function getPresignedUploadUrl(
  req: PresignUploadRequest
): Promise<PresignUploadResponse> {
  validateImageUpload(req.contentType, req.size, req.filename);

  const rawExt = (req.filename.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const allowedExts = ["jpg", "jpeg", "png", "webp", "gif", "avif"];
  const ext = allowedExts.includes(rawExt) ? rawExt : "jpg";
  const uniqueKey = `products/${Date.now()}-${randomUUID()}.${ext}`;

  const r2Bucket = process.env.R2_BUCKET_NAME;
  const r2PublicDomain = process.env.R2_PUBLIC_DOMAIN;
  const isR2Configured = Boolean(
    r2Bucket &&
    process.env.R2_ACCOUNT_ID &&
    process.env.R2_ACCESS_KEY_ID &&
    process.env.R2_SECRET_ACCESS_KEY
  );

  if (isR2Configured) {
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
 * Lưu file lên Cloudflare R2 nếu có cấu hình, hoặc fallback thư mục public/uploads
 */
export async function uploadToStorage(
  key: string,
  buffer: Buffer,
  contentType = "image/jpeg"
): Promise<string> {
  const s3 = getR2Client();
  const bucket = process.env.R2_BUCKET_NAME;

  // Sanitize key before writing
  const safeFilename = basename(key.replace(/^products[\\/]/, "")).replace(/[^a-zA-Z0-9._-]/g, "_");
  const safeKey = `products/${safeFilename}`;

  if (s3 && bucket) {
    try {
      await s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: safeKey,
          Body: buffer,
          ContentType: contentType,
        })
      );

      const r2PublicDomain = process.env.R2_PUBLIC_DOMAIN;
      return r2PublicDomain
        ? `${r2PublicDomain.replace(/\/$/, "")}/${safeKey}`
        : `https://${bucket}.r2.dev/${safeKey}`;
    } catch (r2Error) {
      console.warn("Cloudflare R2 upload failed, falling back to local upload storage:", r2Error);
    }
  }

  return saveLocalUpload(safeKey, buffer);
}

/**
 * Lưu file trực tiếp vào thư mục public/uploads khi chạy local dev
 */
export async function saveLocalUpload(key: string, buffer: Buffer): Promise<string> {
  const uploadDir = resolve(process.cwd(), "public", "uploads", "products");
  await mkdir(uploadDir, { recursive: true });

  const rawFilename = basename(key.replace(/^products[\\/]/, ""));
  const filename = rawFilename.replace(/[^a-zA-Z0-9._-]/g, "_");
  if (!filename || filename === "." || filename.startsWith("..")) {
    throw new Error("Tên file không hợp lệ.");
  }

  const filePath = resolve(uploadDir, filename);
  if (!filePath.startsWith(uploadDir)) {
    throw new Error("Đường dẫn file không an toàn.");
  }

  await writeFile(filePath, buffer);

  return `/uploads/products/${filename}`;
}
