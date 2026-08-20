import { describe, it, expect, vi } from "vitest";
import { runInTransaction } from "@/lib/transaction";
import { prisma } from "@/lib/prisma";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    $transaction: vi.fn(async (callback) => {
      const mockTx = { mock: "tx" };
      return callback(mockTx);
    }),
  },
}));

describe("runInTransaction", () => {
  it("should execute callback within prisma transaction", async () => {
    const result = await runInTransaction(async (tx) => {
      return (tx as any).mock === "tx" ? "success" : "failed";
    });

    expect(result).toBe("success");
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
  });

  it("should pass timeout and maxWait options", async () => {
    await runInTransaction(
      async () => "ok",
      { timeout: 5000, maxWait: 2000 }
    );

    expect(prisma.$transaction).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({
        timeout: 5000,
        maxWait: 2000,
      })
    );
  });
});
