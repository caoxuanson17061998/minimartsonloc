# Danh sách Task Triển khai: Minimart Sonloc

> **Quy ước phân loại:**
> - 🎨 **UI Task:** Bắt buộc thiết kế Stitch (Bước A) -> User approve -> Code (Bước B).
> - ⚙️ **Backend Task:** Thực hiện code trực tiếp.

---

## Phase 0: Stitch Setup

- [x] Task 0: 🎨 Khởi tạo Stitch Project & Design System

### Task 0: 🎨 Khởi tạo Stitch Project & Design System
**Description:** Tạo project Stitch cho Minimart Sonloc và nạp Design System từ `docs/design.md` để áp dụng nhất quán cho mọi UI screens.
**Acceptance criteria:**
- [x] Tạo Stitch project "Minimart Sonloc" (`projectId`: `4864851280584991768`)
- [x] Upload `docs/design.md` lên Stitch project
- [x] Tạo Design System từ design.md (`designSystemId`: `2315625824942541585`)
- [x] Lưu lại `projectId` và `designSystemId` (đã lưu trong `docs/design.md`)
**Verification:**
- [x] Stitch project tồn tại và có Design System ID
**Dependencies:** None
**Files likely touched:**
- `docs/design.md`
**Estimated scope:** XS (1 file)

---

## Phase 1: Nền tảng & Database

- [x] Task 1: ⚙️ Khởi tạo dự án, Next.js App Router & Test Runner
- [x] Task 2: ⚙️ Database Schema & Prisma Migrations
- [x] Task 2.1: ⚙️ Seed Script — Tài khoản OWNER & Dữ liệu mẫu
- [x] Task 3: ⚙️ Shared utilities, Transaction Runner & Integration Test Helpers
- [x] Task 4: 🎨 Hệ thống xác thực (Authentication) + Trang đăng nhập Admin
- [x] Task 5: ⚙️ Design System — Tokens, Font, Layout cơ bản

### Task 1: ⚙️ Khởi tạo dự án, Next.js App Router & Test Runner
**Description:** Thiết lập project Next.js App Router + TypeScript, Tailwind CSS, shadcn/ui, Prisma, cấu hình Test Framework cho Integration Test và ESLint rules.
**Acceptance criteria:**
- [x] Next.js project khởi chạy thành công
- [x] Tailwind CSS + shadcn/ui tích hợp hoàn chỉnh
- [x] Test runner hoạt động cho Integration Tests
- [x] Cấu trúc thư mục theo domain modules (`src/modules/*`)
- [x] ESLint chặn UI gọi Prisma trực tiếp
**Verification:**
- [x] Build succeeds: `npm run build`
- [x] Tests pass: `npm run test`
**Dependencies:** None
**Files likely touched:**
- `package.json`, `tsconfig.json`, `tailwind.config.ts`, `next.config.ts`, `.eslintrc.js`
**Estimated scope:** M (3-5 files)

### Task 2: ⚙️ Database Schema & Prisma Migrations
**Description:** Xây dựng toàn bộ schema Prisma gồm 15 models, indexes, quan hệ, kiểu tiền tệ Int VNĐ, GIN index `pg_trgm` cho tìm kiếm tiếng Việt.
**Acceptance criteria:**
- [x] 15 models đầy đủ theo `docs/architecture.md`
- [x] Tiền tệ dạng `Int` (VNĐ)
- [x] `Customer.phoneNormalized` unique
- [x] `Product.nameNormalized` có GIN index `pg_trgm`
- [x] Migration Neon Postgres thành công
**Verification:**
- [x] Tests pass: `npx prisma migrate dev`
- [x] Build succeeds: `npx prisma generate`
**Dependencies:** Task 1
**Files likely touched:**
- `prisma/schema.prisma`
**Estimated scope:** M (1-2 files)

### Task 2.1: ⚙️ Seed Script — Tài khoản OWNER & Dữ liệu mẫu
**Description:** Xây dựng script seed data tự động nạp tài khoản OWNER, cấu hình StoreSettings, 8 danh mục mẫu, sản phẩm mẫu (có và không biến thể), khuyến mãi mẫu, đơn hàng mẫu.
**Acceptance criteria:**
- [x] Tạo tài khoản OWNER mặc định với password hash
- [x] Tạo StoreSettings mặc định (id = 1)
- [x] Nạp 8 danh mục đồ gia dụng chuẩn
- [x] Nạp sản phẩm mẫu có biến thể và hình ảnh
- [x] Script idempotent chạy lại nhiều lần không lỗi
**Verification:**
- [x] Tests pass: `npx prisma db seed`
- [x] Manual check: Dữ liệu mẫu hiển thị đầy đủ trong DB
**Dependencies:** Task 2
**Files likely touched:**
- `prisma/seed.ts`, `package.json`
**Estimated scope:** M (2-3 files)

### Task 3: ⚙️ Shared utilities, Transaction Runner & Integration Test Helpers
**Description:** Xây dựng các hàm tiện ích: format tiền VNĐ (`250.000đ`), chuẩn hóa SĐT, bỏ dấu tiếng Việt, sinh mã đơn hàng, wrapper `runInTransaction` và test helpers.
**Acceptance criteria:**
- [x] `src/lib/prisma.ts` singleton client
- [x] `src/lib/transaction.ts` `runInTransaction`
- [x] `src/shared/format.ts`, `src/shared/phone.ts`, `src/shared/vietnamese.ts`, `src/shared/order-code.ts`
- [x] `src/shared/permissions.ts` ma trận RBAC
- [x] Test fixtures và DB helper cho integration tests
**Verification:**
- [x] Tests pass: Integration tests cho utilities và transaction runner
**Dependencies:** Task 2.1
**Files likely touched:**
- `src/lib/prisma.ts`, `src/lib/transaction.ts`, `src/shared/*`, `tests/helpers/*`
**Estimated scope:** M (5+ files)

### Task 4: 🎨 Hệ thống xác thực (Authentication) + Trang đăng nhập Admin
**Description:** Tích hợp Auth.js v5 (Credentials), quản lý phiên, middleware phân quyền URL, xử lý tài khoản bị khóa và trang đăng nhập Admin.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup trang đăng nhập Admin + Màn hình khóa -> User approve
- [x] Đăng nhập Admin qua Email + Password hoạt động
- [x] `getCurrentActor()` xác thực actor từ DB
- [x] Middleware chặn quyền truy cập STAFF/OWNER chuẩn xác
- [x] Tài khoản bị khóa hiển thị thông báo + nút Đăng xuất
**Verification:**
- [x] Tests pass: Integration tests auth flow & role-based middleware
- [x] Manual check: Đăng nhập tài khoản OWNER từ seed data thành công
**Dependencies:** Task 3, Task 0
**Files likely touched:**
- `src/lib/auth.ts`, `src/lib/auth.config.ts`, `src/lib/actor.ts`, `src/middleware.ts`, `src/app/(admin)/login/page.tsx`
**Estimated scope:** M (4-5 files)

### Task 5: ⚙️ Design System — Tokens, Font, Layout cơ bản
**Description:** Cấu hình Tailwind CSS tokens theo `docs/design.md`: bảng màu (--primary, --accent, 5 màu đơn, 3 nhãn kho), font Be Vietnam Pro, type scale, spacing, shadow.
**Acceptance criteria:**
- [x] Cấu hình màu chuẩn: Primary `#1D4ED8`, Accent `#EA580C`, 5 màu trạng thái đơn, 3 nhãn kho
- [x] Font Be Vietnam Pro hỗ trợ tabular figures cho số tiền
- [x] Breakpoints chuẩn: base (390px), sm, md, lg, xl
**Verification:**
- [x] Build succeeds: `npm run build`
**Dependencies:** Task 1
**Files likely touched:**
- `tailwind.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`
**Estimated scope:** S (2-3 files)

## Checkpoint: Foundation (Phase 1)
- [x] Database schema và seed data nạp thành công
- [x] Đăng nhập Admin hoạt động ổn định
- [x] Toàn bộ Integration tests Phase 1 pass
- [x] Build thành công không lỗi type

---

## Phase 2: Catalog & Quản trị cơ bản

- [x] Task 6: 🎨 Admin layout — Sidebar, Bottom Nav, Responsive
- [x] Task 7: 🎨 Quản lý Cài đặt cửa hàng (Store Settings)
- [x] Task 8: 🎨 Quản lý Danh mục (Category CRUD)
- [x] Task 9: 🎨 Upload ảnh lên Cloudflare R2
- [x] Task 10: 🎨 Quản lý Sản phẩm — Danh sách & CRUD cơ bản
- [x] Task 11: 🎨 Biến thể sản phẩm (Product Variants)
- [x] Task 12: ⚙️ Quản lý ảnh sản phẩm (Product Images)

### Task 6: 🎨 Admin layout — Sidebar, Bottom Nav, Responsive
**Description:** Xây dựng khung Admin responsive: Sidebar 9 mục trên Desktop, Bottom Nav 4 mục + Drawer trên Mobile, badge số đơn chờ xử lý, ẩn Báo cáo/Cài đặt cho STAFF.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Admin layout Mobile & Desktop -> User approve
- [x] Mobile hiển thị Bottom Nav 4 mục: Dashboard, Đơn hàng, Sản phẩm, Tồn kho
- [x] Desktop hiển thị Sidebar 9 mục đầy đủ
- [x] STAFF bị ẩn mục Báo cáo và Cài đặt
**Verification:**
- [x] Manual check: Responsive chuyển mượt mà giữa Mobile 390px và Desktop 1440px
**Dependencies:** Task 4, Task 5, Task 0
**Files likely touched:**
- `src/app/(admin)/layout.tsx`, `src/components/admin/*`
**Estimated scope:** M (4-5 files)

### Task 7: 🎨 Quản lý Cài đặt cửa hàng (Store Settings)
**Description:** Xây dựng module settings: CRUD thông tin shop, phí ship, ngưỡng freeship, bật/tắt COD & SePay, quản lý nhân viên (thêm/khóa/xóa).
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup trang Cài đặt & Tab Nhân viên -> User approve
- [x] Form lưu StoreSettings bảng 1 dòng
- [x] Validation không cho phép tắt cả COD và SePay
- [x] Quản lý nhân viên (chỉ OWNER truy cập)
**Verification:**
- [x] Tests pass: Integration test settings CRUD & role access
**Dependencies:** Task 6, Task 0
**Files likely touched:**
- `src/modules/settings/*`, `src/app/(admin)/admin/cai-dat/*`
**Estimated scope:** M (5 files)

### Task 8: 🎨 Quản lý Danh mục (Category CRUD)
**Description:** Xây dựng module catalog (Category): CRUD 8 nhóm hàng gia dụng, toggle ẩn/hiện, đổi thứ tự hiển thị, chặn xóa danh mục có sản phẩm.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Danh sách & Form danh mục -> User approve
- [x] CRUD danh mục với tên unique, ảnh đại diện, sortOrder
- [x] Chặn xóa danh mục đang chứa sản phẩm
- [x] Ẩn danh mục -> tự động ẩn sản phẩm thuộc danh mục trên Storefront
**Verification:**
- [x] Tests pass: Integration test Category CRUD & constraints
**Dependencies:** Task 6, Task 0
**Files likely touched:**
- `src/modules/catalog/*`, `src/app/(admin)/admin/danh-muc/*`
**Estimated scope:** M (4-5 files)

### Task 9: 🎨 Upload ảnh lên Cloudflare R2
**Description:** Xây dựng cơ chế upload ảnh trực tiếp lên R2: Route Handler presigned URL, client-side compression, Image Uploader component với preview và reorder.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Image Uploader Component -> User approve
- [x] Route Handler `/api/uploads/presign` cấp signed URL bảo mật
- [x] Client nén ảnh trước khi tải lên R2
- [x] Hỗ trợ chụp ảnh từ camera mobile và kéo thả sắp xếp
**Verification:**
- [x] Tests pass: Integration test presign upload route
**Dependencies:** Task 6, Task 0
**Files likely touched:**
- `src/lib/r2.ts`, `src/app/api/uploads/presign/route.ts`, `src/components/admin/image-uploader.tsx`
**Estimated scope:** M (4 files)

### Task 10: 🎨 Quản lý Sản phẩm — Danh sách & CRUD cơ bản
**Description:** Xây dựng CRUD sản phẩm đơn giản: danh sách (Desktop table / Mobile card), tìm kiếm tức thì, lọc danh mục/ẩn-hiện/kho, form thêm/sửa sản phẩm.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Danh sách & Form Sản phẩm -> User approve
- [x] CRUD sản phẩm cơ bản, sinh `nameNormalized` không dấu và `slug`
- [x] Switch ẩn/hiện 1 chạm trên danh sách
- [x] Xóa sản phẩm có dialog xác nhận, bảo toàn snapshot đơn hàng cũ
**Verification:**
- [x] Tests pass: Integration test Product CRUD & search filter
**Dependencies:** Task 8, Task 9, Task 0
**Files likely touched:**
- `src/modules/catalog/*`, `src/app/(admin)/admin/san-pham/*`
**Estimated scope:** L (5-7 files)

### Task 11: 🎨 Biến thể sản phẩm (Product Variants)
**Description:** Mở rộng form sản phẩm hỗ trợ biến thể 1 thuộc tính (Size, Màu, Dung tích). Tự động đồng bộ `minPrice` & `totalStock` trên Product qua transaction.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Variant Editor -> User approve
- [x] Thêm/sửa/xóa biến thể với giá và tồn kho riêng
- [x] Cập nhật biến thể đồng bộ `minPrice` và `totalStock` chính xác
**Verification:**
- [x] Tests pass: Integration test Variant transactions & denormalization
**Dependencies:** Task 10, Task 0
**Files likely touched:**
- `src/modules/catalog/*`, `src/components/admin/variant-editor.tsx`
**Estimated scope:** M (3-4 files)

### Task 12: ⚙️ Quản lý ảnh sản phẩm (Product Images)
**Description:** Tích hợp Image Uploader vào form sản phẩm, lưu nhiều ảnh với `sortOrder`, xác định ảnh đại diện (`sortOrder` nhỏ nhất).
**Acceptance criteria:**
- [x] Lưu danh sách ProductImage kèm productId và sortOrder
- [x] Xóa ảnh có xác nhận, cập nhật lại ảnh đại diện
**Verification:**
- [x] Tests pass: Integration test ProductImage relations
**Dependencies:** Task 10
**Files likely touched:**
- `src/modules/catalog/*`
**Estimated scope:** S (2-3 files)

## Checkpoint: Core Catalog (Phase 2)
- [x] Toàn bộ UI Phase 2 khớp Stitch mockup đã duyệt
- [x] CRUD Danh mục, Sản phẩm, Biến thể, Ảnh hoàn tất
- [x] Integration tests Phase 2 pass 100%

---

## Phase 3: Tồn kho & Khuyến mãi

- [x] Task 13: 🎨 Quản lý Tồn kho (Inventory Management)
- [x] Task 14: 🎨 Quản lý Khuyến mãi (Promotion CRUD)
- [x] Task 15: ⚙️ Hệ thống Mã giảm giá & Pricing Engine

### Task 13: 🎨 Quản lý Tồn kho (Inventory Management)
**Description:** Quản lý tồn kho theo biến thể, chỉnh sửa số lượng inline 1-2 chạm trên mobile/desktop, ghi nhật ký `InventoryLog` (reason: MANUAL).
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Trang Tồn kho inline edit & Bộ lọc -> User approve
- [x] Sửa số lượng tồn kho trực tiếp trên bảng/card
- [x] Ghi nhận `InventoryLog` (actor, beforeQty, changeQty, afterQty)
- [x] Lọc nhanh: Tất cả, Sắp hết hàng, Hết hàng
**Verification:**
- [x] Tests pass: Integration test Inventory updates & audit logs
**Dependencies:** Task 11, Task 0
**Files likely touched:**
- `src/modules/inventory/*`, `src/app/(admin)/admin/ton-kho/*`
**Estimated scope:** M (4-5 files)

### Task 14: 🎨 Quản lý Khuyến mãi (Promotion CRUD)
**Description:** CRUD chương trình khuyến mãi (% hoặc tiền cố định), phạm vi (SP, danh mục, đơn hàng), tính trạng thái tự động (Sắp diễn ra / Đang chạy / Đã kết thúc).
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Danh sách & Form Khuyến mãi -> User approve
- [x] CRUD chương trình khuyến mãi và bảng liên kết `PromotionTarget`
- [x] Trạng thái khuyến mãi tính tự động theo thời gian startAt - endAt
**Verification:**
- [x] Tests pass: Integration test Promotion CRUD & status logic
**Dependencies:** Task 8, Task 10, Task 0
**Files likely touched:**
- `src/modules/promotion/*`, `src/app/(admin)/admin/khuyen-mai/*`
**Estimated scope:** M (5 files)

### Task 15: ⚙️ Hệ thống Mã giảm giá & Pricing Engine
**Description:** Mở rộng khuyến mãi với mã Voucher (`couponCode`, `minOrderValue`, `maxUses`). Xây dựng pricing engine tính giá hiệu lực (Effective Price) không cộng dồn sai quy tắc.
**Acceptance criteria:**
- [x] Hàm thuần túy `calculateEffectivePrice` xác định giá thấp nhất
- [x] Hàm `validateCoupon` kiểm tra điều kiện đơn hàng, lượt dùng, hạn dùng
- [x] Giảm giá không vượt quá tổng tiền hàng
**Verification:**
- [x] Tests pass: Integration test comprehensive pricing scenarios
**Dependencies:** Task 14
**Files likely touched:**
- `src/modules/promotion/*`, `tests/modules/promotion/*`
**Estimated scope:** S (2-3 files)

## Checkpoint: Inventory & Pricing (Phase 3)
- [x] UI Tồn kho & Khuyến mãi khớp mockup Stitch
- [x] Pricing engine được kiểm thử qua Integration tests với độ phủ cao

---

## Phase 4: Storefront — Duyệt & Tìm kiếm

- [x] Task 16: 🎨 Storefront layout — Header, Footer, Responsive
- [x] Task 17: 🎨 Trang chủ Storefront (Homepage)
- [x] Task 18: 🎨 Trang danh mục & Danh sách sản phẩm
- [x] Task 19: 🎨 Tìm kiếm sản phẩm (Search)
- [x] Task 20: 🎨 Trang chi tiết sản phẩm (Product Detail Page)

### Task 16: 🎨 Storefront layout — Header, Footer, Responsive
**Description:** Xây dựng khung Storefront: Header sticky, Drawer mobile, giỏ hàng badge luôn hiển thị, Footer thông tin hotline/chính sách từ StoreSettings.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Storefront Header/Footer/Drawer -> User approve
- [x] Mobile header: `☰` · Logo · `🔍` · `🛒 badge`
- [x] Footer đọc hotline và chính sách từ DB
- [x] Badge giỏ hàng luôn hiển thị
**Verification:**
- [x] Manual check: Trải nghiệm mượt mà trên Mobile Safari / Chrome
**Dependencies:** Task 5, Task 7, Task 0
**Files likely touched:**
- `src/app/(storefront)/layout.tsx`, `src/components/storefront/*`
**Estimated scope:** M (4-5 files)

### Task 17: 🎨 Trang chủ Storefront (Homepage)
**Description:** Xây dựng trang chủ RSC với 6 khu vực bắt buộc: Banner carousel, 8 danh mục, SP nổi bật, SP bán chạy (30 ngày), SP mới, CTA xem tất cả.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Trang chủ Mobile/Desktop & ProductCard -> User approve
- [x] 6 khu vực hiển thị đúng thứ tự, tự ẩn khu vực không có dữ liệu
- [x] Thẻ ProductCard: ảnh 1:1, giá hiệu lực cam `--accent`, giá gốc gạch ngang, nhãn tồn kho
- [x] SP hết hàng mờ và vô hiệu hóa nút thêm nhanh
**Verification:**
- [x] Tests pass: Integration test Homepage queries
**Dependencies:** Task 16, Task 14, Task 0
**Files likely touched:**
- `src/app/(storefront)/page.tsx`, `src/components/storefront/*`
**Estimated scope:** L (5-6 files)

### Task 18: 🎨 Trang danh mục & Danh sách sản phẩm
**Description:** Trang danh sách sản phẩm: Lưới responsive, bộ lọc giá/tồn kho/KM (Drawer trên mobile, sidebar trên desktop), sắp xếp, phân trang URL query params.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Trang danh mục & Bottom sheet lọc -> User approve
- [x] Lọc và sắp xếp lưu trên URL params, hỗ trợ copy link và nút Back khôi phục scroll
- [x] SP hết hàng tự động đẩy xuống cuối danh sách
**Verification:**
- [x] Tests pass: Integration test Category list filtering and pagination
**Dependencies:** Task 17, Task 0
**Files likely touched:**
- `src/app/(storefront)/danh-muc/[slug]/page.tsx`, `src/app/(storefront)/san-pham/page.tsx`
**Estimated scope:** L (5-6 files)

### Task 19: 🎨 Tìm kiếm sản phẩm (Search)
**Description:** Ô tìm kiếm trên header, autocomplete gợi ý nhanh (< 300ms) qua Route Handler `GET /api/search/suggest`, trang kết quả tìm kiếm không dấu qua `pg_trgm`.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Fullscreen Search Mobile & Gợi ý -> User approve
- [x] Gợi ý tối đa 8 kết quả kèm thumbnail và giá từ 2 ký tự
- [x] Tìm kiếm không dấu tiếng Việt
- [x] Trang kết quả rỗng hiển thị SP bán chạy gợi ý
**Verification:**
- [x] Tests pass: Integration test `/api/search/suggest` và search page
**Dependencies:** Task 18, Task 0
**Files likely touched:**
- `src/app/api/search/suggest/route.ts`, `src/app/(storefront)/tim-kiem/page.tsx`
**Estimated scope:** M (4 files)

### Task 20: 🎨 Trang chi tiết sản phẩm (Product Detail Page)
**Description:** Trang PDP: Slider ảnh phóng to, bộ chọn biến thể chip, bộ chọn số lượng, mô tả, thông tin chi tiết, sticky CTA bar ở đáy trên mobile.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup PDP Mobile/Desktop & Sticky CTA -> User approve
- [x] Chọn biến thể cập nhật giá và tồn kho tức thì
- [x] SP không biến thể ẩn hoàn toàn bộ chọn
- [x] Mobile sticky bottom bar: nút Thêm vào giỏ + giá
**Verification:**
- [x] Tests pass: Integration test PDP data loading
**Dependencies:** Task 18, Task 0
**Files likely touched:**
- `src/app/(storefront)/san-pham/[slug]/page.tsx`, `src/components/storefront/*`
**Estimated scope:** L (5-6 files)

## Checkpoint: Storefront Browsing (Phase 4)
- [x] Mockups duyệt sản phẩm Storefront khớp Stitch
- [x] Tìm kiếm, lọc, xem chi tiết sản phẩm hoạt động mượt mà
- [x] Integration tests Storefront pass

---

## Phase 5: Giỏ hàng & Đặt hàng

- [x] Task 21: 🎨 Giỏ hàng (Shopping Cart)
- [x] Task 22: 🎨 Trang Checkout — Form & Thanh toán COD
- [x] Task 23: ⚙️ Luồng tạo đơn hàng — Business Logic Transaction
- [x] Task 24: 🎨 Thanh toán SePay — VietQR & Webhook

### Task 21: 🎨 Giỏ hàng (Shopping Cart)
**Description:** Giỏ hàng client lưu localStorage `{ variantId, quantity }`, Server Action validate lại tồn kho/giá thực tế, xử lý 4 tình huống bất thường.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Giỏ hàng & 4 trạng thái cảnh báo -> User approve
- [x] Xử lý đúng 4 tình huống: SP ẩn/xóa, hết hàng (khóa checkout), tồn kho giảm (tự hạ số lượng), giá đổi (thông báo)
- [x] Tính tạm tính, giảm giá, tổng tiền chính xác
**Verification:**
- [x] Tests pass: Integration test cart validation Server Action
**Dependencies:** Task 20, Task 0
**Files likely touched:**
- `src/modules/cart/*`, `src/app/(storefront)/gio-hang/page.tsx`
**Estimated scope:** M (4-5 files)

### Task 22: 🎨 Trang Checkout — Form & Thanh toán COD
**Description:** One-page checkout (Guest checkout không bắt đăng nhập), form thông tin, phí ship + ngưỡng freeship, ô nhập coupon, nút Đặt hàng COD.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Checkout 1 trang & Màn hình thành công -> User approve
- [x] One-page checkout, validate SĐT chuẩn VN
- [x] Tự tính freeship nếu đạt ngưỡng
- [x] Chống double-submit qua Idempotency Key
- [x] Màn hình đặt hàng thành công hiển thị mã đơn to rõ có nút sao chép
**Verification:**
- [x] Tests pass: Integration test Checkout COD flow
**Dependencies:** Task 21, Task 15, Task 0
**Files likely touched:**
- `src/app/(storefront)/thanh-toan/page.tsx`, `src/components/storefront/checkout-form.tsx`
**Estimated scope:** L (6-7 files)

### Task 23: ⚙️ Luồng tạo đơn hàng — Business Logic Transaction
**Description:** `OrderService.createOrder()` thực thi trong transaction: tính lại tiền server-side (P3), tạo Customer theo phoneNormalized, snapshot OrderItem (P4), ghi StatusHistory, tăng coupon usedCount.
**Acceptance criteria:**
- [x] Transaction atomic toàn bộ quá trình tạo đơn
- [x] Snapshot nguyên vẹn: tên, biến thể, giá, ảnh tại thời điểm mua
- [x] Chưa trừ tồn kho (chờ bước xác nhận đơn)
**Verification:**
- [x] Tests pass: Integration test Order creation & snapshot integrity
**Dependencies:** Task 22
**Files likely touched:**
- `src/modules/order/*`, `src/modules/customer/*`
**Estimated scope:** M (4-5 files)

### Task 24: 🎨 Thanh toán SePay — VietQR & Webhook
**Description:** Thanh toán online VietQR: sinh mã QR kèm mã đơn hàng, Route Handler polling trạng thái, Route Handler webhook SePay idempotent (lưu rawPayload), hỗ trợ đổi sang COD.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Trang chờ thanh toán VietQR -> User approve
- [x] Hiển thị QR, số tiền, nội dung chuyển khoản to rõ sao chép được
- [x] `POST /api/webhooks/sepay` xử lý idempotent chống trùng
- [x] Tự động chuyển màn hình thành công khi nhận thanh toán
- [x] Khách có thể đổi sang COD nếu bỏ dở
**Verification:**
- [x] Tests pass: Integration test Webhook SePay & payment polling API
**Dependencies:** Task 23, Task 0
**Files likely touched:**
- `src/modules/payment/*`, `src/app/api/webhooks/sepay/route.ts`, `src/app/(storefront)/thanh-toan/cho-thanh-toan/page.tsx`
**Estimated scope:** L (5-6 files)

## Checkpoint: Ordering & Payment (Phase 5)
- [x] UI Giỏ hàng, Checkout và VietQR khớp Stitch
- [x] Luồng mua hàng COD & SePay hoàn chỉnh qua Integration tests

---

## Phase 6: Quản lý Đơn hàng & Khách hàng

- [x] Task 25: 🎨 Admin — Danh sách đơn hàng
- [x] Task 26: 🎨 Admin — Chi tiết đơn & State Machine
- [x] Task 27: 🎨 Tra cứu đơn hàng — Khách vãng lai
- [x] Task 28: 🎨 Quản lý Khách hàng (Admin)
- [x] Task 29: 🎨 Tài khoản khách hàng (Storefront)

### Task 25: 🎨 Admin — Danh sách đơn hàng
**Description:** Quản lý đơn hàng: Danh sách (Desktop table / Mobile card), badge số đơn chờ xác nhận, lọc 5 trạng thái, tìm kiếm mã/tên/SĐT, bấm gọi điện trực tiếp.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Danh sách đơn hàng Admin -> User approve
- [x] 5 màu trạng thái đơn hàng đồng nhất
- [x] Bấm SĐT khách tự gọi điện (`tel:`)
- [x] Sắp xếp đơn mới nhất lên đầu
**Verification:**
- [x] Tests pass: Integration test Admin order list & filters
**Dependencies:** Task 23, Task 0
**Files likely touched:**
- `src/app/(admin)/admin/don-hang/page.tsx`, `src/modules/order/*`
**Estimated scope:** M (3-4 files)

### Task 26: 🎨 Admin — Chi tiết đơn & State Machine
**Description:** Chi tiết đơn hàng và Finite State Machine 1 chiều. Xác nhận đơn -> trừ kho (`SELECT ... FOR UPDATE`), Hủy đơn -> hoàn kho, Timeline audit log ghi nhận actor và thời gian.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Chi tiết đơn & Timeline audit -> User approve
- [x] FSM 1 chiều nghiêm ngặt: Chờ XN -> Đã XN -> Đang giao -> Đã giao
- [x] Xác nhận đơn: trừ kho biến thể + tổng tồn kho + ghi InventoryLog (ORDER_CONFIRMED)
- [x] Hủy đơn: bắt buộc nhập lý do + hoàn kho nếu đơn đã xác nhận (ORDER_CANCELLED)
- [x] Chặn xác nhận nếu thiếu tồn kho và báo đích danh sản phẩm
**Verification:**
- [x] Tests pass: Integration test Order State Machine, concurrency locking & inventory sync
**Dependencies:** Task 25, Task 13, Task 0
**Files likely touched:**
- `src/app/(admin)/admin/don-hang/[id]/page.tsx`, `src/modules/order/*`
**Estimated scope:** L (5-6 files)

### Task 27: 🎨 Tra cứu đơn hàng — Khách vãng lai
**Description:** Trang tra cứu đơn hàng bằng Mã đơn + SĐT, hiển thị Stepper 4 bước trực quan, khách tự hủy đơn khi ở trạng thái Chờ xác nhận, rate limiting theo IP.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Tra cứu đơn & Order Stepper -> User approve
- [x] Yêu cầu cả Mã đơn + SĐT, sai báo lỗi chung để chống brute-force
- [x] Khách được tự hủy đơn khi đơn còn ở `Chờ xác nhận`
- [x] Rate limiting tra cứu theo IP
**Verification:**
- [x] Tests pass: Integration test Guest order tracking & cancellation
**Dependencies:** Task 26, Task 0
**Files likely touched:**
- `src/app/(storefront)/tra-cuu-don-hang/*`, `src/lib/rate-limit.ts`
**Estimated scope:** M (4-5 files)

### Task 28: 🎨 Quản lý Khách hàng (Admin)
**Description:** Danh sách khách hàng gộp theo `phoneNormalized`, hiển thị số đơn và tổng chi tiêu (chỉ tính đơn Đã giao), trang chi tiết khách và lịch sử mua hàng.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Quản lý khách hàng & Chi tiết khách -> User approve
- [x] Tự động gộp lịch sử theo số điện thoại
- [x] Tổng chi tiêu chỉ cộng các đơn `Đã giao`
**Verification:**
- [x] Tests pass: Integration test Customer aggregation & analytics
**Dependencies:** Task 26, Task 0
**Files likely touched:**
- `src/modules/customer/*`, `src/app/(admin)/admin/khach-hang/*`
**Estimated scope:** M (4-5 files)

### Task 29: 🎨 Tài khoản khách hàng (Storefront)
**Description:** Đăng ký/đăng nhập bằng SĐT + mật khẩu, xem lịch sử mua hàng tự động liên kết các đơn cũ đã đặt bằng SĐT đó, quản lý địa chỉ nhận hàng mặc định.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Đăng ký/Đăng nhập & Hồ sơ khách -> User approve
- [x] Đăng ký tài khoản tự liên kết với các đơn hàng cũ có cùng `phoneNormalized`
- [x] Đăng nhập rồi thì Checkout tự điền thông tin
**Verification:**
- [x] Tests pass: Integration test Customer registration & account linking
**Dependencies:** Task 27, Task 0
**Files likely touched:**
- `src/app/(storefront)/tai-khoan/*`, `src/modules/customer/*`
**Estimated scope:** M (4-5 files)

## Checkpoint: Order Management & Customers (Phase 6)
- [x] Toàn bộ luồng State Machine và quản lý khách hàng pass Integration tests
- [x] UI Admin & Storefront khớp mockup Stitch

---

## Phase 7: Dashboard, Báo cáo & Hoàn thiện

- [x] Task 30: 🎨 Admin Dashboard (Tổng quan)
- [x] Task 31: 🎨 Báo cáo cơ bản (Reports)
- [x] Task 32: 🎨 Banner Management (Admin)
- [x] Task 33: 🎨 Error handling, Sentry & Observability
- [x] Task 34: ⚙️ Tối ưu hiệu năng & Caching

### Task 30: 🎨 Admin Dashboard (Tổng quan)
**Description:** Màn hình Dashboard: 4 stat cards (Doanh thu, Tổng đơn, Đơn chờ, SP sắp hết), biểu đồ doanh thu, top SP bán chạy 30 ngày, cảnh báo kho, ẩn doanh thu cho STAFF, onboarding khi chưa có data.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Admin Dashboard & Onboarding -> User approve
- [x] Doanh thu chỉ tính các đơn `Đã giao`
- [x] STAFF không nhìn thấy doanh thu và biểu đồ doanh thu
- [x] Onboarding hướng dẫn 3 bước khi shop chưa có dữ liệu
**Verification:**
- [x] Tests pass: Integration test Dashboard analytics & role filtering
**Dependencies:** Task 26, Task 0
**Files likely touched:**
- `src/app/(admin)/admin/page.tsx`, `src/components/admin/*`
**Estimated scope:** M (4-5 files)

### Task 31: 🎨 Báo cáo cơ bản (Reports)
**Description:** Trang Báo cáo chi tiết: doanh thu, tổng đơn, AOV, top sản phẩm, date range picker so sánh với kỳ trước, chỉ OWNER truy cập.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Trang Báo cáo & Date Range Picker -> User approve
- [x] So sánh % tăng giảm với kỳ trước cùng độ dài
- [x] Chặn hoàn toàn quyền truy cập của STAFF
**Verification:**
- [x] Tests pass: Integration test Report generation & OWNER-only access
**Dependencies:** Task 30, Task 0
**Files likely touched:**
- `src/app/(admin)/admin/bao-cao/*`
**Estimated scope:** M (3-4 files)

### Task 32: 🎨 Banner Management (Admin)
**Description:** CRUD Banner trang chủ: upload ảnh, tiêu đề, link, thứ tự hiển thị, hẹn giờ hiển thị (startAt - endAt), tự động ẩn khi hết hạn.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Quản lý Banner -> User approve
- [x] Banner CRUD hoạt động, tự ẩn khi hết thời gian chạy
**Verification:**
- [x] Tests pass: Integration test Banner CRUD
**Dependencies:** Task 17, Task 0
**Files likely touched:**
- `src/app/(admin)/admin/banner/*`
**Estimated scope:** S (2-3 files)

### Task 33: 🎨 Error handling, Sentry & Observability
**Description:** Tích hợp Sentry theo dõi runtime error, Error Boundaries tùy biến, trang 404 thân thiện kèm ô tìm kiếm, structured JSON logging cho các sự kiện quan trọng.
**Acceptance criteria:**
- [x] [Stitch] Sinh prompt & mockup Error boundary & Trang 404 -> User approve
- [x] Sentry ghi nhận lỗi client/server
- [x] Logs không chứa dữ liệu nhạy cảm (password, full phone)
**Verification:**
- [x] Tests pass: Tests for Logger & PII masking
**Dependencies:** Task 26, Task 0
**Files likely touched:**
- `src/app/error.tsx`, `src/app/not-found.tsx`, `src/lib/logger.ts`, `sentry.*.config.ts`
**Estimated scope:** M (4-5 files)

### Task 34: ⚙️ Tối ưu hiệu năng & Caching
**Description:** Cấu hình ISR và on-demand tag revalidation, tối ưu ảnh WebP CDN, skeleton loading chống CLS, hỗ trợ `prefers-reduced-motion`.
**Acceptance criteria:**
- [x] ISR cho trang chủ/danh mục, tag revalidation khi Admin cập nhật
- [x] Skeleton loading cho tất cả danh sách
- [x] Build thành công không lỗi TypeScript/ESLint
**Verification:**
- [x] Tests pass: `npm test` & `npm run build`
**Dependencies:** Task 20
**Files likely touched:**
- `src/lib/revalidate.ts`, `next.config.ts`
**Estimated scope:** M (3-5 files)

## Final Checkpoint: Complete System
- [x] 22 UI mockups đã duyệt trên Stitch và triển khai khớp 100%
- [x] Toàn bộ Integration Tests pass (142 tests / 25 test files)
- [x] Hệ thống hoạt động trơn tru từ Storefront đến Admin trên Mobile và Desktop
