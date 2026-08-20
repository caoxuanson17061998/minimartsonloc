import { customerRepository, CustomerRepository } from "./customer.repository";
import { normalizePhone, isValidVietnamPhone } from "@/shared/phone";
import { ValidationError, ForbiddenError, NotFoundError } from "@/shared/errors";
import { hasPermission, CAPABILITIES } from "@/shared/permissions";
import { runInTransaction, PrismaTransactionClient } from "@/lib/transaction";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import type { CurrentActor } from "@/lib/actor";
import type { Customer } from "@prisma/client";
import type {
  CustomerListItemDTO,
  CustomerDetailDTO,
  CustomerFilterParams,
} from "./types";
import {
  registerCustomerSchema,
  updateCustomerProfileSchema,
  type RegisterCustomerInput,
  type UpdateCustomerProfileInput,
} from "./schema";

export class CustomerService {
  constructor(private readonly repo: CustomerRepository = customerRepository) {}

  /**
   * Tìm hoặc tạo bản ghi Customer theo số điện thoại đã chuẩn hoá.
   * Cập nhật địa chỉ nhận hàng gần nhất và tên nếu có.
   */
  async findOrCreateCustomer(
    name: string,
    phone: string,
    address?: string,
    tx?: PrismaTransactionClient
  ): Promise<Customer> {
    const trimmedName = name.trim();
    if (!trimmedName) {
      throw new ValidationError("Tên người nhận không được để trống.");
    }

    if (!isValidVietnamPhone(phone)) {
      throw new ValidationError("Số điện thoại không đúng định dạng Việt Nam.");
    }

    const phoneNormalized = normalizePhone(phone);
    const existing = await this.repo.findByPhoneNormalized(phoneNormalized, tx);

    if (existing) {
      return this.repo.updateCustomer(
        existing.id,
        {
          name: trimmedName || existing.name,
          lastAddress: address?.trim() || existing.lastAddress,
        },
        tx
      );
    }

    return this.repo.createCustomer(
      {
        name: trimmedName,
        phoneNormalized,
        lastAddress: address?.trim(),
      },
      tx
    );
  }

  /**
   * Lấy danh sách khách hàng cho Admin (Task 28)
   */
  async getCustomerList(
    actor: CurrentActor,
    filter: CustomerFilterParams = {}
  ): Promise<{
    items: CustomerListItemDTO[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    if (!actor.isAuthenticated || !hasPermission(actor.role, CAPABILITIES.QUAN_TRI_CHUNG)) {
      throw new ForbiddenError("Bạn không có quyền xem danh sách khách hàng.");
    }

    return this.repo.findCustomers(filter);
  }

  /**
   * Lấy chi tiết khách hàng và lịch sử đơn hàng cho Admin (Task 28)
   */
  async getCustomerDetail(actor: CurrentActor, customerId: string): Promise<CustomerDetailDTO> {
    if (!actor.isAuthenticated || !hasPermission(actor.role, CAPABILITIES.QUAN_TRI_CHUNG)) {
      throw new ForbiddenError("Bạn không có quyền xem chi tiết khách hàng.");
    }

    const detail = await this.repo.findCustomerDetailById(customerId);
    if (!detail) {
      throw new NotFoundError("Không tìm thấy khách hàng.");
    }

    return detail;
  }

  /**
   * Đăng ký tài khoản khách hàng bằng SĐT + Mật khẩu (Task 29).
   * Tự động liên kết các đơn hàng cũ đã đặt bằng SĐT đó vào tài khoản.
   */
  async registerCustomer(input: RegisterCustomerInput): Promise<{
    userId: string;
    name: string;
    phoneNormalized: string;
  }> {
    const validated = registerCustomerSchema.safeParse(input);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || "Thông tin đăng ký không hợp lệ.";
      throw new ValidationError(firstError);
    }

    const { name, phone, password, address } = validated.data;
    const phoneNormalized = normalizePhone(phone);

    // Kiểm tra xem SĐT này đã có User nào đăng ký chưa
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ phone: phoneNormalized }, { phone: phone }],
      },
    });

    if (existingUser) {
      throw new ValidationError("Số điện thoại này đã được đăng ký tài khoản. Vui lòng đăng nhập.");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    return runInTransaction(async (tx) => {
      // 1. Tạo bản ghi User với Role CUSTOMER
      const createdUser = await tx.user.create({
        data: {
          name: name.trim(),
          phone: phoneNormalized,
          passwordHash,
          role: "CUSTOMER",
          status: "ACTIVE",
        },
      });

      // 2. Tìm xem đã có Customer record nào theo SĐT này chưa (từ các đơn guest trước đó)
      const existingCustomer = await this.repo.findByPhoneNormalized(phoneNormalized, tx);

      if (existingCustomer) {
        // Liên kết User với Customer đã có sẵn
        await this.repo.updateCustomer(
          existingCustomer.id,
          {
            name: name.trim(),
            lastAddress: address?.trim() || existingCustomer.lastAddress,
            userId: createdUser.id,
          },
          tx
        );
      } else {
        // Tạo Customer mới
        await this.repo.createCustomer(
          {
            name: name.trim(),
            phoneNormalized,
            lastAddress: address?.trim() || undefined,
            userId: createdUser.id,
          },
          tx
        );
      }

      return {
        userId: createdUser.id,
        name: createdUser.name,
        phoneNormalized,
      };
    });
  }

  /**
   * Lấy hồ sơ tài khoản và lịch sử đơn hàng của khách hàng (Task 29)
   */
  async getCustomerProfile(userId: string): Promise<CustomerDetailDTO | null> {
    return this.repo.findCustomerWithOrdersByUserId(userId);
  }

  /**
   * Cập nhật thông tin cá nhân & địa chỉ mặc định của khách hàng
   */
  async updateCustomerProfile(
    userId: string,
    input: UpdateCustomerProfileInput
  ): Promise<CustomerDetailDTO> {
    const validated = updateCustomerProfileSchema.safeParse(input);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || "Dữ liệu cập nhật không hợp lệ.";
      throw new ValidationError(firstError);
    }

    const { name, address } = validated.data;

    return runInTransaction(async (tx) => {
      const customer = await this.repo.findByUserId(userId, tx);
      if (!customer) {
        throw new NotFoundError("Không tìm thấy thông tin tài khoản khách hàng.");
      }

      // Cập nhật User
      await tx.user.update({
        where: { id: userId },
        data: { name: name.trim() },
      });

      // Cập nhật Customer
      await this.repo.updateCustomer(
        customer.id,
        {
          name: name.trim(),
          lastAddress: address?.trim() || null,
        },
        tx
      );

      const updated = await this.repo.findCustomerWithOrdersByUserId(userId, tx);
      return updated!;
    });
  }

  /**
   * Tìm khách hàng theo số điện thoại
   */
  async getCustomerByPhone(phone: string, tx?: PrismaTransactionClient): Promise<Customer | null> {
    const phoneNormalized = normalizePhone(phone);
    if (!phoneNormalized) return null;
    return this.repo.findByPhoneNormalized(phoneNormalized, tx);
  }

  /**
   * Tìm khách hàng theo ID
   */
  async getCustomerById(id: string, tx?: PrismaTransactionClient): Promise<Customer | null> {
    return this.repo.findById(id, tx);
  }
}

export const customerService = new CustomerService();
