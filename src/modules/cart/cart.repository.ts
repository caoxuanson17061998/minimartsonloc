import { prisma } from "@/lib/prisma";
import type { PrismaTransactionClient } from "@/lib/transaction";

export class CartRepository {
  private getDb(tx?: PrismaTransactionClient) {
    return tx ?? prisma;
  }

  /**
   * Lấy thông tin chi tiết các biến thể cho giỏ hàng
   */
  async findVariantsForCart(variantIds: string[], tx?: PrismaTransactionClient) {
    if (variantIds.length === 0) return [];
    const db = this.getDb(tx);

    return db.productVariant.findMany({
      where: {
        id: { in: variantIds },
      },
      include: {
        product: {
          include: {
            category: true,
            images: {
              orderBy: { sortOrder: "asc" },
              take: 1,
            },
          },
        },
      },
    });
  }
}

export const cartRepository = new CartRepository();
