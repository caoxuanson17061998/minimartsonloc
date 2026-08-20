import { describe, it, expect, vi, beforeEach } from "vitest";
import { getCurrentActor } from "@/lib/actor";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

vi.mock("@/lib/auth", () => ({
  auth: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
  },
}));

describe("getCurrentActor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return unauthenticated if no active session", async () => {
    (auth as any).mockResolvedValue(null);

    const actor = await getCurrentActor();
    expect(actor.isAuthenticated).toBe(false);
    expect(actor.userId).toBeNull();
    expect(actor.isLocked).toBe(false);
  });

  it("should return active actor when database confirms user is ACTIVE", async () => {
    (auth as any).mockResolvedValue({
      user: { id: "user-1", email: "admin@sonloc.vn", role: "OWNER", status: "ACTIVE" },
    });

    (prisma.user.findUnique as any).mockResolvedValue({
      id: "user-1",
      email: "admin@sonloc.vn",
      name: "Chủ cửa hàng",
      role: "OWNER",
      status: "ACTIVE",
    });

    const actor = await getCurrentActor();
    expect(actor.isAuthenticated).toBe(true);
    expect(actor.isLocked).toBe(false);
    expect(actor.role).toBe("OWNER");
    expect(actor.email).toBe("admin@sonloc.vn");
  });

  it("should return isLocked=true when database marks user as LOCKED", async () => {
    (auth as any).mockResolvedValue({
      user: { id: "user-2", email: "nhanvien@sonloc.vn", role: "STAFF", status: "ACTIVE" },
    });

    (prisma.user.findUnique as any).mockResolvedValue({
      id: "user-2",
      email: "nhanvien@sonloc.vn",
      name: "Nhân viên",
      role: "STAFF",
      status: "LOCKED",
    });

    const actor = await getCurrentActor();
    expect(actor.isAuthenticated).toBe(true);
    expect(actor.isLocked).toBe(true);
    expect(actor.status).toBe("LOCKED");
  });

  it("should return unauthenticated if user was deleted from database", async () => {
    (auth as any).mockResolvedValue({
      user: { id: "user-deleted", email: "old@sonloc.vn", role: "STAFF", status: "ACTIVE" },
    });

    (prisma.user.findUnique as any).mockResolvedValue(null);

    const actor = await getCurrentActor();
    expect(actor.isAuthenticated).toBe(false);
    expect(actor.userId).toBeNull();
  });

  it("should fall back to JWT session if database is temporarily down", async () => {
    (auth as any).mockResolvedValue({
      user: { id: "user-1", email: "admin@sonloc.vn", name: "Chủ shop", role: "OWNER", status: "ACTIVE" },
    });

    (prisma.user.findUnique as any).mockRejectedValue(new Error("Connection refused"));

    const actor = await getCurrentActor();
    expect(actor.isAuthenticated).toBe(true);
    expect(actor.isLocked).toBe(false);
    expect(actor.role).toBe("OWNER");
    expect(actor.email).toBe("admin@sonloc.vn");
  });
});
