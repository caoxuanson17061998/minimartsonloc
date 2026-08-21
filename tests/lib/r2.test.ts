import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { validateImageUpload, getPresignedUploadUrl, uploadToStorage, saveLocalUpload } from "@/lib/r2";
import { stat, unlink } from "fs/promises";
import { resolve } from "path";

describe("R2 and Storage Upload Tests", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("should validate allowed image MIME types and file sizes", () => {
    expect(() => validateImageUpload("image/jpeg", 1024 * 1024)).not.toThrow();
    expect(() => validateImageUpload("image/png", 2 * 1024 * 1024)).not.toThrow();
    expect(() => validateImageUpload("image/webp", 500 * 1024)).not.toThrow();
    expect(() => validateImageUpload("image/jpg", 500 * 1024)).not.toThrow();
    expect(() => validateImageUpload("image/jpeg; charset=utf-8", 500 * 1024)).not.toThrow();
    expect(() => validateImageUpload("application/octet-stream", 500 * 1024, "photo.jpg")).not.toThrow();

    expect(() => validateImageUpload("application/pdf", 1024)).toThrow("Định dạng ảnh không hợp lệ");
    expect(() => validateImageUpload("image/jpeg", 15 * 1024 * 1024)).toThrow("Dung lượng ảnh vượt quá giới hạn");
  });

  it("should return presigned URL when R2 is not configured (local fallback)", async () => {
    delete process.env.R2_ACCOUNT_ID;
    delete process.env.R2_ACCESS_KEY_ID;
    delete process.env.R2_SECRET_ACCESS_KEY;
    delete process.env.R2_BUCKET_NAME;

    const res = await getPresignedUploadUrl({
      filename: "test.jpg",
      contentType: "image/jpeg",
      size: 1024,
    });

    expect(res.uploadUrl).toContain("/api/uploads/direct?key=products%2F");
    expect(res.publicUrl).toContain("/uploads/products/");
    expect(res.method).toBe("POST");
  });

  it("should save upload locally to public/uploads/products", async () => {
    const dummyBuffer = Buffer.from("test-image-content");
    const testKey = `products/test-image-${Date.now()}.jpg`;

    const publicUrl = await saveLocalUpload(testKey, dummyBuffer);
    expect(publicUrl).toContain("/uploads/products/test-image-");

    const filename = publicUrl.replace("/uploads/products/", "");
    const localPath = resolve(process.cwd(), "public", "uploads", "products", filename);

    const fileStat = await stat(localPath);
    expect(fileStat.size).toBe(dummyBuffer.length);

    // Cleanup
    await unlink(localPath).catch(() => {});
  });

  it("should gracefully fallback to local storage if R2 fails", async () => {
    // Set invalid R2 credentials to trigger R2 failure
    process.env.R2_ACCOUNT_ID = "invalid-account-id";
    process.env.R2_ACCESS_KEY_ID = "invalid-key";
    process.env.R2_SECRET_ACCESS_KEY = "invalid-secret";
    process.env.R2_BUCKET_NAME = "invalid-bucket";

    const dummyBuffer = Buffer.from("fallback-test-image");
    const testKey = `products/fallback-${Date.now()}.jpg`;

    const publicUrl = await uploadToStorage(testKey, dummyBuffer, "image/jpeg");
    expect(publicUrl).toContain("/uploads/products/fallback-");

    const filename = publicUrl.replace("/uploads/products/", "");
    const localPath = resolve(process.cwd(), "public", "uploads", "products", filename);

    const fileStat = await stat(localPath);
    expect(fileStat.size).toBe(dummyBuffer.length);

    // Cleanup
    await unlink(localPath).catch(() => {});
  });
});
