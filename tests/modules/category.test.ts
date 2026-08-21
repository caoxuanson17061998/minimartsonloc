import { describe, it, expect, vi, beforeEach } from "vitest";
import { CategoryService, slugify } from "@/modules/catalog/category.service";
import { CategoryRepository } from "@/modules/catalog/category.repository";
import { ForbiddenError, ValidationError, BusinessRuleError, NotFoundError } from "@/shared/errors";
import type { CurrentActor } from "@/lib/actor";

describe("CategoryService", () => {
  let repo: CategoryRepository;
  let service: CategoryService;

  const staffActor: CurrentActor = {
    userId: "staff-1",
    email: "staff@sonloc.vn",
    name: "Staff 1",
    role: "STAFF",
    status: "ACTIVE",
    isAuthenticated: true,
    isLocked: false,
  };

  const unauthActor: CurrentActor = {
    userId: null,
    email: null,
    name: null,
    role: null,
    status: null,
    isAuthenticated: false,
    isLocked: false,
  };

  const mockCategories = [
    {
      id: "cat-1",
      name: "Nồi, chảo",
      slug: "noi-chao",
      imageUrl: null,
      sortOrder: 1,
      isVisible: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      _count: { products: 5 },
    },
    {
      id: "cat-2",
      name: "Đồ điện gia dụng",
      slug: "do-dien-gia-dung",
      imageUrl: null,
      sortOrder: 2,
      isVisible: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      _count: { products: 0 },
    },
  ];

  beforeEach(() => {
    repo = {
      findAllCategories: vi.fn().mockResolvedValue(mockCategories),
      findVisibleCategories: vi.fn().mockResolvedValue(mockCategories.filter((c) => c.isVisible)),
      findById: vi.fn().mockImplementation(async (id) => mockCategories.find((c) => c.id === id) || null),
      findBySlug: vi.fn().mockResolvedValue(null),
      findByName: vi.fn().mockResolvedValue(null),
      create: vi.fn().mockImplementation(async (data) => ({
        id: "new-cat-id",
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })),
      update: vi.fn().mockImplementation(async (id, data) => ({
        ...mockCategories[0],
        id,
        ...data,
      })),
      toggleVisibility: vi.fn().mockImplementation(async (id, isVisible) => ({
        ...mockCategories[0],
        id,
        isVisible,
      })),
      delete: vi.fn().mockResolvedValue(mockCategories[1]),
      countProducts: vi.fn().mockImplementation(async (id) => {
        const cat = mockCategories.find((c) => c.id === id);
        return cat?._count.products ?? 0;
      }),
    } as unknown as CategoryRepository;

    service = new CategoryService(repo);
  });

  describe("slugify", () => {
    it("should remove vietnamese tones and format slug correctly", () => {
      expect(slugify("Nồi, chảo")).toBe("noi-chao");
      expect(slugify("Đồ điện gia dụng")).toBe("do-dien-gia-dung");
      expect(slugify("Bát, đũa, thìa, dĩa")).toBe("bat-dua-thia-dia");
    });
  });

  describe("getAllCategories", () => {
    it("should return categories for STAFF or OWNER", async () => {
      const result = await service.getAllCategories(staffActor);
      expect(result).toHaveLength(2);
      expect(repo.findAllCategories).toHaveBeenCalled();
    });

    it("should throw ForbiddenError for unauthenticated caller", async () => {
      await expect(service.getAllCategories(unauthActor)).rejects.toThrow(ForbiddenError);
    });
  });

  describe("createCategory", () => {
    it("should automatically generate slug from vietnamese name", async () => {
      const result = await service.createCategory(staffActor, {
        name: "Dụng cụ nhà bếp",
        sortOrder: 3,
        isVisible: true,
      });

      expect(result.slug).toBe("dung-cu-nha-bep");
      expect(repo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Dụng cụ nhà bếp",
          slug: "dung-cu-nha-bep",
        })
      );
    });

    it("should throw BusinessRuleError if category name already exists", async () => {
      (repo.findByName as any).mockResolvedValue(mockCategories[0]);

      await expect(
        service.createCategory(staffActor, {
          name: "Nồi, chảo",
          sortOrder: 1,
          isVisible: true,
        })
      ).rejects.toThrow(BusinessRuleError);
    });
  });

  describe("deleteCategory constraint", () => {
    it("should prevent deleting a category with existing products", async () => {
      // cat-1 has 5 products
      await expect(service.deleteCategory(staffActor, "cat-1")).rejects.toThrow(BusinessRuleError);
      expect(repo.delete).not.toHaveBeenCalled();
    });

    it("should allow deleting an empty category", async () => {
      // cat-2 has 0 products
      const result = await service.deleteCategory(staffActor, "cat-2");
      expect(result.id).toBe("cat-2");
      expect(repo.delete).toHaveBeenCalledWith("cat-2");
    });
  });

  describe("updateCategory slug collision", () => {
    it("should increment slug suffix if new name generates a colliding slug", async () => {
      (repo.findById as any).mockResolvedValue({
        id: "cat-2",
        name: "Đồ điện gia dụng",
        slug: "do-dien-gia-dung",
        isVisible: true,
      });

      // findBySlug returns another category for 'noi-chao', but null for 'noi-chao-1'
      (repo.findBySlug as any).mockImplementation(async (slug: string) => {
        if (slug === "noi-chao") {
          return { id: "cat-1", name: "Nồi, chảo", slug: "noi-chao" };
        }
        return null;
      });

      const result = await service.updateCategory(staffActor, "cat-2", {
        name: "Nồi, chảo mới",
        sortOrder: 2,
        isVisible: true,
      });

      expect(repo.update).toHaveBeenCalledWith(
        "cat-2",
        expect.objectContaining({
          slug: "noi-chao-moi",
        })
      );
    });
  });
});

