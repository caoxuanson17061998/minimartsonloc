# Kế hoạch triển khai: Minimart Sonloc (v3 — Đã duyệt quyết định)

## Tổng quan

Xây dựng website bán hàng đồ gia dụng cho hộ kinh doanh nhỏ Minimart Sonloc, gồm 2 phân hệ:
- **Storefront:** Website mua hàng cho khách (mobile-first, guest checkout)
- **Admin:** Hệ thống quản trị cho chủ shop và nhân viên (mobile-first)

**Tech Stack:** Next.js (App Router) + TypeScript · Tailwind CSS + shadcn/ui · Prisma ORM · PostgreSQL (Neon) · Cloudflare R2 · Auth.js v5 · SePay · Sentry · Vercel

**Kiến trúc:** Modular Monolith — tổ chức theo 8 domain module (`catalog`, `inventory`, `cart`, `order`, `payment`, `promotion`, `customer`, `settings`), phân lớp 3 tầng (UI → Service → Repository).

---

## Các quyết định đã chốt (Decisions Finalized)

1. **Seed data & Tài khoản khởi tạo:** Có script seed data mẫu (`prisma/seed.ts`) tạo sẵn tài khoản `OWNER` mặc định, cấu hình `StoreSettings`, 8 danh mục chuẩn, sản phẩm mẫu kèm biến thể và hình ảnh, chương trình khuyến mãi mẫu và đơn hàng mẫu để test và demo.
2. **Neon Database Branching:** Áp dụng Neon branching cho môi trường phát triển / staging / test độc lập.
3. **Deploy Preview:** Chưa cần tích hợp Vercel Preview Deployments tự động cho từng PR ở giai đoạn này; tập trung hoàn thiện tính năng và môi trường local/staging.
4. **Chiến lược Testing:** Ưu tiên **Integration Tests** kiểm thử luồng nghiệp vụ end-to-end (Server Actions, Route Handlers, Service Transactions, Database State Machine).
5. **Quy trình Stitch Design-First:** Mọi task có giao diện (22 UI tasks) bắt buộc phải thiết kế và duyệt mockup trên Stitch trước khi viết code.

---

## Quy trình Stitch Design-First

> [!IMPORTANT]
> **Tất cả 22 task có giao diện (🎨 UI)** tuân thủ nghiêm ngặt quy trình 2 bước:
>
> **Bước A — Thiết kế trên Stitch:**
> 1. Viết Stitch prompt chi tiết (dựa trên PRD + design.md + architecture.md)
> 2. Sinh mockup trên Stitch (Mobile 390px + Desktop nếu cần)
> 3. Trình bày mockup cho User review & duyệt (Approve)
>
> **Bước B — Implement code:**
> 1. Dựa theo mockup đã duyệt, triển khai code giao diện và logic
> 2. So khớp giao diện thực tế với mockup Stitch
>
> Các task **⚙️ Backend** (DB, seed script, utils, auth config, integration tests) thực hiện trực tiếp Bước B.

---

## Biểu đồ phụ thuộc (Dependency Graph)

```mermaid
graph TD
    Z["Task 0: Stitch Setup<br/>(Tạo project, upload design.md, tạo Design System)"]
    A["Phase 1: Nền tảng & Database<br/>(Setup, DB Schema, Seed Script, Auth, Shared, Design Tokens)"]
    B["Phase 2: Catalog & Quản trị cơ bản<br/>(Admin Layout, Settings, Category, Product, Upload R2)"]
    C["Phase 3: Tồn kho & Khuyến mãi<br/>(Inventory, Promotion, Coupon & Pricing Engine)"]
    D["Phase 4: Storefront — Duyệt & Tìm<br/>(Layout, Homepage, Category Page, Search, PDP)"]
    E["Phase 5: Giỏ hàng & Đặt hàng<br/>(Cart, Checkout, COD, SePay)"]
    F["Phase 6: Quản lý Đơn & Khách<br/>(Order Admin, State Machine, Tracking, Customer)"]
    G["Phase 7: Dashboard, Báo cáo & Hoàn thiện<br/>(Dashboard, Reports, Sentry, Performance)"]

    Z --> B
    Z --> D
    A --> B
    B --> C
    B --> D
    C --> D
    C --> E
    D --> E
    E --> F
    F --> G
```

---

## Task List Summary & Tracking

Chi tiết danh sách các task và tiêu chí hoàn thành được theo dõi tại [todo.md](file:///c:/workspace/minimartsonloc/tasks/todo.md).

### Phase 0: Stitch Setup (Task 0)
- Task 0: 🎨 Khởi tạo Stitch Project & Design System

### Phase 1: Nền tảng & Database (Tasks 1 - 5)
- Task 1: ⚙️ Khởi tạo dự án, Next.js App Router & Test Runner
- Task 2: ⚙️ Database Schema & Prisma Migrations
- Task 2.1: ⚙️ Seed Script — Tài khoản OWNER & Dữ liệu mẫu (Sample Data)
- Task 3: ⚙️ Shared utilities, Transaction Runner & Integration Test Helpers
- Task 4: 🎨 Hệ thống xác thực (Authentication) + Trang đăng nhập Admin
- Task 5: ⚙️ Design System — Tokens, Font, Layout cơ bản
- **Checkpoint Phase 1**

### Phase 2: Catalog & Quản trị cơ bản (Tasks 6 - 12)
- Task 6: 🎨 Admin layout — Sidebar, Bottom Nav, Responsive
- Task 7: 🎨 Quản lý Cài đặt cửa hàng (Store Settings)
- Task 8: 🎨 Quản lý Danh mục (Category CRUD)
- Task 9: 🎨 Upload ảnh lên Cloudflare R2
- Task 10: 🎨 Quản lý Sản phẩm — Danh sách & CRUD cơ bản
- Task 11: 🎨 Biến thể sản phẩm (Product Variants)
- Task 12: ⚙️ Quản lý ảnh sản phẩm (Product Images)
- **Checkpoint Phase 2**

### Phase 3: Tồn kho & Khuyến mãi (Tasks 13 - 15)
- Task 13: 🎨 Quản lý Tồn kho (Inventory Management)
- Task 14: 🎨 Quản lý Khuyến mãi (Promotion CRUD)
- Task 15: ⚙️ Hệ thống Mã giảm giá & Pricing Engine
- **Checkpoint Phase 3**

### Phase 4: Storefront — Duyệt & Tìm kiếm (Tasks 16 - 20)
- Task 16: 🎨 Storefront layout — Header, Footer, Responsive
- Task 17: 🎨 Trang chủ Storefront (Homepage)
- Task 18: 🎨 Trang danh mục & Danh sách sản phẩm
- Task 19: 🎨 Tìm kiếm sản phẩm (Search)
- Task 20: 🎨 Trang chi tiết sản phẩm (Product Detail Page)
- **Checkpoint Phase 4**

### Phase 5: Giỏ hàng & Đặt hàng (Tasks 21 - 24)
- Task 21: 🎨 Giỏ hàng (Shopping Cart)
- Task 22: 🎨 Trang Checkout — Form & Thanh toán COD
- Task 23: ⚙️ Luồng tạo đơn hàng — Business Logic Transaction
- Task 24: 🎨 Thanh toán SePay — VietQR & Webhook
- **Checkpoint Phase 5**

### Phase 6: Quản lý Đơn hàng & Khách hàng (Tasks 25 - 29)
- Task 25: 🎨 Admin — Danh sách đơn hàng
- Task 26: 🎨 Admin — Chi tiết đơn & State Machine
- Task 27: 🎨 Tra cứu đơn hàng — Khách vãng lai
- Task 28: 🎨 Quản lý Khách hàng (Admin)
- Task 29: 🎨 Tài khoản khách hàng (Storefront)
- **Checkpoint Phase 6**

### Phase 7: Dashboard, Báo cáo & Hoàn thiện (Tasks 30 - 34)
- Task 30: 🎨 Admin Dashboard (Tổng quan)
- Task 31: 🎨 Báo cáo cơ bản (Reports)
- Task 32: 🎨 Banner Management (Admin)
- Task 33: 🎨 Error handling, Sentry & Observability
- Task 34: ⚙️ Tối ưu hiệu năng & Caching
- **Final Checkpoint**
