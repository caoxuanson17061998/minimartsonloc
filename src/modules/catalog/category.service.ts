import { categoryRepository, CategoryRepository } from "./category.repository";
import { categorySchema, type CategoryInput } from "./schema";
import { toSlug } from "@/shared/vietnamese";
import {
  ForbiddenError,
  ValidationError,
  BusinessRuleError,
  NotFoundError,
} from "@/shared/errors";
import type { CurrentActor } from "@/lib/actor";

export const slugify = toSlug;

export class CategoryService {
  constructor(private readonly repo: CategoryRepository = categoryRepository) {}

  /**
   * Lấy danh sách toàn bộ danh mục (Admin)
   */
  async getAllCategories(actor: CurrentActor) {
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      throw new ForbiddenError("Bạn không có quyền xem danh mục.");
    }
    return this.repo.findAllCategories();
  }

  /**
   * Lấy danh mục đang hiển thị (Storefront)
   */
  async getVisibleCategories() {
    return this.repo.findVisibleCategories();
  }

  /**
   * Lấy chi tiết danh mục theo ID
   */
  async getCategoryById(id: string) {
    const category = await this.repo.findById(id);
    if (!category) {
      throw new NotFoundError("Không tìm thấy danh mục yêu cầu.");
    }
    return category;
  }

  /**
   * Lấy chi tiết danh mục theo Slug (Storefront)
   */
  async getCategoryBySlug(slug: string) {
    const category = await this.repo.findBySlug(slug);
    if (!category) {
      throw new NotFoundError("Không tìm thấy danh mục yêu cầu.");
    }
    return category;
  }

  /**
   * Tạo danh mục mới (Admin)
   */
  async createCategory(actor: CurrentActor, input: CategoryInput) {
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      throw new ForbiddenError("Bạn không có quyền tạo danh mục mới.");
    }

    const validated = categorySchema.safeParse(input);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || "Dữ liệu danh mục không hợp lệ.";
      throw new ValidationError(firstError);
    }

    const existingName = await this.repo.findByName(validated.data.name);
    if (existingName) {
      throw new BusinessRuleError("Đã tồn tại danh mục có tên này.", "CATEGORY_NAME_EXISTS");
    }

    const baseSlug = validated.data.slug ? toSlug(validated.data.slug) : toSlug(validated.data.name);
    let uniqueSlug = baseSlug;
    let counter = 1;
    while (await this.repo.findBySlug(uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    return this.repo.create({
      ...validated.data,
      slug: uniqueSlug,
    });
  }

  /**
   * Cập nhật danh mục
   */
  async updateCategory(actor: CurrentActor, id: string, input: CategoryInput) {
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      throw new ForbiddenError("Bạn không có quyền chỉnh sửa danh mục.");
    }

    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy danh mục cần cập nhật.");
    }

    const validated = categorySchema.safeParse(input);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || "Dữ liệu danh mục không hợp lệ.";
      throw new ValidationError(firstError);
    }

    if (validated.data.name !== existing.name) {
      const existingName = await this.repo.findByName(validated.data.name);
      if (existingName && existingName.id !== id) {
        throw new BusinessRuleError("Đã tồn tại danh mục khác có tên này.", "CATEGORY_NAME_EXISTS");
      }
    }

    let slug = existing.slug;
    const targetRawSlug = validated.data.slug || (validated.data.name !== existing.name ? validated.data.name : "");
    if (targetRawSlug) {
      const baseSlug = toSlug(targetRawSlug);
      let candidate = baseSlug;
      let counter = 1;
      while (true) {
        const existingWithSlug = await this.repo.findBySlug(candidate);
        if (!existingWithSlug || existingWithSlug.id === id) {
          slug = candidate;
          break;
        }
        candidate = `${baseSlug}-${counter}`;
        counter++;
      }
    }

    return this.repo.update(id, {
      ...validated.data,
      slug,
    });
  }

  /**
   * Toggle ẩn/hiện danh mục
   */
  async toggleVisibility(actor: CurrentActor, id: string, isVisible: boolean) {
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      throw new ForbiddenError("Bạn không có quyền thay đổi trạng thái danh mục.");
    }

    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy danh mục.");
    }

    return this.repo.toggleVisibility(id, isVisible);
  }

  /**
   * Xóa danh mục (Ràng buộc: Không cho xóa nếu đang có sản phẩm)
   */
  async deleteCategory(actor: CurrentActor, id: string) {
    if (!actor.isAuthenticated || (actor.role !== "OWNER" && actor.role !== "STAFF")) {
      throw new ForbiddenError("Bạn không có quyền xóa danh mục.");
    }

    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new NotFoundError("Không tìm thấy danh mục.");
    }

    const productCount = await this.repo.countProducts(id);
    if (productCount > 0) {
      throw new BusinessRuleError(
        `Không thể xóa danh mục đang có ${productCount} sản phẩm. Vui lòng chuyển các sản phẩm sang danh mục khác trước.`,
        "CATEGORY_HAS_PRODUCTS"
      );
    }

    return this.repo.delete(id);
  }
}

export const categoryService = new CategoryService();
