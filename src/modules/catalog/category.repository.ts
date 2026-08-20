import { prisma } from "@/lib/prisma";
import type { PrismaTransactionClient } from "@/lib/transaction";
import type { Category } from "@prisma/client";
import type { CategoryInput } from "./schema";

export interface CategoryWithProductCount extends Category {
  _count: {
    products: number;
  };
}

export class CategoryRepository {
  /**
   * Lấy tất cả danh mục kèm số lượng sản phẩm
   */
  async findAllCategories(tx?: PrismaTransactionClient): Promise<CategoryWithProductCount[]> {
    const db = tx ?? prisma;
    return db.category.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
  }

  /**
   * Lấy các danh mục đang hiển thị (cho Storefront)
   */
  async findVisibleCategories(tx?: PrismaTransactionClient): Promise<Category[]> {
    const db = tx ?? prisma;
    return db.category.findMany({
      where: { isVisible: true },
      orderBy: { sortOrder: "asc" },
    });
  }

  /**
   * Tìm danh mục theo ID
   */
  async findById(id: string, tx?: PrismaTransactionClient): Promise<CategoryWithProductCount | null> {
    const db = tx ?? prisma;
    return db.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });
  }

  /**
   * Tìm danh mục theo Slug
   */
  async findBySlug(slug: string, tx?: PrismaTransactionClient): Promise<Category | null> {
    const db = tx ?? prisma;
    return db.category.findUnique({
      where: { slug },
    });
  }

  /**
   * Tìm danh mục theo Tên
   */
  async findByName(name: string, tx?: PrismaTransactionClient): Promise<Category | null> {
    const db = tx ?? prisma;
    return db.category.findUnique({
      where: { name },
    });
  }

  /**
   * Tạo danh mục mới
   */
  async create(
    data: CategoryInput & { slug: string },
    tx?: PrismaTransactionClient
  ): Promise<Category> {
    const db = tx ?? prisma;
    return db.category.create({
      data: {
        name: data.name,
        slug: data.slug,
        imageUrl: data.imageUrl || null,
        sortOrder: data.sortOrder,
        isVisible: data.isVisible,
      },
    });
  }

  /**
   * Cập nhật danh mục
   */
  async update(
    id: string,
    data: Partial<CategoryInput> & { slug?: string },
    tx?: PrismaTransactionClient
  ): Promise<Category> {
    const db = tx ?? prisma;
    return db.category.update({
      where: { id },
      data: {
        name: data.name,
        slug: data.slug,
        imageUrl: data.imageUrl !== undefined ? data.imageUrl || null : undefined,
        sortOrder: data.sortOrder,
        isVisible: data.isVisible,
      },
    });
  }

  /**
   * Toggle ẩn/hiện danh mục
   */
  async toggleVisibility(
    id: string,
    isVisible: boolean,
    tx?: PrismaTransactionClient
  ): Promise<Category> {
    const db = tx ?? prisma;
    return db.category.update({
      where: { id },
      data: { isVisible },
    });
  }

  /**
   * Xóa danh mục
   */
  async delete(id: string, tx?: PrismaTransactionClient): Promise<Category> {
    const db = tx ?? prisma;
    return db.category.delete({
      where: { id },
    });
  }

  /**
   * Đếm số sản phẩm thuộc danh mục
   */
  async countProducts(id: string, tx?: PrismaTransactionClient): Promise<number> {
    const db = tx ?? prisma;
    return db.product.count({
      where: { categoryId: id },
    });
  }
}

export const categoryRepository = new CategoryRepository();
