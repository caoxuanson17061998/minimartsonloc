# Architecture — Minimart Sonloc

| Thông tin | Nội dung |
| --- | --- |
| Tên sản phẩm | Minimart Sonloc |
| Tài liệu | Kiến trúc hệ thống |
| Phiên bản | 1.1 |
| Ngày cập nhật | 18/08/2026 |
| Trạng thái | Đã duyệt |
| Tài liệu nguồn | [`docs/PRD.md`](./PRD.md) v1.0 |
| Bước kế tiếp | [`docs/design.md`](./design.md) |

> Tài liệu này mô tả **kiến trúc hệ thống**: các thành phần, ranh giới, mô hình dữ liệu và
> luồng nghiệp vụ chính. Đây **không phải** kế hoạch triển khai (thuộc `docs/plan.md`) và
> **không phải** đặc tả giao diện (thuộc `docs/design.md`).
>
> Nguyên tắc xuyên suốt: **xây kiến trúc đơn giản nhất thỏa mãn được PRD.**

---

## Mục lục

1. [Architecture Overview](#1-architecture-overview)
2. [Architecture Principles](#2-architecture-principles)
3. [System Components](#3-system-components)
4. [Application Architecture](#4-application-architecture)
5. [Domain / Business Modules](#5-domain--business-modules)
6. [Data Architecture](#6-data-architecture)
7. [Core Business Flows](#7-core-business-flows)
8. [Authentication & Authorization](#8-authentication--authorization)
9. [API / Application Boundary](#9-api--application-boundary)
10. [Security](#10-security)
11. [Error Handling](#11-error-handling)
12. [Observability](#12-observability)
13. [Scalability](#13-scalability)
14. [Trade-offs](#14-trade-offs)

---

## 1. Architecture Overview

### 1.1 Tóm tắt

Minimart Sonloc là **một ứng dụng Next.js duy nhất** (modular monolith) phục vụ đồng thời
Storefront và Admin, chạy trên Vercel, dùng PostgreSQL quản lý bởi Neon và Cloudflare R2
để lưu ảnh sản phẩm. Thanh toán online đi qua SePay theo mô hình chuyển khoản ngân hàng
đối soát bằng webhook.

Ba lý do chọn hình thái này:

- **Phạm vi là một cửa hàng duy nhất.** PRD loại bỏ marketplace, đa chi nhánh và đa kho.
  Không có ranh giới nghiệp vụ nào đủ lớn để tách thành dịch vụ riêng.
- **Tải thực tế rất nhỏ.** Vài nghìn sản phẩm và lượng đơn ở quy mô hộ kinh doanh nằm gọn
  trong khả năng của một instance Postgres nhỏ nhất.
- **Không có đội vận hành.** Chủ cửa hàng không rành công nghệ, dự án không có DevOps.
  Mọi thành phần hạ tầng đều phải là managed service.

### 1.2 Sơ đồ tổng thể

```mermaid
graph TB
    subgraph client["Thiết bị người dùng (chủ yếu là điện thoại)"]
        SF["Trình duyệt khách hàng<br/>Storefront"]
        AD["Trình duyệt chủ shop / nhân viên<br/>Admin"]
    end

    subgraph vercel["Vercel — Ứng dụng Next.js (App Router)"]
        RSC["Server Components<br/>render trang đọc"]
        SA["Server Actions<br/>xử lý mutation"]
        RH["Route Handlers<br/>webhook · upload · lookup"]
        MW["Middleware<br/>bảo vệ route theo vai trò"]
        SVC["Tầng Service<br/>toàn bộ business logic"]
    end

    subgraph data["Dữ liệu & lưu trữ"]
        PG[("Neon PostgreSQL<br/>qua Prisma")]
        R2[("Cloudflare R2<br/>ảnh sản phẩm, logo, banner")]
    end

    subgraph ext["Dịch vụ bên ngoài"]
        SEPAY["SePay<br/>VietQR + webhook đối soát"]
        SENTRY["Sentry<br/>error tracking"]
    end

    SF --> MW
    AD --> MW
    MW --> RSC
    MW --> SA
    SF --> RH
    AD --> RH

    RSC --> SVC
    SA --> SVC
    RH --> SVC
    SVC --> PG

    AD -.->|"upload trực tiếp bằng presigned URL"| R2
    SF -.->|"tải ảnh qua CDN"| R2

    SF -.->|"quét QR, chuyển khoản"| SEPAY
    SEPAY -- "webhook báo có tiền về" --> RH
    SVC --> SENTRY
```

### 1.3 Cách các thành phần giao tiếp

| Từ | Tới | Cơ chế | Dùng cho |
| --- | --- | --- | --- |
| Trình duyệt | Next.js | HTTP (RSC payload) | Hiển thị trang |
| Trình duyệt | Next.js | Server Action (POST) | Mọi thao tác ghi dữ liệu trong ứng dụng |
| Trình duyệt | Next.js | `fetch` tới Route Handler | Gợi ý tìm kiếm, kiểm tra trạng thái thanh toán |
| Trình duyệt | Cloudflare R2 | HTTP PUT với presigned URL | Tải ảnh sản phẩm lên |
| Next.js | Neon | TCP qua Prisma Client | Toàn bộ truy cập dữ liệu |
| SePay | Next.js | HTTP POST webhook | Báo giao dịch chuyển khoản thành công |

Không có hàng đợi, không có message bus, không có dịch vụ nền chạy riêng. Mọi thao tác đều
hoàn tất đồng bộ trong một request.

---

## 2. Architecture Principles

Mỗi nguyên tắc dưới đây bắt nguồn từ một ràng buộc cụ thể trong PRD, không phải nguyên tắc chung chung.

**P1 — Một cửa hàng, không phải một nền tảng.**
PRD loại bỏ marketplace và đa chi nhánh. Mô hình dữ liệu **không có `tenantId` hay `storeId`**
ở bất kỳ bảng nào. Cấu hình cửa hàng nằm trong một bảng một dòng duy nhất.

**P2 — Business logic sống ở tầng service, không nằm trong component hay route.**
Cùng một quy tắc (ví dụ tính tiền đơn hàng) được gọi từ trang checkout, từ Admin và từ
webhook thanh toán. Đặt logic ở một chỗ duy nhất là điều kiện để nó nhất quán và test được.

**P3 — Server là nguồn sự thật về tiền.**
Giá, khuyến mãi, phí vận chuyển và tổng thanh toán **luôn được tính lại ở server** ngay
trước khi tạo đơn. Client chỉ hiển thị. Đây là ranh giới an toàn quan trọng nhất của một
website bán hàng.

**P4 — Dữ liệu đơn hàng là bất biến sau khi tạo.**
PRD yêu cầu đơn cũ vẫn hiển thị đúng tên và giá tại thời điểm đặt kể cả khi sản phẩm bị xóa.
Đơn hàng lưu **bản sao (snapshot)** thông tin sản phẩm, không tham chiếu sống tới bảng sản phẩm.

**P5 — Mọi thay đổi tồn kho và trạng thái đơn đều để lại dấu vết.**
PRD yêu cầu ghi nhận thời điểm và người thực hiện. Hai bảng lịch sử chuyên dụng đáp ứng
việc này ở mức nghiệp vụ, không cần hệ thống audit log tổng quát.

**P6 — Đọc nhiều, ghi ít.**
Storefront gần như chỉ đọc. Ưu tiên Server Components và cache ở tầng trang; chỉ những
phần thực sự tương tác (giỏ hàng, bộ lọc, chọn biến thể) mới là Client Component.

**P7 — Managed service thay vì tự vận hành.**
Không tự dựng database, không tự quản lý container, không tự cấu hình TLS hay backup.
Chi phí khởi điểm phải gần 0đ và tăng theo mức sử dụng thật.

**P8 — Chỉ xây cho tải hiện tại, nhưng biết trước ngưỡng phải đổi.**
Không thêm cache layer, search engine hay worker khi chưa có bằng chứng cần. Bù lại,
mục [Scalability](#13-scalability) ghi rõ ngưỡng nào thì phải thêm gì.

---

## 3. System Components

| Thành phần | Công nghệ | Trách nhiệm | Vì sao chọn |
| --- | --- | --- | --- |
| Ứng dụng web | **Next.js (App Router) + TypeScript** | Render Storefront và Admin, chứa toàn bộ backend | Một codebase, một lần deploy, một mô hình bảo mật. Server Components hợp với Storefront nặng đọc |
| Giao diện | **Tailwind CSS + shadcn/ui** | Hệ thành phần UI | shadcn/ui là code nằm trong repo, sửa được tự do, không bị khoá vào một thư viện; đủ nền tảng cho yêu cầu mobile-first của PRD |
| Kiểm tra dữ liệu | **Zod** | Định nghĩa schema dùng chung cho client và server | Một định nghĩa duy nhất cho cả validate form lẫn validate đầu vào server |
| Truy cập dữ liệu | **Prisma ORM** | Schema, migration, truy vấn có kiểu | Type-safe end-to-end với TypeScript; migration rõ ràng; đủ mạnh cho các truy vấn của dự án |
| Cơ sở dữ liệu | **PostgreSQL trên Neon** | Toàn bộ dữ liệu nghiệp vụ | Postgres đủ cho mọi nhu cầu (quan hệ, tổng hợp báo cáo, tìm kiếm văn bản). Neon có free tier, tự động scale, có branch để test |
| Lưu trữ ảnh | **Cloudflare R2** | Ảnh sản phẩm, logo, banner | Tương thích S3, **miễn phí băng thông ra** — ảnh sản phẩm là phần traffic lớn nhất của website này |
| Xác thực | **Auth.js v5 (NextAuth)** | Đăng nhập, session, vai trò | Miễn phí, chạy ngay trong ứng dụng, hỗ trợ tốt mô hình "khách vãng lai gộp theo số điện thoại" của PRD |
| Thanh toán | **SePay** | Sinh mã VietQR, webhook báo tiền về | Không cần hồ sơ merchant phức tạp, phí thấp, phù hợp hộ kinh doanh (xem [Trade-offs](#14-trade-offs)) |
| Hosting | **Vercel** | Chạy ứng dụng, CDN, TLS, preview deployment | Hạ tầng chuẩn của Next.js; deploy bằng một lần push; không phải cấu hình gì |
| Theo dõi lỗi | **Sentry** | Ghi nhận lỗi runtime | Free tier đủ dùng; thay thế cho việc dựng hệ thống logging riêng |

### Những gì cố ý **không** đưa vào MVP

| Không dùng | Vì sao chưa cần |
| --- | --- |
| Microservices | Một cửa hàng, một đội phát triển nhỏ. Tách dịch vụ chỉ thêm chi phí vận hành và lỗi mạng |
| Message queue / Kafka | Không có tác vụ nào chạy lâu hay cần xử lý bất đồng bộ. Webhook thanh toán xử lý xong trong vài chục mili giây |
| Redis / cache tầng riêng | Tải đọc nằm gọn trong cache của Vercel và index của Postgres |
| Elasticsearch / Meilisearch | Vài nghìn sản phẩm, tìm theo tên. Postgres với `pg_trgm` là quá đủ |
| Event sourcing / CQRS | Hai bảng lịch sử chuyên dụng đã đáp ứng đủ yêu cầu truy vết của PRD |
| Kubernetes / Docker tự vận hành | Trái với nguyên tắc P7 |
| Cron job nền | PRD không có nghiệp vụ nào cần chạy định kỳ (xem ghi chú ở [§7.3](#73-thanh-toán-online-qua-sepay)) |

---

## 4. Application Architecture

### 4.1 Phân lớp

Ứng dụng có ba lớp, phụ thuộc đi theo một chiều duy nhất:

```text
Lớp giao diện          Lớp nghiệp vụ           Lớp dữ liệu
─────────────          ─────────────           ───────────
Server Component  ──►  Service               ──►  Repository ──► Prisma ──► Postgres
Server Action     ──►  (business rules,           (truy vấn thuần tuý,
Route Handler     ──►   tính toán, transaction)    không chứa quy tắc)
```

Quy tắc bắt buộc:

- **Lớp giao diện không được gọi thẳng Prisma.** Chỉ nhận đầu vào, gọi service, chuyển kết
  quả thành phản hồi hoặc UI.
- **Service không biết gì về HTTP.** Không đọc `request`, không trả về `Response`. Nhờ vậy
  cùng một service dùng được cho cả trang web lẫn webhook, và test được không cần dựng server.
- **Repository không chứa quy tắc nghiệp vụ.** Chỉ đóng gói truy vấn Prisma.
- **Kiểm tra quyền nằm ở service**, không chỉ ở middleware. Middleware chặn theo đường dẫn;
  service chặn theo hành động — lớp thứ hai này mới là lớp không thể đi vòng.

Quy tắc phân lớp này được **thực thi bằng lint**, không chỉ ghi trong tài liệu: xem
`eslint.config.mjs`. Lớp giao diện bị cấm import `@prisma/client` và `modules/*/repository`;
service bị cấm import `prisma`. Chỉ `import type` được phép, vì nó bị xóa hoàn toàn lúc biên
dịch nên không kéo Prisma vào bundle.

#### Vì sao có `runInTransaction`

Service cần transaction nhưng **không được import `prisma`**. Nếu cho phép một ngoại lệ, quy tắc
"chỉ repository chạm Prisma" trở thành thứ phải nhớ khi nào được vi phạm — và sẽ bị vi phạm.

`src/lib/transaction.ts` giải quyết bằng một hàm duy nhất: service gọi `runInTransaction`, nhận
`tx` rồi truyền xuống các hàm repository. Nhờ vậy quy tắc giữ được **tuyệt đối, không ngoại lệ**,
và ESLint chặn được thẳng tay.

Đây là cách duy nhất để những thao tác bắt buộc nguyên tử — trừ tồn kho, ghi `InventoryLog`, ghi
`OrderStatusHistory`, cập nhật `Order` — không bị tách rời (mục 7.4).

### 4.2 Tổ chức mã nguồn

Tổ chức **theo module nghiệp vụ**, không theo loại file. Khi cần sửa quy tắc về đơn hàng,
tất cả nằm trong một thư mục.

```text
src/
├── app/
│   ├── (storefront)/        # Trang khách hàng — chủ yếu Server Component
│   ├── (admin)/             # Trang quản trị — có layout và middleware riêng
│   └── api/                 # Route Handler: webhook SePay, presigned upload, gợi ý tìm kiếm
├── modules/                 # Mỗi module = một domain nghiệp vụ
│   ├── catalog/
│   ├── inventory/
│   ├── cart/
│   ├── order/
│   ├── payment/
│   ├── promotion/
│   ├── customer/
│   └── settings/
├── components/              # Thành phần UI dùng chung (gồm shadcn/ui)
├── lib/                     # Prisma client, cấu hình auth, R2 client, tiện ích chung
└── shared/                  # Kiểu dữ liệu, hằng số, định dạng tiền tệ, chuẩn hoá tiếng Việt
prisma/
└── schema.prisma
```

Mỗi module trong `modules/` chứa cùng một bộ file: `service.ts` (quy tắc nghiệp vụ),
`repository.ts` (truy vấn), `schema.ts` (Zod), `types.ts`. Chi tiết từng file thuộc phạm vi
`docs/design.md`.

### 4.3 Chọn Server Action hay Route Handler

Ranh giới rõ ràng, không dùng lẫn:

| Dùng | Khi nào | Ví dụ |
| --- | --- | --- |
| **Server Action** | Thao tác ghi phát sinh từ chính giao diện của ứng dụng | Tạo sản phẩm, xác nhận đơn, cập nhật tồn kho, đặt hàng |
| **Route Handler** | Điểm vào từ bên ngoài, hoặc cần giao thức HTTP tường minh | Webhook SePay, cấp presigned URL, gợi ý tìm kiếm (gọi liên tục khi gõ), kiểm tra trạng thái thanh toán |

### 4.4 Trạng thái giao diện được lưu ở đâu

Ba loại trạng thái phía client, mỗi loại có một chỗ lưu duy nhất:

| Trạng thái | Lưu ở đâu | Vì sao |
| --- | --- | --- |
| Bộ lọc, cách sắp xếp, trang hiện tại của danh sách sản phẩm | **Tham số trên URL** | PRD yêu cầu khi khách mở một sản phẩm rồi bấm quay lại thì bộ lọc, cách sắp xếp và vị trí cuộn phải giữ nguyên. Khi trạng thái nằm trên URL, nút quay lại của trình duyệt tự khôi phục cả ba thứ đó mà không cần viết mã. Kèm theo đó, trang lọc trở thành trang render được ở server và chia sẻ được bằng đường dẫn |
| Nội dung giỏ hàng | **`localStorage`** | Xem [§6.3](#63-những-quyết-định-dữ-liệu-quan-trọng) |
| Khoá chống tạo đơn trùng | **Bộ nhớ của trang checkout**, gửi kèm khi đặt hàng | Xem [§7.1](#71-đặt-hàng-cod) |

---

## 5. Domain / Business Modules

### 5.1 Các domain

| Domain | Trách nhiệm | Không chịu trách nhiệm |
| --- | --- | --- |
| **Catalog** | Sản phẩm, biến thể, danh mục, hình ảnh, banner, tìm kiếm, lọc, sắp xếp | Số lượng tồn (thuộc Inventory), giá sau khuyến mãi (thuộc Promotion) |
| **Inventory** | Số lượng tồn theo biến thể, nhãn tình trạng tồn kho, lịch sử thay đổi tồn | Quyết định khi nào trừ kho (do Order khởi xướng) |
| **Cart** | Giữ giỏ hàng phía client, xác thực lại giỏ ở server (còn hàng, còn hiển thị, giá hiện tại) | Lưu giỏ hàng vào database |
| **Order** | Tạo đơn, mã đơn, luồng trạng thái, lịch sử xử lý, tra cứu đơn | Xác nhận tiền đã về (thuộc Payment) |
| **Payment** | Phương thức thanh toán, sinh mã VietQR, xử lý webhook, trạng thái thanh toán | Trạng thái giao hàng |
| **Promotion** | Chương trình khuyến mãi, mã giảm giá, tính giá hiệu lực và tiền giảm | Ghi giá vào đơn (Order lưu snapshot) |
| **Customer** | Hồ sơ khách hàng gộp theo số điện thoại, lịch sử mua hàng, tài khoản tùy chọn | Xác thực đăng nhập (thuộc hạ tầng Auth) |
| **Settings** | Thông tin cửa hàng, phí ship, ngưỡng miễn phí ship, ngưỡng cảnh báo tồn, bật/tắt phương thức thanh toán, tài khoản nhân viên | — |

### 5.2 Quan hệ giữa các domain

```mermaid
graph LR
    Cart -->|"xác thực từng dòng"| Catalog
    Cart -->|"kiểm tra còn hàng"| Inventory
    Cart -->|"tính giá hiệu lực"| Promotion

    Order -->|"chốt snapshot sản phẩm"| Catalog
    Order -->|"trừ / hoàn kho"| Inventory
    Order -->|"chốt số tiền giảm"| Promotion
    Order -->|"gộp theo số điện thoại"| Customer
    Order <-->|"trạng thái thanh toán"| Payment

    Catalog -->|"đọc ngưỡng cảnh báo tồn"| Settings
    Order -->|"đọc phí ship, ngưỡng miễn phí"| Settings
    Payment -->|"đọc phương thức đang bật"| Settings
```

Ba quan hệ quan trọng nhất, cần nắm khi implement:

**Order ↔ Inventory.** Tồn kho **chỉ bị trừ khi đơn chuyển sang `Đã xác nhận`**, không phải
lúc đặt hàng — đúng theo phụ lục luồng trạng thái của PRD. Khi hủy một đơn đã xác nhận, số
lượng đã trừ được hoàn lại. Lúc tạo đơn hệ thống chỉ **kiểm tra** còn hàng chứ không giữ chỗ.
Hệ quả và cách xử lý nêu ở [§14](#14-trade-offs).

**Order ↔ Payment.** Hai trạng thái **tách rời nhau** như PRD yêu cầu: `status` là tiến trình
giao hàng, `paymentStatus` là tiền đã về hay chưa. Một đơn SePay chưa thanh toán vẫn nằm ở
`Chờ xác nhận` và khách vẫn đổi sang COD được.

**Promotion → Cart/Order.** Promotion là một hàm thuần tuý: nhận vào giỏ hàng và thời điểm,
trả ra giá hiệu lực từng dòng cùng số tiền giảm. Kết quả này được hiển thị ở giỏ hàng và
checkout, rồi **chốt cứng thành số** khi tạo đơn. Khuyến mãi kết thúc hay bị xóa về sau
không làm thay đổi đơn cũ.

### 5.3 Quy tắc nghiệp vụ dùng chung

Bốn quy tắc dưới đây được **nhiều màn hình khác nhau sử dụng**. Nếu mỗi màn hình tự định nghĩa
lại, các con số trên Dashboard, Báo cáo và trang khách hàng sẽ lệch nhau — một loại lỗi rất khó
phát hiện. Vì vậy mỗi quy tắc chỉ được cài đặt ở đúng một chỗ và được gọi lại từ mọi nơi cần.

| Quy tắc | Định nghĩa | Dùng ở |
| --- | --- | --- |
| **Doanh thu** | Tổng tiền của các đơn ở trạng thái `Đã giao`. Đơn đã hủy không được tính vào bất kỳ chỉ số nào | Dashboard, Báo cáo |
| **Tổng giá trị mua hàng của khách** | Tổng tiền các đơn `Đã giao` của khách đó. Đơn đã hủy vẫn hiện trong lịch sử nhưng không cộng vào con số này | Danh sách khách hàng, chi tiết khách hàng |
| **Sản phẩm bán chạy** | Tổng số lượng đã bán trong các đơn `Đã giao` thuộc khoảng thời gian đang xét (mặc định 30 ngày trên Storefront) | Trang chủ, sắp xếp "Bán chạy nhất", Dashboard, Báo cáo |
| **Nhãn tình trạng tồn kho** | `Hết hàng` khi tồn bằng 0; `Sắp hết hàng` khi tồn nhỏ hơn hoặc bằng `lowStockThreshold` trong Cài đặt; còn lại là `Còn hàng` | Thẻ sản phẩm, chi tiết sản phẩm, trang tồn kho, Dashboard |

Cả bốn quy tắc đều **được suy ra tại thời điểm truy vấn**, không lưu thành cột trạng thái. Nhờ đó
sản phẩm tự chuyển giữa còn hàng và hết hàng khi tồn kho thay đổi, và việc chủ shop đổi ngưỡng
cảnh báo trong Cài đặt có hiệu lực ngay — đúng yêu cầu PRD, không cần bất kỳ thao tác cập nhật
hàng loạt nào.

---

## 6. Data Architecture

### 6.1 Sơ đồ quan hệ thực thể

```mermaid
erDiagram
    User ||--o| Customer : "liên kết theo SĐT"
    Customer ||--o{ Order : "đặt"

    Category ||--o{ Product : "chứa"
    Product ||--o{ ProductImage : "có"
    Product ||--o{ ProductVariant : "có"
    ProductVariant ||--o{ InventoryLog : "ghi nhận"

    Order ||--|{ OrderItem : "gồm"
    Order ||--o{ OrderStatusHistory : "ghi nhận"
    Order ||--o{ PaymentTransaction : "đối soát"
    Order }o--o| Promotion : "áp dụng mã"

    Promotion ||--o{ PromotionTarget : "giới hạn phạm vi"
    PromotionTarget }o--o| Product : "theo sản phẩm"
    PromotionTarget }o--o| Category : "theo danh mục"

    ProductVariant }o--o| OrderItem : "tham chiếu mềm"

    StoreSettings {
        int id "luôn = 1"
        string storeName
        int shippingFee
        int freeShippingThreshold
        int lowStockThreshold
        bool codEnabled
        bool sepayEnabled
    }
```

### 6.2 Mô tả các entity

Ghi chú chung: **mọi số tiền lưu bằng số nguyên, đơn vị đồng** (VNĐ không có phần thập phân).
Cách này loại bỏ hoàn toàn sai số dấu phẩy động và các vấn đề khi cộng dồn tiền.

#### Nhóm tài khoản và khách hàng

| Entity | Các trường chính | Ghi chú |
| --- | --- | --- |
| **User** | `id`, `email`, `phone`, `passwordHash`, `name`, `role`, `status`, `createdAt` | `role`: `OWNER` / `STAFF` / `CUSTOMER`. Chủ shop và nhân viên đăng nhập bằng email; khách hàng đăng nhập bằng số điện thoại. `status` cho phép tạm khóa tài khoản nhân viên |
| **Customer** | `id`, `phoneNormalized` (unique), `name`, `lastAddress`, `userId` (nullable), `createdAt` | **Trung tâm của mô hình khách hàng.** Tồn tại cho cả khách vãng lai. `userId` chỉ được gán khi khách chủ động đăng ký tài khoản bằng chính số điện thoại đó — đây là cơ chế đáp ứng yêu cầu "đơn đặt ở chế độ khách vãng lai xuất hiện trong lịch sử sau khi đăng ký" |

#### Nhóm danh mục sản phẩm

| Entity | Các trường chính | Ghi chú |
| --- | --- | --- |
| **Category** | `id`, `name` (unique), `slug`, `imageUrl`, `sortOrder`, `isVisible` | Cấu trúc **phẳng một cấp**, đúng với 8 nhóm hàng trong PRD. `sortOrder` điều khiển thứ tự trên Storefront |
| **Product** | `id`, `name`, `nameNormalized`, `slug`, `categoryId`, `description`, `specs`, `isVisible`, `variantAttributeName`, `minPrice`, `totalStock`, `createdAt` | `variantAttributeName` là tên thuộc tính biến thể ("Dung tích", "Màu"), `null` với sản phẩm không có biến thể. `minPrice` và `totalStock` là **giá trị dẫn xuất được lưu sẵn** (xem §6.4) |
| **ProductImage** | `id`, `productId`, `url`, `sortOrder` | Ảnh có `sortOrder` nhỏ nhất là ảnh đại diện — đổi ảnh đại diện chính là đổi thứ tự, không cần cột riêng |
| **ProductVariant** | `id`, `productId`, `optionValue`, `price`, `salePrice`, `stockQty`, `isDefault` | **Giá và tồn kho luôn nằm ở biến thể, không nằm ở sản phẩm.** Sản phẩm không có biến thể vẫn có đúng một biến thể mặc định (`isDefault = true`, `optionValue = null`) được ẩn khỏi giao diện |
| **Banner** | `id`, `imageUrl`, `title`, `linkUrl`, `sortOrder`, `startAt`, `endAt`, `isActive` | Chỉ hiển thị banner đang trong khoảng thời gian áp dụng và đang bật |

#### Nhóm đơn hàng

| Entity | Các trường chính | Ghi chú |
| --- | --- | --- |
| **Order** | `id`, `code` (unique), `customerId`, `recipientName`, `phone`, `phoneNormalized`, `address`, `note`, `subtotal`, `shippingFee`, `discountAmount`, `total`, `paymentMethod`, `paymentStatus`, `status`, `couponCode`, `cancelReason`, `createdAt` | Thông tin nhận hàng được **sao chép vào đơn**, không tham chiếu tới `Customer` — khách đổi địa chỉ về sau không làm sai lệch đơn cũ. `status` và `paymentStatus` độc lập |
| **OrderItem** | `id`, `orderId`, `variantId` (nullable), `productName`, `variantLabel`, `imageUrl`, `unitPrice`, `quantity`, `lineTotal` | **Snapshot hoàn toàn.** `variantId` chỉ là tham chiếu mềm để tiện thống kê, được đặt `null` khi sản phẩm bị xóa; đơn vẫn hiển thị đầy đủ nhờ các trường đã sao chép |
| **OrderStatusHistory** | `id`, `orderId`, `fromStatus`, `toStatus`, `actorUserId`, `actorType`, `note`, `createdAt` | `actorType`: `OWNER` / `STAFF` / `CUSTOMER` / `SYSTEM`. Hiển thị trực tiếp trong trang chi tiết đơn ở Admin |
| **PaymentTransaction** | `id`, `orderId`, `provider`, `providerRefId` (unique), `amount`, `status`, `rawPayload`, `createdAt` | Ràng buộc unique trên `providerRefId` là cơ chế **chống xử lý trùng webhook**. `rawPayload` giữ nguyên nội dung SePay gửi sang để đối soát khi có tranh chấp |

#### Nhóm khuyến mãi và cấu hình

| Entity | Các trường chính | Ghi chú |
| --- | --- | --- |
| **Promotion** | `id`, `name`, `discountType`, `discountValue`, `scope`, `couponCode`, `minOrderValue`, `maxUses`, `usedCount`, `startAt`, `endAt`, `isActive` | `discountType`: `PERCENT` / `FIXED`. `scope`: `PRODUCT` / `CATEGORY` / `ORDER`. Trạng thái Sắp diễn ra / Đang chạy / Đã kết thúc **được suy ra từ thời gian**, không lưu thành cột |
| **PromotionTarget** | `id`, `promotionId`, `productId`, `categoryId` | Chỉ tồn tại với `scope` là `PRODUCT` hoặc `CATEGORY` |
| **InventoryLog** | `id`, `variantId`, `beforeQty`, `changeQty`, `afterQty`, `reason`, `orderId`, `actorUserId`, `createdAt` | `reason`: `MANUAL` / `ORDER_CONFIRMED` / `ORDER_CANCELLED`. Đáp ứng yêu cầu "mọi lần thay đổi tồn kho đều được ghi nhận" |
| **StoreSettings** | `id` (luôn bằng 1), `storeName`, `logoUrl`, `phone`, `address`, `openingHours`, `shippingFee`, `freeShippingThreshold`, `lowStockThreshold`, `codEnabled`, `sepayEnabled`, `shippingPolicy`, `returnPolicy` | **Bảng một dòng.** Đơn giản hơn hẳn mô hình key-value và cho phép đọc toàn bộ cấu hình bằng một truy vấn |

### 6.3 Những quyết định dữ liệu quan trọng

**Giỏ hàng không có bảng trong database.** PRD chỉ yêu cầu giỏ hàng được giữ lại khi khách
đóng trình duyệt và quay lại **trên cùng thiết bị** — `localStorage` đáp ứng đúng yêu cầu đó.
Giỏ hàng lưu ở client chỉ gồm `variantId` và số lượng; **giá và tình trạng còn hàng luôn được
lấy lại từ server** mỗi lần hiển thị giỏ. Nhờ vậy không có dữ liệu giá cũ nào tồn tại ở client,
và yêu cầu "báo cho khách biết khi giá đã thay đổi" trở thành hệ quả tự nhiên của thiết kế.

**Biến thể mặc định ẩn.** Việc buộc mọi sản phẩm đều có ít nhất một `ProductVariant` khiến giá
và tồn kho chỉ nằm ở đúng một chỗ. Nếu để giá vừa có thể ở sản phẩm vừa có thể ở biến thể, mọi
truy vấn về giá và tồn kho đều phải phân nhánh, và mọi chỗ quên phân nhánh đều là một lỗi. Cái
giá phải trả là giao diện phải ẩn biến thể mặc định đi — một quy ước ở tầng hiển thị, rẻ hơn
nhiều so với việc nhân đôi đường đi của dữ liệu.

**Tìm kiếm không dấu.** Cột `nameNormalized` lưu tên sản phẩm đã hạ chữ thường và bỏ dấu tiếng
Việt, được tính ở tầng ứng dụng mỗi khi lưu sản phẩm. Truy vấn tìm kiếm chuẩn hoá từ khoá theo
đúng cách rồi so khớp trên cột này, với index GIN `pg_trgm` để `ILIKE '%...%'` vẫn nhanh. Không
cần công cụ tìm kiếm riêng.

**Khách vãng lai gộp theo số điện thoại chuẩn hoá.** Số điện thoại được chuẩn hoá về một dạng
duy nhất trước khi lưu (bỏ khoảng trắng và dấu chấm, quy `+84` về `0`). Mọi việc tra cứu đơn,
gộp lịch sử mua hàng và liên kết tài khoản đều dựa trên `phoneNormalized`, không dựa trên chuỗi
người dùng gõ vào.

**Mã đơn hàng dễ đọc qua điện thoại.** Định dạng `SL` + ngày + số thứ tự trong ngày
(ví dụ `SL260817-014`). Khách hàng phải đọc mã này qua điện thoại và gõ lại khi tra cứu, nên mã
phải ngắn và không nhập nhằng — UUID không dùng được cho mục đích này. Số thứ tự trong ngày sinh
ra từ một sequence của Postgres bên trong cùng transaction tạo đơn.

### 6.4 Giá trị dẫn xuất được lưu sẵn

`Product.minPrice` và `Product.totalStock` là dữ liệu trùng lặp có chủ đích, được cập nhật
**trong cùng transaction** với mọi thay đổi biến thể. Lý do:

- Danh sách sản phẩm phải sắp xếp theo giá và phải **luôn đẩy sản phẩm hết hàng xuống cuối**
  (yêu cầu của PRD). Nếu không lưu sẵn, mỗi lần phân trang đều phải tổng hợp qua bảng biến thể
  rồi mới sắp xếp được — đây chính là loại truy vấn chậm dần theo số lượng sản phẩm.
- Đổi lại, mọi thao tác ghi lên biến thể **bắt buộc** phải đi qua service của Inventory hoặc
  Catalog để hai cột này không bị lệch. Đây là ràng buộc phải được tôn trọng khi implement.

### 6.5 Quy tắc tính giá hiệu lực

Một sản phẩm có thể vừa có giá khuyến mãi nhập tay ở biến thể, vừa nằm trong một chương trình
khuyến mãi. Quy tắc chốt:

1. Giá cơ sở là `ProductVariant.price`.
2. Nếu có `salePrice`, giá sau bước này là `salePrice`.
3. Nếu sản phẩm hoặc danh mục của nó thuộc một chương trình đang chạy, tính thêm giá theo
   chương trình đó, **áp trên giá cơ sở ở bước 1**.
4. **Giá hiệu lực là giá thấp nhất trong các mức trên.** Khuyến mãi không bao giờ cộng dồn.
5. Giá gốc gạch ngang hiển thị trên Storefront luôn là `price` ở bước 1.
6. Mã giảm giá (`scope = ORDER`) áp lên tổng tiền hàng ở bước cuối, **mỗi đơn tối đa một mã**,
   và số tiền giảm không bao giờ vượt quá tổng tiền hàng.

---

## 7. Core Business Flows

### 7.1 Đặt hàng COD

```mermaid
sequenceDiagram
    participant KH as Khách hàng
    participant App as Next.js (Server Action)
    participant SVC as Order Service
    participant DB as PostgreSQL

    KH->>App: Bấm "Đặt hàng" (kèm khoá chống trùng)
    App->>SVC: createOrder(thông tin nhận hàng, giỏ hàng, mã giảm giá)
    SVC->>DB: BEGIN TRANSACTION
    SVC->>DB: Đọc lại biến thể — giá, tồn kho, trạng thái hiển thị
    alt Có sản phẩm hết hàng hoặc đã bị ẩn
        SVC->>DB: ROLLBACK
        SVC-->>KH: Báo đích danh sản phẩm có vấn đề, không tạo đơn
    else Tất cả hợp lệ
        SVC->>SVC: Tính lại tiền hàng, khuyến mãi, phí ship, tổng thanh toán
        SVC->>DB: Tìm hoặc tạo Customer theo số điện thoại chuẩn hoá
        SVC->>DB: Tạo Order + OrderItem (snapshot) + OrderStatusHistory
        SVC->>DB: COMMIT
        SVC-->>KH: Trả mã đơn, chuyển tới màn hình đặt hàng thành công
        KH->>KH: Xoá giỏ hàng ở localStorage
    end
```

Điểm cần lưu ý khi implement:

- **Tồn kho chưa bị trừ ở bước này.** Đơn nằm ở `Chờ xác nhận`, tồn kho chỉ giảm khi chủ shop
  xác nhận đơn — đúng theo phụ lục của PRD.
- **Chống tạo đơn trùng bằng hai lớp:** nút bị vô hiệu hoá ngay sau lần bấm đầu tiên (lớp giao
  diện), và mỗi lần mở trang checkout sinh ra một khoá ngẫu nhiên gửi kèm request, server từ
  chối nếu khoá đó đã được dùng (lớp server — lớp này mới thực sự bảo đảm).
- **Toàn bộ số tiền được tính lại ở server.** Con số client gửi lên chỉ dùng để đối chiếu và
  cảnh báo nếu lệch, không bao giờ được dùng để ghi vào đơn.

### 7.2 Xác thực giỏ hàng trước khi hiển thị

Mỗi lần mở giỏ hàng hoặc trang checkout, server nhận danh sách `variantId` + số lượng từ client
và trả về trạng thái thật của từng dòng:

| Tình huống phát hiện | Hành vi |
| --- | --- |
| Biến thể đã bị xóa, sản phẩm bị ẩn, hoặc danh mục bị ẩn | Đánh dấu dòng không khả dụng, không tính vào tổng tiền, chặn đặt hàng cho tới khi khách xóa dòng đó |
| Tồn kho bằng 0 | Như trên |
| Tồn kho nhỏ hơn số lượng trong giỏ | Hạ số lượng xuống mức tối đa còn lại và báo rõ cho khách |
| Giá đã thay đổi so với lần khách xem trước | Hiển thị giá mới kèm thông báo |

Cùng một hàm xác thực này được gọi lại lần nữa bên trong transaction tạo đơn — lần đầu để hiển
thị, lần sau để bảo đảm.

### 7.3 Thanh toán online qua SePay

SePay hoạt động theo mô hình **đối soát chuyển khoản ngân hàng**, không phải cổng redirect
truyền thống: hệ thống sinh ra mã VietQR với nội dung chuyển khoản là mã đơn hàng, khách quét mã
và chuyển tiền, SePay phát hiện giao dịch về tài khoản ngân hàng của cửa hàng rồi gọi webhook.

```mermaid
sequenceDiagram
    participant KH as Khách hàng
    participant App as Next.js
    participant DB as PostgreSQL
    participant SP as SePay

    KH->>App: Đặt hàng, chọn thanh toán online
    App->>DB: Tạo Order (status=Chờ xác nhận, paymentStatus=Chưa thanh toán)
    App-->>KH: Trang thanh toán — mã VietQR, số tiền, nội dung = mã đơn
    KH->>SP: Quét mã và chuyển khoản qua app ngân hàng

    loop Mỗi vài giây, tối đa vài phút
        KH->>App: Hỏi trạng thái thanh toán của đơn
        App-->>KH: Chưa thanh toán
    end

    SP->>App: POST webhook (có xác thực bằng API key)
    App->>App: Kiểm tra chữ ký, đọc mã đơn từ nội dung chuyển khoản
    App->>DB: Đã có PaymentTransaction với mã giao dịch này chưa?
    alt Đã tồn tại
        App-->>SP: 200 OK — bỏ qua, đã xử lý rồi
    else Chưa tồn tại
        App->>DB: TRANSACTION — ghi PaymentTransaction, đặt paymentStatus=Đã thanh toán
        App-->>SP: 200 OK
    end

    KH->>App: Lần hỏi tiếp theo
    App-->>KH: Đã thanh toán — chuyển sang màn hình đặt hàng thành công
```

Các tình huống phải xử lý:

- **Khách bỏ dở giữa chừng.** Đơn **vẫn được giữ nguyên** ở `Chờ xác nhận` với trạng thái chưa
  thanh toán, đúng yêu cầu PRD. Khách quay lại trang thanh toán bằng liên kết tra cứu đơn để
  chuyển khoản tiếp, hoặc đổi sang COD. **Không có cơ chế tự động hủy đơn quá hạn** — thêm nó
  vào sẽ mâu thuẫn với yêu cầu của PRD, nên MVP không cần bất kỳ tác vụ nền nào.
- **Webhook gửi trùng.** Ràng buộc unique trên `PaymentTransaction.providerRefId` xử lý triệt
  để: lần thứ hai sẽ vi phạm ràng buộc và được bỏ qua trong im lặng, vẫn trả về `200`.
- **Số tiền chuyển không khớp.** Vẫn ghi nhận `PaymentTransaction` nhưng **không** đánh dấu đã
  thanh toán; đơn được gắn cờ để chủ shop tự xử lý. Không tự động quyết định thay con người
  trong trường hợp liên quan tới tiền.
- **Webhook về trước khi khách kịp nhìn thấy màn hình thanh toán.** Không sao — trạng thái nằm
  ở database, việc hỏi trạng thái sẽ trả về kết quả đúng ở lần hỏi kế tiếp.

### 7.4 Chuyển trạng thái đơn và tác động lên tồn kho

```mermaid
stateDiagram-v2
    [*] --> ChoXacNhan: Khách đặt hàng
    ChoXacNhan --> DaXacNhan: Chủ shop xác nhận<br/><b>trừ tồn kho</b>
    DaXacNhan --> DangGiao: Bắt đầu giao
    DangGiao --> DaGiao: Khách nhận hàng<br/><b>tính vào doanh thu</b>

    ChoXacNhan --> DaHuy: Hủy (không đụng tồn kho)
    DaXacNhan --> DaHuy: Hủy — <b>hoàn tồn kho</b>
    DangGiao --> DaHuy: Hủy — <b>hoàn tồn kho</b>

    DaGiao --> [*]
    DaHuy --> [*]
```

Quy tắc thực thi ở tầng service, không phụ thuộc giao diện:

- Chỉ cho phép chuyển đúng một bước tiến, không nhảy cóc, không quay lui.
- `Đã giao` và `Đã hủy` là trạng thái kết thúc.
- Khách hàng chỉ tự hủy được khi đơn còn ở `Chờ xác nhận`.
- Việc xác nhận và hủy đơn diễn ra trong **một transaction** bao gồm: cập nhật `Order`, cập nhật
  `ProductVariant.stockQty`, cập nhật `Product.totalStock`, ghi `InventoryLog`, ghi
  `OrderStatusHistory`. Không được tách rời — nếu tách, một lỗi giữa chừng sẽ làm tồn kho sai
  vĩnh viễn.
- Khi xác nhận đơn mà tồn kho **hiện tại** không còn đủ (do đã bán hết cho đơn khác), thao tác
  bị chặn kèm thông báo nêu đích danh sản phẩm thiếu; chủ shop chọn nhập thêm hàng hoặc hủy đơn.

### 7.5 Áp dụng khuyến mãi

```mermaid
graph TD
    A["Giỏ hàng: các dòng variantId + số lượng"] --> B["Đọc các chương trình đang chạy<br/>(số lượng nhỏ, đọc một lần cho cả giỏ)"]
    B --> C["Với từng dòng: tính giá hiệu lực<br/>theo quy tắc lấy mức thấp nhất (§6.5)"]
    C --> D["Tạm tính = tổng thành tiền các dòng"]
    D --> E{"Khách có nhập<br/>mã giảm giá?"}
    E -->|Không| G
    E -->|Có| F{"Mã hợp lệ, còn hạn,<br/>còn lượt, đủ đơn tối thiểu?"}
    F -->|Không| F2["Báo rõ lý do từ chối<br/>— đơn vẫn đặt được bình thường"]
    F -->|Có| F3["Tính tiền giảm,<br/>giới hạn không vượt quá tạm tính"]
    F2 --> G
    F3 --> G
    G["Phí ship: lấy từ Cài đặt,<br/>bằng 0 nếu đạt ngưỡng miễn phí"] --> H["Tổng thanh toán = tạm tính − giảm giá + phí ship<br/>(không bao giờ âm)"]
```

Số lượt sử dụng của mã giảm giá (`usedCount`) được tăng **bên trong transaction tạo đơn**, không
phải lúc khách bấm "Áp dụng mã" — nếu tăng sớm, những khách nhập mã rồi bỏ đi sẽ ăn hết lượt.

### 7.6 Tải ảnh sản phẩm

```mermaid
sequenceDiagram
    participant AD as Admin (điện thoại)
    participant App as Next.js
    participant R2 as Cloudflare R2

    AD->>AD: Chọn ảnh từ thư viện hoặc chụp mới
    AD->>AD: Thu nhỏ và nén ảnh ngay trên trình duyệt
    AD->>App: Xin quyền tải lên (tên file, loại, dung lượng)
    App->>App: Kiểm tra đăng nhập, định dạng và dung lượng cho phép
    App-->>AD: Trả presigned URL có hạn dùng ngắn
    AD->>R2: PUT thẳng file lên R2
    R2-->>AD: 200 OK
    AD->>App: Lưu đường dẫn ảnh vào sản phẩm
```

Hai lý do cho thiết kế này: ảnh **không đi qua server ứng dụng** nên không chạm giới hạn dung
lượng request của Vercel và không tốn thời gian chạy hàm; ảnh chụp bằng điện thoại thường nặng
vài MB nên việc **nén ngay trên trình duyệt trước khi tải lên** là cách nhanh nhất để cải thiện
trải nghiệm của chủ shop trên mạng di động. Ảnh sai định dạng hoặc quá dung lượng bị loại riêng
lẻ, các ảnh hợp lệ còn lại vẫn được giữ — đúng yêu cầu PRD.

---

## 8. Authentication & Authorization

### 8.1 Ba vai trò

| Vai trò | Cách đăng nhập | Phạm vi |
| --- | --- | --- |
| `OWNER` | Email + mật khẩu | Toàn bộ Admin |
| `STAFF` | Email + mật khẩu | Admin trừ Báo cáo, Cài đặt và các chỉ số doanh thu trên Dashboard |
| `CUSTOMER` | Số điện thoại + mật khẩu | Chỉ dữ liệu của chính mình trên Storefront |

Chỉ có ba vai trò cố định, **không có hệ thống permission động**. PRD xếp "phân quyền nhiều tầng"
vào phạm vi không làm, và ba vai trò này phủ đủ mọi yêu cầu đã nêu.

Tài khoản `OWNER` được tạo bằng script khởi tạo lần đầu, không có màn hình đăng ký công khai cho
Admin. Tài khoản `STAFF` do `OWNER` tạo trong Cài đặt.

### 8.2 Ma trận quyền

Cột `Capability` là **tên hằng trong mã nguồn** (`src/shared/permissions.ts`). Bảng này là nguồn
sự thật duy nhất cho ánh xạ giữa tên hằng và khu vực nó bảo vệ — code chỉ trỏ về đây, không chép
lại danh sách khu vực.

| Khu vực | Capability | OWNER | STAFF | CUSTOMER | Khách vãng lai |
| --- | --- | :---: | :---: | :---: | :---: |
| Duyệt sản phẩm, tìm kiếm, giỏ hàng, đặt hàng | — | ✓ | ✓ | ✓ | ✓ |
| Tra cứu đơn bằng mã đơn + số điện thoại | — | ✓ | ✓ | ✓ | ✓ |
| Xem lịch sử mua hàng của chính mình | — | — | — | ✓ | — |
| Dashboard (không gồm doanh thu) | `XEM_DASHBOARD` | ✓ | ✓ | — | — |
| Chỉ số và biểu đồ doanh thu | `XEM_DOANH_THU` | ✓ | — | — | — |
| Sản phẩm, Danh mục, Tồn kho, Đơn hàng, Khách hàng, Khuyến mãi | `QUAN_TRI_CHUNG` | ✓ | ✓ | — | — |
| Báo cáo | `XEM_BAO_CAO` | ✓ | — | — | — |
| Cài đặt cửa hàng và quản lý nhân viên | `QUAN_LY_CAI_DAT` | ✓ | — | — | — |

### 8.3 Thực thi ở hai lớp

**Lớp một — Middleware.** Chặn theo đường dẫn: `/admin/**` yêu cầu `OWNER` hoặc `STAFF`;
`/admin/bao-cao/**` và `/admin/cai-dat/**` yêu cầu `OWNER`. Đây là lớp cho trải nghiệm — chuyển
hướng sớm, không hiển thị màn hình mà người dùng không có quyền vào.

**Lớp hai — Service.** Mọi service thực hiện thao tác cần quyền đều **tự kiểm tra vai trò từ
session ở đầu hàm**. Đây mới là lớp bảo mật thật. Middleware bảo vệ trang; service bảo vệ hành
động. Chỉ có middleware là không đủ, vì Server Action là một điểm vào HTTP độc lập với đường dẫn
trang mà nó được gọi từ đó.

Ngoài ra, mọi truy vấn dữ liệu doanh thu ở tầng service đều kiểm tra vai trò `OWNER` trước khi
chạy, thay vì chỉ ẩn con số ở giao diện.

#### Vì sao cấu hình Auth bị tách làm hai file

`src/lib/auth.config.ts` chỉ chứa callback, `src/lib/auth.ts` chứa provider Credentials.

Lý do là **middleware chạy ở edge runtime và không nạp được Prisma**. Middleware phải import
`authConfig` — bản không có provider — chứ không phải `auth.ts`. Gộp hai file lại thì middleware
kéo Prisma vào bundle edge và build hỏng, với thông báo lỗi không chỉ ra nguyên nhân.

#### `getCurrentActor` kiểm tra lại database, không chỉ tin JWT

`src/lib/actor.ts` đọc lại trạng thái tài khoản từ database ở mỗi lần điều hướng, thay vì tin vào
JWT. Nhờ vậy tài khoản bị tạm khóa hoặc bị xóa mất quyền vào Admin **ngay ở lần điều hướng kế
tiếp**, không phải chờ phiên hết hạn.

Hai hệ quả phải giữ nguyên khi sửa file này:

- **Mất database thì tin vào phiên**, không chặn. Đây là đánh đổi có ý thức: chặn sẽ khóa luôn
  người hợp lệ đúng lúc không còn màn hình nào để chẩn đoán.
- **Tài khoản bị khóa KHÔNG được `redirect()` về trang đăng nhập.** Middleware thấy JWT vẫn hợp lệ
  nên sẽ đẩy ngược về `/admin`, thành vòng lặp vô hạn. Phải hiển thị màn hình giải thích kèm nút
  Đăng xuất — đăng xuất mới là việc xóa được cookie phiên.

### 8.4 Tra cứu đơn của khách vãng lai

Đây là điểm vào không cần đăng nhập nhưng lại trả về dữ liệu cá nhân, nên cần thiết kế cẩn thận:

- Yêu cầu **đồng thời** mã đơn và số điện thoại; so khớp trên `phoneNormalized`.
- Sai bất kỳ điều kiện nào đều trả về **cùng một thông báo chung** "Không tìm thấy đơn hàng phù
  hợp", không tiết lộ mã đơn nào tồn tại.
- **Giới hạn số lần thử theo địa chỉ IP.** Mã đơn có định dạng đoán được, nên nếu không giới hạn
  thì việc dò theo số điện thoại là khả thi. Giới hạn được lưu bằng một bảng đếm trong Postgres —
  đủ dùng ở quy mô này và không phải thêm Redis.

---

## 9. API / Application Boundary

Phần này liệt kê các nhóm use case, **không mô tả chữ ký hàm hay đường dẫn cụ thể** — những chi
tiết đó thuộc `docs/design.md`.

### 9.1 Storefront — đọc dữ liệu (Server Component)

| Nhóm | Use case |
| --- | --- |
| Trang chủ | Lấy banner đang chạy, danh mục đang hiện, sản phẩm nổi bật, bán chạy 30 ngày, sản phẩm mới |
| Danh sách sản phẩm | Lấy sản phẩm theo danh mục hoặc từ khoá, kèm lọc (khoảng giá, còn hàng, đang khuyến mãi), sắp xếp và phân trang |
| Chi tiết sản phẩm | Lấy sản phẩm kèm ảnh, biến thể, giá hiệu lực, tình trạng tồn và danh sách sản phẩm liên quan |
| Nội dung cửa hàng | Lấy thông tin cửa hàng, chính sách giao hàng và đổi trả |

### 9.2 Storefront — ghi dữ liệu (Server Action)

| Nhóm | Use case |
| --- | --- |
| Giỏ hàng | Xác thực lại giỏ hàng và tính tiền |
| Khuyến mãi | Kiểm tra và áp dụng mã giảm giá |
| Đặt hàng | Tạo đơn (COD hoặc SePay) |
| Đơn hàng | Tra cứu đơn bằng mã + số điện thoại; khách tự hủy đơn ở trạng thái `Chờ xác nhận`; chuyển đơn SePay chưa thanh toán sang COD |
| Tài khoản | Đăng ký, đăng nhập, xem lịch sử mua hàng, cập nhật thông tin cá nhân |

### 9.3 Admin (Server Action)

| Domain | Use case |
| --- | --- |
| Catalog | Tạo / sửa / xóa / ẩn hiện sản phẩm; quản lý ảnh và thứ tự ảnh; cấu hình biến thể; tạo / sửa / xóa / sắp xếp / ẩn hiện danh mục; quản lý banner |
| Inventory | Cập nhật tồn kho theo biến thể; xem lịch sử thay đổi tồn |
| Order | Danh sách đơn có tìm kiếm và lọc; chi tiết đơn; chuyển trạng thái; hủy đơn kèm lý do |
| Customer | Danh sách khách hàng có tìm kiếm và sắp xếp; chi tiết khách hàng kèm lịch sử đơn |
| Promotion | Tạo / sửa / xóa / bật tắt chương trình và mã giảm giá |
| Reporting | Số liệu Dashboard theo khoảng thời gian; báo cáo doanh thu, số đơn, giá trị trung bình, sản phẩm bán chạy |
| Settings | Đọc và cập nhật cấu hình cửa hàng; thêm / khóa / xóa tài khoản nhân viên |

### 9.4 Route Handler

| Đường dẫn (định hướng) | Ai gọi | Mục đích |
| --- | --- | --- |
| `POST /api/webhooks/sepay` | SePay | Nhận thông báo giao dịch, xác thực và đối soát |
| `POST /api/uploads/presign` | Admin | Cấp presigned URL để tải ảnh lên R2 |
| `GET /api/search/suggest` | Storefront | Gợi ý tìm kiếm khi khách đang gõ |
| `GET /api/orders/{code}/payment-status` | Trang thanh toán | Hỏi trạng thái thanh toán trong lúc chờ webhook |

---

## 10. Security

Chỉ tập trung vào các rủi ro thực sự tồn tại với hệ thống này.

| Rủi ro | Mức độ | Biện pháp |
| --- | --- | --- |
| **Client sửa giá hoặc tổng tiền trước khi gửi lên** | Nghiêm trọng | Server đọc lại giá từ database và tính lại toàn bộ số tiền trước khi tạo đơn. Số tiền client gửi lên chỉ dùng để đối chiếu |
| **Webhook thanh toán bị giả mạo** | Nghiêm trọng | Xác thực API key trong header của SePay; đối chiếu số tiền với tổng của đơn; ghi `PaymentTransaction` với `providerRefId` unique để chống phát lại |
| **Dò đơn hàng của người khác qua trang tra cứu** | Cao | Bắt buộc đủ mã đơn + số điện thoại; thông báo lỗi chung; giới hạn số lần thử theo IP |
| **Khách hàng đã đăng nhập xem đơn của người khác** | Cao | Mọi truy vấn đơn của khách đều lọc theo `customerId` lấy từ session, không bao giờ lấy từ tham số client gửi lên |
| **Nhân viên xem được doanh thu** | Trung bình | Kiểm tra vai trò `OWNER` ở tầng service trước khi chạy truy vấn doanh thu, không chỉ ẩn ở giao diện |
| **Tải lên file độc hại** | Trung bình | Chỉ chấp nhận các định dạng ảnh cho phép, giới hạn dung lượng, kiểm tra ở bước cấp presigned URL; R2 phục vụ file từ tên miền riêng nên script tải lên không chạy trong ngữ cảnh của ứng dụng |
| **Dò mật khẩu tài khoản Admin** | Trung bình | Hash mật khẩu bằng bcrypt/argon2; giới hạn số lần đăng nhập sai theo IP và theo tài khoản |
| **Lộ khóa bí mật** | Trung bình | Toàn bộ khóa nằm trong biến môi trường của Vercel, không có file `.env` nào được commit. Khóa R2 chỉ tồn tại ở server |
| **SQL Injection** | Thấp | Prisma tham số hoá mọi truy vấn. Nếu có chỗ nào dùng raw SQL, bắt buộc dùng tham số |
| **XSS qua mô tả sản phẩm** | Thấp | React tự escape. Nếu về sau cho phép mô tả có định dạng HTML, phải lọc bằng thư viện sanitize |
| **CSRF** | Thấp | Server Action của Next.js đã có sẵn cơ chế chống CSRF; cookie session dùng `httpOnly` + `sameSite` |

Hai điều **không** làm ở MVP vì chi phí lớn hơn lợi ích ở quy mô này: mã hoá dữ liệu ở tầng ứng
dụng (Neon đã mã hoá dữ liệu lưu trữ), và hệ thống audit log tổng quát (hai bảng lịch sử nghiệp
vụ đã đủ theo yêu cầu PRD).

---

## 11. Error Handling

### 11.1 Phân loại lỗi

| Loại | Nguồn gốc | Cách xử lý | Người dùng thấy gì |
| --- | --- | --- | --- |
| **Lỗi nhập liệu** | Dữ liệu không hợp lệ từ form | Zod validate ở cả client và server | Thông báo ngay dưới ô nhập, nói rõ cần sửa gì |
| **Lỗi nghiệp vụ** | Quy tắc kinh doanh không cho phép | Ném lỗi có mã và thông điệp tiếng Việt từ tầng service | Thông báo cụ thể kèm hành động tiếp theo |
| **Lỗi hạ tầng** | Database, mạng, hết thời gian chờ | Ghi log đầy đủ, báo cáo Sentry | Thông báo chung + nút thử lại |
| **Lỗi bên thứ ba** | SePay, R2 | Thử lại nếu an toàn, ghi log, không để hỏng luồng chính | Thông báo phù hợp ngữ cảnh, luôn kèm lối đi tiếp |
| **Lỗi lập trình** | Bug | Sentry cảnh báo | Trang lỗi chung, không lộ chi tiết kỹ thuật |

### 11.2 Lỗi nghiệp vụ

Toàn bộ lỗi nghiệp vụ dùng một kiểu lỗi thống nhất gồm **mã lỗi** (để mã nguồn xử lý) và **thông
điệp tiếng Việt đời thường** (để hiển thị). PRD yêu cầu không bao giờ hiển thị mã lỗi kỹ thuật
cho người dùng, nên thông điệp phải được viết sẵn ngay tại chỗ ném lỗi, không sinh tự động.

Một vài lỗi nghiệp vụ tiêu biểu và thông điệp đi kèm:

| Tình huống | Thông điệp hiển thị |
| --- | --- |
| Sản phẩm hết hàng lúc đặt | "Sản phẩm *Nồi chiên không dầu 5L* vừa hết hàng. Bạn vui lòng xóa sản phẩm này khỏi giỏ để tiếp tục đặt hàng." |
| Mã giảm giá hết lượt | "Mã *SONLOC50* đã hết lượt sử dụng. Bạn vẫn có thể đặt hàng bình thường mà không dùng mã." |
| Chưa đạt đơn tối thiểu | "Mã *SONLOC50* áp dụng cho đơn từ 300.000đ. Đơn của bạn hiện là 250.000đ." |
| Xóa danh mục còn sản phẩm | "Danh mục *Nồi, chảo* đang có 24 sản phẩm. Bạn cần chuyển các sản phẩm này sang danh mục khác trước khi xóa." |
| Tắt cả hai phương thức thanh toán | "Cửa hàng cần bật ít nhất một phương thức thanh toán để khách hàng đặt được hàng." |
| Không đủ tồn khi xác nhận đơn | "Không đủ hàng để xác nhận đơn: *Chảo chống dính 28cm* chỉ còn 1 trong khi đơn cần 3." |

### 11.3 Tính toàn vẹn dữ liệu

Ba nhóm thao tác **bắt buộc** chạy trong transaction, không có ngoại lệ:

1. **Tạo đơn hàng** — kiểm tra tồn kho, tạo `Order` + `OrderItem` + `OrderStatusHistory`, tăng
   `usedCount` của mã giảm giá.
2. **Chuyển trạng thái đơn** — cập nhật `Order`, điều chỉnh `stockQty`, cập nhật
   `Product.totalStock`, ghi `InventoryLog` và `OrderStatusHistory`.
3. **Thay đổi biến thể sản phẩm** — cập nhật biến thể và đồng bộ lại `minPrice`, `totalStock`
   của sản phẩm.

Với các thao tác đụng tồn kho, dùng khoá dòng (`SELECT ... FOR UPDATE`) trên biến thể liên quan
để hai request đồng thời không cùng đọc một giá trị tồn kho rồi cùng ghi đè.

### 11.4 Xử lý lỗi ở webhook

Webhook có quy tắc riêng vì SePay sẽ gửi lại khi không nhận được phản hồi thành công:

- **Xử lý idempotent** — dựa vào ràng buộc unique của `providerRefId`, xử lý lại một giao dịch đã
  ghi nhận không gây tác dụng phụ nào.
- **Trả `200` cho những trường hợp đã xử lý xong hoặc không cần xử lý**, tránh việc SePay gửi lại
  vô ích.
- **Trả mã lỗi `5xx` chỉ khi thực sự có sự cố phía mình** (ví dụ database không truy cập được),
  để SePay gửi lại sau.
- **Luôn ghi lại payload thô** trước khi xử lý, kể cả khi payload không hợp lệ — đây là bằng chứng
  duy nhất khi phải đối soát tiền bạc về sau.

---

## 12. Observability

Mức tối thiểu nhưng đủ để biết hệ thống có đang hoạt động đúng không. Không dựng hạ tầng giám sát
riêng.

| Nhu cầu | Công cụ | Chi tiết |
| --- | --- | --- |
| Lỗi runtime | **Sentry** | Bắt lỗi ở cả server và client, cảnh báo qua email khi có lỗi mới |
| Log ứng dụng | **Vercel Logs** | Log có cấu trúc (JSON) cho các sự kiện nghiệp vụ quan trọng |
| Hiệu năng trang | **Vercel Analytics** | Web Vitals — đặc biệt quan trọng vì phần lớn người dùng vào bằng mạng di động |
| Sức khoẻ database | **Neon Dashboard** | Số kết nối, dung lượng, truy vấn chậm |
| Truy vết nghiệp vụ | **Bảng trong database** | `OrderStatusHistory` và `InventoryLog` — đọc được trực tiếp trong Admin |

Các sự kiện bắt buộc phải ghi log có cấu trúc, vì đây là những chỗ mà khi có sự cố sẽ cần dựng
lại chuyện gì đã xảy ra:

- Tạo đơn hàng — mã đơn, tổng tiền, phương thức thanh toán
- Chuyển trạng thái đơn — mã đơn, trạng thái trước và sau, người thực hiện
- Webhook thanh toán — mã giao dịch, mã đơn, số tiền, kết quả xử lý
- Thay đổi tồn kho — biến thể, lượng thay đổi, lý do
- Đăng nhập thất bại — email hoặc số điện thoại, địa chỉ IP
- Thất bại khi gọi dịch vụ bên ngoài

Log **không bao giờ được chứa** mật khẩu, token, hay số điện thoại đầy đủ của khách hàng.

Chưa cần ở MVP: distributed tracing (chỉ có một dịch vụ), APM chuyên dụng, dashboard giám sát
riêng, cảnh báo theo ngưỡng.

---

## 13. Scalability

### 13.1 Tải thực tế cần đáp ứng

| Chiều | Quy mô dự kiến | Đánh giá |
| --- | --- | --- |
| Sản phẩm | Vài chục đến vài nghìn | Rất nhỏ với Postgres. Chỉ cần index đúng |
| Đơn hàng | Vài chục đến vài trăm mỗi tháng | Không đáng kể |
| Người dùng Admin đồng thời | 1–3 người | Không đáng kể |
| Khách truy cập đồng thời | Hàng chục, có thể tăng đột biến khi chạy khuyến mãi | Phần cần quan tâm nhất |
| Ảnh sản phẩm | Vài nghìn ảnh, đây là phần chiếm băng thông chính | Đã giải quyết bằng R2 miễn phí egress |

### 13.2 Những gì kiến trúc hiện tại đã đáp ứng sẵn

- **Vercel tự scale theo request.** Không có server cố định để quá tải; đợt tăng đột biến khi chạy
  khuyến mãi được hấp thụ tự nhiên.
- **Trang Storefront được cache ở tầng CDN.** Trang chủ và trang danh mục là nội dung đọc thuần,
  dùng cơ chế revalidate theo thời gian kết hợp với xoá cache khi chủ shop sửa dữ liệu. Phần lớn
  lượt truy cập không chạm tới database.
- **Index database phủ đúng các truy vấn thật:** `nameNormalized` (GIN trgm) cho tìm kiếm;
  `(categoryId, isVisible, totalStock, minPrice)` cho danh sách sản phẩm có lọc và sắp xếp;
  `(status, createdAt)` cho danh sách đơn; `phoneNormalized` cho tra cứu đơn và gộp khách hàng.
- **Neon xử lý connection pooling**, tránh vấn đề kinh điển của serverless là cạn kết nối database.
- **Ảnh phục vụ từ R2 qua CDN của Cloudflare**, không đi qua ứng dụng.

### 13.3 Khi nào thì cần thêm gì

Bảng này tồn tại để **không phải thêm gì ở thời điểm hiện tại**, nhưng biết trước phải làm gì khi
gặp giới hạn.

| Dấu hiệu quan sát được | Việc cần làm | Mức độ thay đổi |
| --- | --- | --- |
| Truy vấn "sản phẩm bán chạy 30 ngày" chậm dần | Chuyển sang bảng tổng hợp cập nhật định kỳ, hoặc materialized view | Nhỏ — chỉ đổi một truy vấn |
| Tìm kiếm theo tên không còn đủ (cần tìm theo mô tả, cần xếp hạng độ liên quan) | Dùng full-text search sẵn có của Postgres trước; chỉ cân nhắc công cụ ngoài nếu vẫn không đủ | Nhỏ đến vừa |
| Bảng đếm giới hạn truy cập gây tải ghi đáng kể lên database | Chuyển sang Upstash Redis (managed, trả theo request) | Nhỏ |
| Số lượng đơn tăng tới mức trang danh sách chậm | Thêm index, phân trang theo con trỏ thay vì offset | Nhỏ |
| Cần gửi email hoặc SMS thông báo đơn hàng | Thêm một dịch vụ gửi thư và một hàng đợi tối giản bằng bảng trong database | Vừa |
| Cửa hàng mở chi nhánh thứ hai, cần tồn kho riêng | Thiết kế lại Inventory theo chiều địa điểm | **Lớn** — vượt ra ngoài phạm vi PRD hiện tại |
| Sản phẩm tăng vượt vài chục nghìn | Xem lại chiến lược index và cache, cân nhắc tách đọc/ghi | Vừa |

Điểm cần nhấn mạnh: **không có mục nào trong bảng trên đòi hỏi thay đổi kiến trúc tổng thể.**
Monolith modular với ranh giới domain rõ ràng cho phép thay từng phần mà không phải viết lại.

---

## 14. Trade-offs

Mỗi quyết định dưới đây đều có cái giá của nó. Ghi rõ cái giá đó, và ghi rõ khi nào thì nên đổi.

### 14.1 Monolith Next.js thay vì tách frontend và backend

- **Vì sao:** Một codebase, một lần deploy, một mô hình xác thực. Kiểu dữ liệu dùng chung giữa
  client và server mà không cần sinh code. Với một cửa hàng và một đội nhỏ, đây là lựa chọn cho
  tốc độ phát triển cao nhất.
- **Đánh đổi:** Bị gắn chặt với hệ sinh thái Next.js. Nếu sau này cần một ứng dụng di động
  native, sẽ phải bổ sung một lớp API công khai.
- **Khi nào cần đổi:** Khi xuất hiện client thứ hai không phải trình duyệt web (app di động, hệ
  thống của đối tác).

### 14.2 Server Actions thay vì REST API cho mọi thao tác ghi

- **Vì sao:** Ít mã hơn hẳn, không phải tự lo tuần tự hoá dữ liệu, không phải duy trì hai định
  nghĩa kiểu, có sẵn cơ chế chống CSRF và tích hợp tự nhiên với cache của Next.js.
- **Đánh đổi:** Không phải giao diện có thể gọi từ bên ngoài; khó test bằng công cụ HTTP thông
  thường; là tính năng gắn chặt với framework.
- **Khi nào cần đổi:** Như 14.1. Vì business logic nằm ở tầng service chứ không nằm trong Server
  Action, việc bổ sung REST API sau này chỉ là viết thêm một lớp vỏ mỏng.

### 14.3 SePay thay vì PayOS hoặc cổng thanh toán có merchant account

> Brief kỹ thuật ban đầu định hướng PayOS, nhưng PRD (mục 5 và phần Checkout) đã chốt SePay.
> Tài liệu này bám theo PRD.

- **Vì sao:** SePay hoạt động dựa trên tài khoản ngân hàng sẵn có của cửa hàng, không đòi hỏi hồ
  sơ merchant phức tạp — điều này quan trọng với hộ kinh doanh. Phí thấp, tiền về thẳng tài khoản
  cửa hàng, tích hợp chỉ gồm sinh mã VietQR và nhận một webhook.
- **Đánh đổi:** Chỉ hỗ trợ chuyển khoản ngân hàng, **không có thanh toán bằng thẻ quốc tế hay ví
  điện tử**. Khách phải tự thao tác trên app ngân hàng, trải nghiệm dài hơn so với cổng có trang
  thanh toán riêng. Việc xác nhận thanh toán phụ thuộc vào độ trễ webhook nên trang thanh toán
  phải hỏi trạng thái theo chu kỳ.
- **Khi nào cần đổi:** Khi cửa hàng cần nhận thẻ, cần thanh toán trả góp, hoặc khi tỷ lệ khách bỏ
  giữa chừng ở bước chuyển khoản cao rõ rệt. Vì domain Payment đã tách riêng và giao tiếp với phần
  còn lại chỉ qua trạng thái thanh toán của đơn, việc bổ sung cổng thứ hai không lan sang các
  domain khác.

### 14.4 Auth.js tự quản lý thay vì dịch vụ auth bên ngoài

- **Vì sao:** Miễn phí và không tăng chi phí khi số người dùng tăng. Quan trọng hơn: mô hình
  "khách vãng lai được gộp theo số điện thoại, tài khoản chỉ là tùy chọn" của PRD không khớp với
  giả định của các dịch vụ auth thương mại, vốn coi user là trung tâm. Ở đây `Customer` mới là
  trung tâm, `User` chỉ là phần đính kèm.
- **Đánh đổi:** Tự chịu trách nhiệm về hash mật khẩu, luồng quên mật khẩu và giới hạn đăng nhập.
- **Khi nào cần đổi:** Khi cần đăng nhập mạng xã hội, xác thực hai lớp, hoặc đăng nhập một lần cho
  nhiều ứng dụng.

### 14.5 Trừ tồn kho khi xác nhận đơn, không giữ chỗ khi đặt hàng

- **Vì sao:** Đây là quy tắc PRD đã chốt trong phụ lục luồng trạng thái, và nó phản ánh đúng cách
  cửa hàng vận hành thật: chủ shop gọi điện xác nhận với khách trước khi coi đơn là chắc chắn.
  Không cần cơ chế giữ chỗ có hạn dùng, không cần tác vụ nền dọn dẹp.
- **Đánh đổi:** **Có thể bán vượt tồn kho** trong khoảng thời gian giữa lúc đặt và lúc xác nhận,
  nếu hai khách cùng mua sản phẩm cuối cùng.
- **Cách xử lý:** Bước xác nhận kiểm tra lại tồn kho và chặn nếu không đủ, kèm thông báo nêu đích
  danh sản phẩm thiếu. Ở quy mô hộ kinh doanh, tình huống này hiếm và chủ shop xử lý bằng cách gọi
  điện — rẻ hơn nhiều so với việc xây cơ chế giữ chỗ.
- **Khi nào cần đổi:** Khi lượng đơn đủ lớn để tình huống này xảy ra thường xuyên, hoặc khi cửa
  hàng bắt đầu bán hàng số lượng giới hạn theo đợt.

### 14.6 Giỏ hàng ở localStorage thay vì lưu trong database

- **Vì sao:** Đáp ứng đúng yêu cầu PRD (giữ giỏ trên cùng thiết bị) với chi phí gần bằng không.
  Không thêm bảng, không thêm truy vấn, không phải dọn giỏ hàng bị bỏ quên.
- **Đánh đổi:** Giỏ hàng **không đồng bộ giữa các thiết bị**; xóa dữ liệu trình duyệt là mất giỏ;
  không có dữ liệu về giỏ hàng bị bỏ dở để phân tích.
- **Khi nào cần đổi:** Khi cần đồng bộ giỏ hàng cho khách đã đăng nhập, hoặc khi cần chiến dịch
  nhắc khách quay lại hoàn tất đơn.

### 14.7 Biến thể chỉ một thuộc tính

- **Vì sao:** PRD chốt phạm vi này. Mô hình dữ liệu đơn giản hơn nhiều so với biến thể nhiều chiều
  (không cần bảng thuộc tính, bảng giá trị, bảng tổ hợp), và giao diện tạo sản phẩm giữ được mức
  đơn giản mà chủ shop dùng được trên điện thoại.
- **Đánh đổi:** Sản phẩm cần vừa chọn màu vừa chọn size không biểu diễn được đúng cách; tạm thời
  phải tách thành nhiều sản phẩm riêng.
- **Khi nào cần đổi:** Khi cửa hàng bắt đầu bán mặt hàng nhiều chiều thuộc tính. Việc mở rộng khi
  đó là thêm bảng tổ hợp thuộc tính, còn `ProductVariant` vẫn giữ nguyên vai trò là nơi chứa giá
  và tồn kho — nhờ vậy phần lớn mã nguồn không bị ảnh hưởng.

### 14.8 Lưu sẵn `minPrice` và `totalStock` trên Product

- **Vì sao:** Cho phép lọc, sắp xếp theo giá và đẩy hàng hết xuống cuối bằng một truy vấn có index,
  không phải tổng hợp qua bảng biến thể mỗi lần phân trang.
- **Đánh đổi:** Dữ liệu trùng lặp có thể lệch nếu có đường ghi nào đó đi vòng qua tầng service.
- **Cách xử lý:** Mọi thao tác ghi lên biến thể bắt buộc đi qua service, và việc đồng bộ nằm trong
  cùng transaction. Nên có một script đối chiếu chạy khi cần để phát hiện lệch.

### 14.9 Cloudflare R2 thay vì Vercel Blob hay Supabase Storage

- **Vì sao:** Ảnh sản phẩm là phần chiếm băng thông lớn nhất của website này. R2 **không tính phí
  băng thông ra**, trong khi các lựa chọn khác đều tính — với một website bán hàng nhiều ảnh, đây
  là khác biệt chi phí lớn nhất trong toàn bộ hạ tầng.
- **Đánh đổi:** Thêm một nhà cung cấp nữa phải quản lý; phải tự cấu hình tên miền và presigned URL
  thay vì dùng SDK tích hợp sẵn.
- **Khi nào cần đổi:** Nếu chi phí lưu trữ trở nên không đáng kể so với chi phí quản lý nhiều nhà
  cung cấp, có thể gộp về một nơi cho gọn.

### 14.10 Vercel serverless thay vì VPS đặt tại Việt Nam

- **Vì sao:** Không phải vận hành gì: TLS, backup, deploy, scale đều có sẵn. Preview deployment
  cho mỗi thay đổi giúp bước User Review trong quy trình làm việc diễn ra thuận lợi.
- **Đánh đổi:** Độ trễ cao hơn so với server đặt tại Việt Nam do vùng chạy ở nước ngoài; hiện tượng
  khởi động nguội ở những request đầu tiên sau thời gian không hoạt động; chi phí tăng theo mức sử
  dụng thay vì cố định.
- **Cách giảm nhẹ:** Chọn vùng chạy gần Việt Nam nhất (Singapore) cho cả ứng dụng và database; cache
  ở tầng CDN cho các trang đọc nhiều để phần lớn lượt truy cập không chạm tới hàm server.
- **Khi nào cần đổi:** Khi độ trễ ảnh hưởng rõ tới trải nghiệm, hoặc khi chi phí theo mức sử dụng
  vượt chi phí cố định của một VPS cộng với công sức vận hành.

---

## Phụ lục — Đối chiếu với phạm vi không làm

Xác nhận kiến trúc **không** thiết kế thừa cho các hạng mục PRD đã loại khỏi phạm vi:

| Hạng mục ngoài phạm vi | Kiến trúc đã đảm bảo |
| --- | --- |
| Marketplace nhiều người bán | Không có `sellerId` hay `storeId` ở bất kỳ bảng nào |
| Đa chi nhánh, nhiều kho | Tồn kho là một con số duy nhất trên mỗi biến thể, không có chiều địa điểm |
| Đa ngôn ngữ, đa tiền tệ | Không có bảng bản dịch; tiền lưu bằng số nguyên VNĐ, không có cột `currency` |
| Phân quyền nhiều tầng | Ba vai trò cố định, không có bảng permission |
| Nhật ký kiểm toán chi tiết | Chỉ có hai bảng lịch sử nghiệp vụ theo đúng yêu cầu PRD |
| Đánh giá, bình luận sản phẩm | Không có entity nào liên quan |
| Đổi trả, hoàn tiền online | Không có luồng hoàn tiền; `Đã hủy` là trạng thái kết thúc |
| Kho nâng cao (lô, hạn dùng, phiếu nhập xuất) | Chỉ có `stockQty` và `InventoryLog` |
| Phí ship theo khu vực hoặc trọng lượng | Một mức phí cố định và một ngưỡng miễn phí trong `StoreSettings` |
| Biến thể nhiều thuộc tính | `ProductVariant` có đúng một `optionValue` |

---

**Bước tiếp theo trong luồng làm việc:** sau khi tài liệu này được duyệt, chuyển sang
[`docs/design.md`](./design.md) — thiết kế chi tiết giao diện và các màn hình.
