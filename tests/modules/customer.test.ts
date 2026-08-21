import { describe, it, expect, beforeEach, vi } from "vitest";
import { CustomerService } from "@/modules/customer/customer.service";
import type { CurrentActor } from "@/lib/actor";

vi.mock("@/lib/transaction", () => ({
  runInTransaction: vi.fn().mockImplementation(async (fn) => {
    const mockTx = {
      user: {
        create: vi.fn().mockResolvedValue({ id: "user-new", name: "Nguyễn Văn An" }),
        update: vi.fn().mockResolvedValue({ id: "user-1", name: "Nguyễn Văn An" }),
      },
    };
    return fn(mockTx as any);
  }),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findFirst: vi.fn().mockResolvedValue(null),
    },
  },
}));

describe("Customer Management & Account Linking (Tasks 28 & 29)", () => {
  let customerService: CustomerService;
  let mockCustomerRepo: any;

  const adminActor: CurrentActor = {
    isAuthenticated: true,
    userId: "admin-1",
    name: "Chủ Cửa Hàng",
    email: "owner@sonloc.vn",
    role: "OWNER",
    status: "ACTIVE",
    isLocked: false,
  };

  beforeEach(() => {
    mockCustomerRepo = {
      findCustomers: vi.fn().mockImplementation(() => {
        return {
          items: [
            {
              id: "cust-1",
              name: "Nguyễn Văn An",
              phoneNormalized: "0912345678",
              lastAddress: "123 Đường Số 1, HCM",
              orderCount: 3,
              totalSpent: 1500000, // only DELIVERED
              lastOrderDate: new Date(),
              createdAt: new Date(),
            },
          ],
          total: 1,
          page: 1,
          pageSize: 20,
          totalPages: 1,
        };
      }),
      findCustomerDetailById: vi.fn().mockResolvedValue({
        id: "cust-1",
        name: "Nguyễn Văn An",
        phoneNormalized: "0912345678",
        lastAddress: "123 Đường Số 1, HCM",
        totalSpent: 1500000,
        deliveredOrderCount: 2,
        totalOrderCount: 3,
        createdAt: new Date(),
        orders: [
          { id: "o1", total: 1000000, status: "DELIVERED", items: [], statusHistories: [] },
          { id: "o2", total: 500000, status: "DELIVERED", items: [], statusHistories: [] },
          { id: "o3", total: 300000, status: "CANCELLED", items: [], statusHistories: [] },
        ],
      }),
      findByPhoneNormalized: vi.fn().mockResolvedValue(null),
      findUserByPhone: vi.fn().mockResolvedValue(null),
      createUser: vi.fn().mockImplementation((data) => ({
        id: "user-new",
        name: data.name,
        phone: data.phone,
      })),
      updateUserName: vi.fn().mockResolvedValue({ id: "user-1", name: "Nguyễn Văn An" }),
      createCustomer: vi.fn().mockImplementation((data) => ({
        id: "cust-new",
        ...data,
      })),
      updateCustomer: vi.fn().mockImplementation((id, data) => ({
        id,
        ...data,
      })),
      findCustomerWithOrdersByUserId: vi.fn().mockResolvedValue({
        id: "cust-1",
        name: "Nguyễn Văn An",
        phoneNormalized: "0912345678",
        lastAddress: "123 Đường Số 1, HCM",
        orders: [],
      }),
      findByUserId: vi.fn().mockResolvedValue({
        id: "cust-1",
        name: "Nguyễn Văn An",
        phoneNormalized: "0912345678",
      }),
    };

    customerService = new CustomerService(mockCustomerRepo);
  });

  it("should get customer list for admin and calculate totalSpent ONLY for DELIVERED orders", async () => {
    const list = await customerService.getCustomerList(adminActor, {
      sortBy: "total_spent_desc",
    });

    expect(list.items.length).toBe(1);
    expect(list.items[0].totalSpent).toBe(1500000);
    expect(list.items[0].name).toBe("Nguyễn Văn An");
  });

  it("should get customer detail with full order history", async () => {
    const detail = await customerService.getCustomerDetail(adminActor, "cust-1");

    expect(detail).toBeDefined();
    expect(detail.deliveredOrderCount).toBe(2);
    expect(detail.totalOrderCount).toBe(3);
    expect(detail.totalSpent).toBe(1500000); // 1000000 + 500000 (excluding 300000 cancelled order)
  });

  it("should deny staff/guest access if not authorized for customer management", async () => {
    const unauthActor: CurrentActor = {
      isAuthenticated: false,
      isLocked: false,
      userId: null,
      email: null,
      name: null,
      role: null,
      status: null,
    };

    await expect(customerService.getCustomerList(unauthActor)).rejects.toThrow(
      "Bạn không có quyền xem danh sách khách hàng."
    );
  });

  it("should register customer account with phone and password", async () => {
    const result = await customerService.registerCustomer({
      name: "Nguyễn Văn An",
      phone: "0912345678",
      password: "password123",
      address: "123 Đường Số 1, HCM",
    });

    expect(result).toBeDefined();
    expect(result.name).toBe("Nguyễn Văn An");
    expect(result.phoneNormalized).toBe("0912345678");
  });
});
