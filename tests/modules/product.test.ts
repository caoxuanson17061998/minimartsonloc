import { describe, it, expect, vi, beforeEach } from "vitest";
import { ProductService } from "@/modules/catalog/product.service";
import { ProductRepository } from "@/modules/catalog/product.repository";
import { CategoryRepository } from "@/modules/catalog/category.repository";
import { ValidationError, BusinessRuleError, ForbiddenError } from "@/shared/errors";
import type { CurrentActor } from "@/lib/actor";

// Mock runInTransaction
vi.mock("@/lib/transaction", () => ({
  runInTransaction: vi.fn().mockImplementation(async (fn) => {
    return fn({} as any);
  }),
}));

describe("ProductService", () => {
  let repo: ProductRepository;
  let catRepo: CategoryRepository;
  let service: ProductService;

  const staffActor: CurrentActor = {
    userId: "staff-1",
    email: "staff@sonloc.vn",
    name: "Staff 1",
    role: "STAFF",
    status: "ACTIVE",
    isAuthenticated: true,
    isLocked: false,
  };

  const mockCategory = {
    id: "cat-1",
    name: "Đồ điện gia dụng",
    slug: "do-dien-gia-dung",
    imageUrl: null,
    sortOrder: 1,
    isVisible: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    _count: { products: 1 },
  };

  beforeEach(() => {
    repo = {
      findProducts: vi.fn().mockResolvedValue({
        items: [],
        total: 0,
        page: 1,
        pageSize: 10,
        totalPages: 1,
      }),
      findById: vi.fn().mockResolvedValue(null),
      findBySlug: vi.fn().mockResolvedValue(null),
      createProduct: vi.fn().mockImplementation(async (data) => ({
        id: "new-prod-id",
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
        category: mockCategory,
        variants: data.variants.map((v: any, idx: number) => ({
          id: `var-${idx}`,
          productId: "new-prod-id",
          ...v,
        })),
        images: data.images.map((img: any, idx: number) => ({
          id: `img-${idx}`,
          productId: "new-prod-id",
          ...img,
        })),
      })),
      updateProduct: vi.fn().mockImplementation(async (id, data) => ({
        id,
        ...data,
        category: mockCategory,
        variants: data.variants.map((v: any, idx: number) => ({
          id: v.id || `var-${idx}`,
          productId: id,
          ...v,
        })),
        images: data.images.map((img: any, idx: number) => ({
          id: `img-${idx}`,
          productId: id,
          ...img,
        })),
      })),
      toggleVisibility: vi.fn().mockResolvedValue({ id: "prod-1", isVisible: false }),
      deleteProduct: vi.fn().mockResolvedValue({ id: "prod-1" }),
    } as unknown as ProductRepository;

    catRepo = {
      findById: vi.fn().mockImplementation(async (id) => (id === "cat-1" ? mockCategory : null)),
    } as unknown as CategoryRepository;

    service = new ProductService(repo, catRepo);
  });

  describe("createProduct without variants (default single variant)", () => {
    it("should automatically create 1 default variant with optionValue=null and correct minPrice & totalStock", async () => {
      const result = await service.createProduct(staffActor, {
        name: "Ấm siêu tốc Lock&Lock 1.7L",
        categoryId: "cat-1",
        isVisible: true,
        price: 350000,
        salePrice: 299000,
        stockQty: 20,
        hasVariants: false,
        images: [{ url: "https://example.com/am.jpg", sortOrder: 0 }],
      });

      expect(repo.createProduct).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Ấm siêu tốc Lock&Lock 1.7L",
          nameNormalized: "am sieu toc lock&lock 1.7l",
          slug: "am-sieu-toc-locklock-17l",
          minPrice: 299000, // salePrice
          totalStock: 20,
          variants: [
            expect.objectContaining({
              optionValue: null,
              price: 350000,
              salePrice: 299000,
              stockQty: 20,
              isDefault: true,
            }),
          ],
        }),
        expect.anything()
      );
    });
  });

  describe("createProduct with multiple variants", () => {
    it("should compute minPrice as minimum variant price and totalStock as sum of stocks", async () => {
      const result = await service.createProduct(staffActor, {
        name: "Nồi chiên không dầu Lock&Lock",
        categoryId: "cat-1",
        isVisible: true,
        hasVariants: true,
        variantAttributeName: "Dung tích",
        variants: [
          { optionValue: "5.2L", price: 1650000, salePrice: 1450000, stockQty: 12, isDefault: false },
          { optionValue: "6.5L", price: 1950000, salePrice: null, stockQty: 8, isDefault: false },
        ],
        images: [{ url: "https://example.com/noi.jpg", sortOrder: 0 }],
      });

      expect(repo.createProduct).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Nồi chiên không dầu Lock&Lock",
          nameNormalized: "noi chien khong dau lock&lock",
          variantAttributeName: "Dung tích",
          minPrice: 1450000, // min of 1450000 and 1950000
          totalStock: 20, // 12 + 8
          variants: expect.arrayContaining([
            expect.objectContaining({ optionValue: "5.2L", price: 1650000, salePrice: 1450000, stockQty: 12 }),
            expect.objectContaining({ optionValue: "6.5L", price: 1950000, stockQty: 8 }),
          ]),
        }),
        expect.anything()
      );
    });
  });

  describe("Validation errors", () => {
    it("should throw ValidationError if salePrice is greater than price", async () => {
      await expect(
        service.createProduct(staffActor, {
          name: "Sản phẩm lỗi giá",
          categoryId: "cat-1",
          isVisible: true,
          price: 100000,
          salePrice: 150000, // Error: salePrice > price
          stockQty: 10,
          hasVariants: false,
          images: [],
        })
      ).rejects.toThrow(ValidationError);
    });

    it("should throw BusinessRuleError if category does not exist", async () => {
      await expect(
        service.createProduct(staffActor, {
          name: "Sản phẩm test",
          categoryId: "cat-not-found",
          isVisible: true,
          price: 100000,
          stockQty: 10,
          hasVariants: false,
          images: [],
        })
      ).rejects.toThrow(BusinessRuleError);
    });
  });

  describe("getProducts search unaccented query", () => {
    it("should normalize search query before querying repository", async () => {
      await service.getProducts(staffActor, { search: "Nồi Chiên" });
      expect(repo.findProducts).toHaveBeenCalledWith(
        expect.objectContaining({
          search: "noi chien",
        })
      );
    });
  });
});
