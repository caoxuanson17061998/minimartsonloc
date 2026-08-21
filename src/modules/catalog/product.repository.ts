import { prisma } from "@/lib/prisma";
import type { PrismaTransactionClient } from "@/lib/transaction";
import type { Prisma, Product, ProductVariant, ProductImage, Category } from "@prisma/client";
import type { ProductListFilter, StorefrontProductFilter } from "./schema";

export type ProductWithRelations = Product & {
  category: Category;
  variants: ProductVariant[];
  images: ProductImage[];
};

export class ProductRepository {
  /**
   * Lấy danh sách sản phẩm với bộ lọc & phân trang
   */
  async findProducts(
    filter: ProductListFilter = {},
    tx?: PrismaTransactionClient
  ): Promise<{
    items: ProductWithRelations[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const db = tx ?? prisma;
    const page = Math.max(1, filter.page ?? 1);
    const pageSize = Math.max(1, filter.pageSize ?? 10);
    const skip = (page - 1) * pageSize;

    const where: Prisma.ProductWhereInput = {};

    if (filter.search) {
      where.nameNormalized = {
        contains: filter.search,
        mode: "insensitive",
      };
    }

    if (filter.categoryId && filter.categoryId !== "ALL") {
      where.categoryId = filter.categoryId;
    }

    if (filter.isVisible !== undefined) {
      where.isVisible = filter.isVisible;
    }

    if (filter.stockStatus && filter.stockStatus !== "ALL") {
      if (filter.stockStatus === "OUT_OF_STOCK") {
        where.totalStock = 0;
      } else if (filter.stockStatus === "LOW_STOCK") {
        where.totalStock = {
          gt: 0,
          lte: 5,
        };
      } else if (filter.stockStatus === "IN_STOCK") {
        where.totalStock = {
          gt: 5,
        };
      }
    }

    const [total, items] = await Promise.all([
      db.product.count({ where }),
      db.product.findMany({
        where,
        include: {
          category: true,
          variants: {
            orderBy: { id: "asc" },
          },
          images: {
            orderBy: { sortOrder: "asc" },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
      }),
    ]);

    const totalPages = Math.ceil(total / pageSize) || 1;

    return {
      items,
      total,
      page,
      pageSize,
      totalPages,
    };
  }

  /**
   * Tìm sản phẩm theo ID
   */
  async findById(id: string, tx?: PrismaTransactionClient): Promise<ProductWithRelations | null> {
    const db = tx ?? prisma;
    return db.product.findUnique({
      where: { id },
      include: {
        category: true,
        variants: {
          orderBy: { id: "asc" },
        },
        images: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });
  }

  /**
   * Tìm sản phẩm theo Slug
   */
  async findBySlug(slug: string, tx?: PrismaTransactionClient): Promise<ProductWithRelations | null> {
    const db = tx ?? prisma;
    return db.product.findUnique({
      where: { slug },
      include: {
        category: true,
        variants: {
          orderBy: { id: "asc" },
        },
        images: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });
  }

  /**
   * Tạo sản phẩm mới kèm biến thể và hình ảnh
   */
  async createProduct(
    data: {
      name: string;
      nameNormalized: string;
      slug: string;
      categoryId: string;
      description?: string | null;
      specs?: string | null;
      isVisible: boolean;
      variantAttributeName?: string | null;
      minPrice: number;
      totalStock: number;
      variants: Array<{
        optionValue?: string | null;
        price: number;
        salePrice?: number | null;
        stockQty: number;
        isDefault: boolean;
      }>;
      images: Array<{
        url: string;
        sortOrder: number;
      }>;
    },
    tx: PrismaTransactionClient
  ): Promise<ProductWithRelations> {
    const product = await tx.product.create({
      data: {
        name: data.name,
        nameNormalized: data.nameNormalized,
        slug: data.slug,
        categoryId: data.categoryId,
        description: data.description || null,
        specs: data.specs || null,
        isVisible: data.isVisible,
        variantAttributeName: data.variantAttributeName || null,
        minPrice: data.minPrice,
        totalStock: data.totalStock,
        variants: {
          create: data.variants.map((v) => ({
            optionValue: v.optionValue || null,
            price: v.price,
            salePrice: v.salePrice || null,
            stockQty: v.stockQty,
            isDefault: v.isDefault,
          })),
        },
        images: {
          create: data.images.map((img) => ({
            url: img.url,
            sortOrder: img.sortOrder,
          })),
        },
      },
      include: {
        category: true,
        variants: true,
        images: true,
      },
    });

    return product;
  }

  /**
   * Cập nhật sản phẩm kèm biến thể và hình ảnh
   */
  async updateProduct(
    id: string,
    data: {
      name: string;
      nameNormalized: string;
      slug: string;
      categoryId: string;
      description?: string | null;
      specs?: string | null;
      isVisible: boolean;
      variantAttributeName?: string | null;
      minPrice: number;
      totalStock: number;
      variants: Array<{
        id?: string;
        optionValue?: string | null;
        price: number;
        salePrice?: number | null;
        stockQty: number;
        isDefault: boolean;
      }>;
      images: Array<{
        url: string;
        sortOrder: number;
      }>;
    },
    tx: PrismaTransactionClient
  ): Promise<ProductWithRelations> {
    // 1. Xóa các biến thể cũ không còn trong danh sách
    await tx.productVariant.deleteMany({
      where: {
        productId: id,
        ...(data.variants.filter((v) => v.id).length > 0
          ? { id: { notIn: data.variants.filter((v) => v.id).map((v) => v.id!) } }
          : {}),
      },
    });

    // 2. Xóa toàn bộ ảnh cũ và tạo lại theo sortOrder mới
    await tx.productImage.deleteMany({
      where: { productId: id },
    });

    // 3. Upsert các biến thể
    for (const v of data.variants) {
      if (v.id) {
        await tx.productVariant.update({
          where: { id: v.id },
          data: {
            optionValue: v.optionValue || null,
            price: v.price,
            salePrice: v.salePrice || null,
            stockQty: v.stockQty,
            isDefault: v.isDefault,
          },
        });
      } else {
        await tx.productVariant.create({
          data: {
            productId: id,
            optionValue: v.optionValue || null,
            price: v.price,
            salePrice: v.salePrice || null,
            stockQty: v.stockQty,
            isDefault: v.isDefault,
          },
        });
      }
    }

    // 4. Tạo lại danh sách ảnh
    if (data.images.length > 0) {
      await tx.productImage.createMany({
        data: data.images.map((img) => ({
          productId: id,
          url: img.url,
          sortOrder: img.sortOrder,
        })),
      });
    }

    // 5. Cập nhật thông tin chính của Product
    const updated = await tx.product.update({
      where: { id },
      data: {
        name: data.name,
        nameNormalized: data.nameNormalized,
        slug: data.slug,
        categoryId: data.categoryId,
        description: data.description || null,
        specs: data.specs || null,
        isVisible: data.isVisible,
        variantAttributeName: data.variantAttributeName || null,
        minPrice: data.minPrice,
        totalStock: data.totalStock,
      },
      include: {
        category: true,
        variants: { orderBy: { id: "asc" } },
        images: { orderBy: { sortOrder: "asc" } },
      },
    });

    return updated;
  }

  /**
   * Toggle ẩn/hiện sản phẩm
   */
  async toggleVisibility(
    id: string,
    isVisible: boolean,
    tx?: PrismaTransactionClient
  ): Promise<Product> {
    const db = tx ?? prisma;
    return db.product.update({
      where: { id },
      data: { isVisible },
    });
  }

  /**
   * Xóa sản phẩm
   */
  async deleteProduct(id: string, tx?: PrismaTransactionClient): Promise<Product> {
    const db = tx ?? prisma;
    return db.product.delete({
      where: { id },
    });
  }

  /**
   * Lấy danh sách sản phẩm cho Storefront (có lọc, tìm kiếm, sắp xếp, hết hàng đẩy xuống cuối)
   */
  async findStorefrontProducts(
    filter: StorefrontProductFilter = {},
    tx?: PrismaTransactionClient
  ): Promise<{
    items: ProductWithRelations[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const db = tx ?? prisma;
    const page = Math.max(1, filter.page ?? 1);
    const pageSize = Math.max(1, filter.pageSize ?? 12);
    const skip = (page - 1) * pageSize;

    const baseWhere: Prisma.ProductWhereInput = {
      isVisible: true,
      category: { isVisible: true },
    };

    if (filter.categorySlug) {
      baseWhere.category = {
        ...((baseWhere.category as Prisma.CategoryWhereInput) || {}),
        slug: filter.categorySlug,
        isVisible: true,
      };
    }

    if (filter.categoryId && filter.categoryId !== "ALL") {
      baseWhere.categoryId = filter.categoryId;
    }

    if (filter.search) {
      baseWhere.nameNormalized = {
        contains: filter.search,
        mode: "insensitive",
      };
    }

    if (filter.minPrice !== undefined) {
      baseWhere.minPrice = {
        ...((baseWhere.minPrice as Prisma.IntFilter) || {}),
        gte: filter.minPrice,
      };
    }

    if (filter.maxPrice !== undefined) {
      baseWhere.minPrice = {
        ...((baseWhere.minPrice as Prisma.IntFilter) || {}),
        lte: filter.maxPrice,
      };
    }

    if (filter.onSaleOnly) {
      baseWhere.variants = {
        some: {
          salePrice: {
            gt: 0,
          },
        },
      };
    }

    let primaryOrderBy: Prisma.ProductOrderByWithRelationInput[] = [{ createdAt: "desc" }];
    if (filter.sort === "price_asc") {
      primaryOrderBy = [{ minPrice: "asc" }, { id: "asc" }];
    } else if (filter.sort === "price_desc") {
      primaryOrderBy = [{ minPrice: "desc" }, { id: "desc" }];
    } else if (filter.sort === "popular") {
      primaryOrderBy = [{ totalStock: "desc" }, { createdAt: "desc" }];
    } else if (filter.sort === "newest") {
      primaryOrderBy = [{ createdAt: "desc" }];
    }

    const include = {
      category: true,
      variants: {
        orderBy: { id: "asc" as const },
      },
      images: {
        orderBy: { sortOrder: "asc" as const },
      },
    };

    if (filter.inStockOnly) {
      const whereInStock: Prisma.ProductWhereInput = {
        ...baseWhere,
        totalStock: { gt: 0 },
      };

      const [total, items] = await Promise.all([
        db.product.count({ where: whereInStock }),
        db.product.findMany({
          where: whereInStock,
          include,
          orderBy: primaryOrderBy,
          skip,
          take: pageSize,
        }),
      ]);

      const totalPages = Math.ceil(total / pageSize) || 1;
      return { items, total, page, pageSize, totalPages };
    }

    const whereInStock: Prisma.ProductWhereInput = {
      ...baseWhere,
      totalStock: { gt: 0 },
    };
    const whereOutOfStock: Prisma.ProductWhereInput = {
      ...baseWhere,
      totalStock: { lte: 0 },
    };

    const [inStockCount, outOfStockCount] = await Promise.all([
      db.product.count({ where: whereInStock }),
      db.product.count({ where: whereOutOfStock }),
    ]);

    const total = inStockCount + outOfStockCount;
    const totalPages = Math.ceil(total / pageSize) || 1;

    let items: ProductWithRelations[] = [];

    if (skip < inStockCount) {
      const inStockTake = Math.min(pageSize, inStockCount - skip);
      const inStockItems = await db.product.findMany({
        where: whereInStock,
        include,
        orderBy: primaryOrderBy,
        skip,
        take: inStockTake,
      });

      items = [...inStockItems];

      if (items.length < pageSize && outOfStockCount > 0) {
        const outOfStockTake = pageSize - items.length;
        const outOfStockItems = await db.product.findMany({
          where: whereOutOfStock,
          include,
          orderBy: primaryOrderBy,
          skip: 0,
          take: outOfStockTake,
        });
        items = [...items, ...outOfStockItems];
      }
    } else {
      const outOfStockSkip = skip - inStockCount;
      items = await db.product.findMany({
        where: whereOutOfStock,
        include,
        orderBy: primaryOrderBy,
        skip: outOfStockSkip,
        take: pageSize,
      });
    }

    return {
      items,
      total,
      page,
      pageSize,
      totalPages,
    };
  }

  /**
   * Tìm sản phẩm theo Slug cho Storefront (chỉ hiện khi isVisible = true)
   */
  async findStorefrontProductBySlug(slug: string, tx?: PrismaTransactionClient): Promise<ProductWithRelations | null> {
    const db = tx ?? prisma;
    return db.product.findFirst({
      where: {
        slug,
        isVisible: true,
        category: { isVisible: true },
      },
      include: {
        category: true,
        variants: {
          orderBy: { id: "asc" },
        },
        images: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });
  }

  /**
   * Gợi ý tìm kiếm nhanh (tối đa 8 kết quả)
   */
  async findSearchSuggestions(keyword: string, limit: number = 8, tx?: PrismaTransactionClient): Promise<ProductWithRelations[]> {
    const db = tx ?? prisma;
    const searchNormalized = keyword.trim().toLowerCase();
    if (!searchNormalized) return [];

    return db.product.findMany({
      where: {
        isVisible: true,
        category: { isVisible: true },
        nameNormalized: { contains: searchNormalized, mode: "insensitive" },
      },
      include: {
        category: true,
        variants: { orderBy: { id: "asc" } },
        images: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: [{ totalStock: "desc" }, { createdAt: "desc" }],
      take: limit,
    });
  }

  /**
   * Sản phẩm liên quan cùng danh mục
   */
  async findRelatedProducts(productId: string, categoryId: string, limit: number = 4, tx?: PrismaTransactionClient): Promise<ProductWithRelations[]> {
    const db = tx ?? prisma;
    return db.product.findMany({
      where: {
        id: { not: productId },
        categoryId,
        isVisible: true,
        category: { isVisible: true },
      },
      include: {
        category: true,
        variants: { orderBy: { id: "asc" } },
        images: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: [{ totalStock: "desc" }, { createdAt: "desc" }],
      take: limit,
    });
  }

  /**
   * Sản phẩm nổi bật (Homepage)
   */
  async findFeaturedProducts(limit: number = 8, tx?: PrismaTransactionClient): Promise<ProductWithRelations[]> {
    const db = tx ?? prisma;
    return db.product.findMany({
      where: {
        isVisible: true,
        category: { isVisible: true },
      },
      include: {
        category: true,
        variants: { orderBy: { id: "asc" } },
        images: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: [{ totalStock: "desc" }, { minPrice: "asc" }],
      take: limit,
    });
  }

  /**
   * Sản phẩm bán chạy (Homepage / 30 ngày)
   */
  async findBestSellers(limit: number = 8, tx?: PrismaTransactionClient): Promise<ProductWithRelations[]> {
    const db = tx ?? prisma;
    return db.product.findMany({
      where: {
        isVisible: true,
        category: { isVisible: true },
      },
      include: {
        category: true,
        variants: { orderBy: { id: "asc" } },
        images: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: [{ totalStock: "desc" }, { createdAt: "desc" }],
      take: limit,
    });
  }

  /**
   * Sản phẩm mới về (Homepage)
   */
  async findNewArrivals(limit: number = 8, tx?: PrismaTransactionClient): Promise<ProductWithRelations[]> {
    const db = tx ?? prisma;
    return db.product.findMany({
      where: {
        isVisible: true,
        category: { isVisible: true },
      },
      include: {
        category: true,
        variants: { orderBy: { id: "asc" } },
        images: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: [{ createdAt: "desc" }],
      take: limit,
    });
  }
}

export const productRepository = new ProductRepository();
