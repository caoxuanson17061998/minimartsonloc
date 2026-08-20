# Design — Minimart Sonloc

| Thông tin      | Nội dung                                                                          |
| -------------- | --------------------------------------------------------------------------------- |
| Tên sản phẩm   | Minimart Sonloc                                                                   |
| Tài liệu       | Định hướng UX/UI dùng chung cho mọi màn hình                                      |
| Phiên bản      | 1.7                                                                               |
| Ngày cập nhật  | 19/08/2026                                                                        |
| Trạng thái     | Đã duyệt                                                                          |
| Stitch Project | `projects/4864851280584991768` (ID: `4864851280584991768`)                       |
| Design System  | `assets/2315625824942541585` (ID: `2315625824942541585`)                         |
| Tài liệu nguồn | [`docs/PRD.md`](./PRD.md) v1.0 · [`docs/architecture.md`](./architecture.md) v1.0 |
| Bước kế tiếp   | [`tasks/plan.md`](../tasks/plan.md)                                               |

> Tài liệu này là **định hướng UX/UI chung của sản phẩm** và là **nguồn tham chiếu khi thiết kế
> từng màn hình**. Nó gồm hai phần: design guideline (mục 1–4) và UX rules (mục 6–7).
>
> **Đặc tả từng màn hình không nằm ở đây.** Mỗi màn hình là một thư mục riêng trong
> [`docs/screens/`](./screens/), chứa `prompt.md`, `checklist.md` và `mockups/` cạnh nhau — xem mục 5.
> Nhờ vậy tài liệu này không phình to theo số màn hình.
>
> Đây **không phải** bản mô tả toàn bộ UI của sản phẩm. Không thiết kế trước toàn bộ màn hình.
> Khi một feature được đưa vào development, viết `checklist.md` và `prompt.md` cho **đúng những màn hình thuộc feature
> đó**, rồi dựng UI trên Stitch để user review.
>
> Nguyên tắc xuyên suốt: **đơn giản, dễ đọc, dễ chạm — không over-design.**

---

## Mục lục

1. [Design Direction](#1-design-direction)
2. [Design Principles](#2-design-principles)
3. [Layout & Navigation](#3-layout--navigation)
4. [Shared UI Components](#4-shared-ui-components)
5. [Screen Specification](#5-screen-specification) — con trỏ sang [`docs/screens/`](./screens/)
6. [Design Rules](#6-design-rules)
7. [UI States](#7-ui-states)
8. [Screen Design Workflow](#8-screen-design-workflow)
9. [Design Checklist](#9-design-checklist)

---

## 1. Design Direction

### 1.1 Visual style

**Modern retail — clean, ảnh lớn, nhiều khoảng trắng, viền mảnh, ít bóng.**

Giao diện được dựng bằng **Tailwind CSS + shadcn/ui** (đã chốt ở kiến trúc). Điều đó có nghĩa là
phần lớn thành phần dùng đúng hình thái mặc định của shadcn/ui, chỉ thay bộ token màu và chữ ở
tài liệu này. Không tự vẽ lại component đã có sẵn.

Bốn đặc trưng thị giác của Sonloc:

- **Ảnh sản phẩm là nhân vật chính.** Ảnh chiếm phần lớn diện tích thẻ sản phẩm, đặt trên nền
  trắng, tỷ lệ đồng nhất toàn site.
- **Nền xám rất nhạt, nội dung nằm trên thẻ trắng.** Cách này tách khối rõ mà không cần đường
  viền dày hay bóng đậm.
- **Màu được dùng có chủ đích.** Toàn bộ giao diện gần như trung tính; màu chỉ xuất hiện ở CTA,
  nhãn trạng thái và giá khuyến mãi. Một màn hình đủ màu là màn hình khó tìm nút bấm.
- **Bo góc vừa phải, bóng nhẹ.** Đủ mềm để thân thiện, không tròn tới mức trẻ con.

**Không dùng:** gradient trang trí, glassmorphism, neumorphism, bóng màu, viền phát sáng, hoa văn
nền, hiệu ứng parallax, chữ nghệ thuật.

### 1.2 Tone & feeling

| Muốn người dùng cảm thấy                                     | Thể hiện bằng                                                                                                     |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| **Tin cậy** — đây là cửa hàng thật, có địa chỉ, có người bán | Xanh dương làm màu chủ đạo; thông tin cửa hàng và số điện thoại luôn dễ tìm; giá và phí ship nói rõ trước khi đặt |
| **Rõ ràng** — biết mình đang ở đâu, bước tiếp theo là gì     | Mỗi màn hình một nhiệm vụ, một CTA chính; tiêu đề trang luôn hiển thị                                             |
| **Gần gũi** — không phải phần mềm doanh nghiệp               | Ngôn ngữ đời thường, xưng hô "bạn"; không thuật ngữ kỹ thuật; không mã lỗi                                        |
| **Nhanh gọn** — không mất thời gian                          | Ít bước, ít trường nhập, phản hồi tức thì sau mỗi thao tác                                                        |

**Giọng văn (copy):** ngắn, chủ động, nói cho người bình thường. Viết "Thêm vào giỏ" chứ không
phải "Thực hiện thêm sản phẩm". Viết "Không tìm thấy đơn hàng phù hợp" chứ không phải
"Order not found (404)".

### 1.3 Color

Bảng màu nền tảng. Cột **Biến** là tên biến CSS dùng trong `globals.css`.

#### Màu thương hiệu và hành động

| Vai trò             | Biến                | HEX       | Dùng ở đâu                                                                     |
| ------------------- | ------------------- | --------- | ------------------------------------------------------------------------------ |
| Primary             | `--primary`         | `#1D4ED8` | Nút hành động chính, liên kết, mục nav đang chọn, viền focus                   |
| Primary hover       | `--primary-hover`   | `#1E40AF` | Trạng thái hover/pressed của nút chính                                         |
| Primary surface     | `--primary-surface` | `#EFF6FF` | Nền nhạt cho chip đang chọn, dòng bảng đang chọn                               |
| Accent (khuyến mãi) | `--accent`          | `#EA580C` | **Chỉ dùng cho khuyến mãi**: giá đã giảm, nhãn `-20%`, badge "Đang khuyến mãi" |
| Accent surface      | `--accent-surface`  | `#FFF7ED` | Nền nhạt của nhãn khuyến mãi                                                   |

> **Quy tắc bắt buộc:** màu cam là **ngôn ngữ của khuyến mãi**, không bao giờ dùng cho nút bấm
> thông thường. Nếu một màn hình có nút cam, người dùng sẽ hiểu nhầm đó là hàng đang giảm giá.

#### Màu trung tính

| Vai trò   | Biến                 | HEX       | Dùng ở đâu                                        |
| --------- | -------------------- | --------- | ------------------------------------------------- |
| Nền trang | `--background`       | `#F8FAFC` | Nền chung của cả Storefront và Admin              |
| Nền thẻ   | `--card`             | `#FFFFFF` | Thẻ sản phẩm, panel, bảng, modal, header          |
| Chữ chính | `--foreground`       | `#0F172A` | Tên sản phẩm, tiêu đề, nội dung chính             |
| Chữ phụ   | `--muted-foreground` | `#64748B` | Mô tả ngắn, nhãn phụ, thời gian, giá gạch ngang   |
| Chữ mờ    | `--placeholder`      | `#94A3B8` | Placeholder trong ô nhập, icon phụ                |
| Nền phụ   | `--muted`            | `#F1F5F9` | Nền skeleton, nền ô ảnh trống, hàng chẵn của bảng |
| Viền      | `--border`           | `#E2E8F0` | Viền thẻ, viền ô nhập, đường kẻ chia              |

#### Màu ngữ nghĩa

| Vai trò | Biến            | Chữ/Viền  | Nền nhạt  | Dùng ở đâu                                                       |
| ------- | --------------- | --------- | --------- | ---------------------------------------------------------------- |
| Success | `--success`     | `#16A34A` | `#F0FDF4` | Còn hàng, đặt hàng thành công, đã thanh toán                     |
| Warning | `--warning`     | `#D97706` | `#FFFBEB` | Sắp hết hàng, đơn chờ xử lý, cảnh báo trước khi rời form         |
| Danger  | `--destructive` | `#DC2626` | `#FEF2F2` | Hết hàng, lỗi nhập liệu, nút xóa, cảnh báo không hoàn tác        |
| Info    | `--info`        | `#0284C7` | `#F0F9FF` | Ghi chú trung tính, gợi ý "còn thiếu bao nhiêu để miễn phí ship" |

#### Màu 5 trạng thái đơn hàng

PRD yêu cầu **mỗi trạng thái một màu riêng, dùng thống nhất ở cả Storefront và Admin**. Đây là bảng
chuẩn duy nhất — không được đặt màu khác ở bất kỳ màn hình nào.

| Trạng thái     | Chữ/Viền  | Nền       | Ghi chú                                                                                                                                                              |
| -------------- | --------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Chờ xác nhận` | `#D97706` | `#FFFBEB` | Vàng cam = cần cửa hàng hành động. Đây là trạng thái duy nhất được nhấn mạnh thêm trong danh sách Admin                                                              |
| `Đã xác nhận`  | `#2563EB` | `#EFF6FF` | Xanh dương = đã tiếp nhận, đang chuẩn bị                                                                                                                             |
| `Đang giao`    | `#7C3AED` | `#F5F3FF` | Tím = đang trên đường, tách hẳn khỏi dải xanh để nhìn lướt không nhầm                                                                                                |
| `Đã giao`      | `#16A34A` | `#F0FDF4` | Xanh lá = kết thúc thành công, tính vào doanh thu                                                                                                                    |
| `Đã hủy`       | `#64748B` | `#F1F5F9` | Xám = kết thúc, không còn hành động. **Không dùng đỏ** — đỏ đã dành riêng cho lỗi và hành động phá hủy. Lý do hủy hiển thị riêng bằng khối Alert màu Danger bên dưới |

#### Màu 3 nhãn tồn kho

| Nhãn           | Chữ/Viền  | Nền       | Điều kiện                                                                                        |
| -------------- | --------- | --------- | ------------------------------------------------------------------------------------------------ |
| `Còn hàng`     | `#16A34A` | `#F0FDF4` | `stockQty` > `lowStockThreshold`                                                                 |
| `Sắp hết hàng` | `#D97706` | `#FFFBEB` | `0 < stockQty ≤ lowStockThreshold` — **luôn kèm số lượng còn lại**, ví dụ `Sắp hết hàng · còn 3` |
| `Hết hàng`     | `#DC2626` | `#FEF2F2` | `stockQty = 0`                                                                                   |

Trên thẻ sản phẩm ở Storefront, nhãn `Còn hàng` **không hiển thị** (mặc định ai cũng hiểu là còn);
chỉ hiển thị `Sắp hết hàng` và `Hết hàng`. Trong Admin thì hiển thị cả ba để quét nhanh.

#### Ràng buộc về tương phản

- Chữ thường trên nền: tối thiểu **4.5:1**. Chữ lớn (≥ 20px, weight ≥ 600): tối thiểu **3:1**.
- **Không bao giờ truyền đạt thông tin chỉ bằng màu.** Mọi nhãn trạng thái đều có chữ đi kèm;
  biến thể hết hàng ngoài việc đổi màu còn phải có dấu hiệu hình dạng (gạch chéo/mờ + disabled).
- Nút Primary `#1D4ED8` + chữ trắng đạt ~7:1 — an toàn ở mọi cỡ chữ.

#### Chế độ tối (dark mode)

**MVP chỉ có light mode.** Bảng token ở trên đã đặt tên theo ngữ nghĩa (`--background`,
`--foreground`, `--muted`) chứ không theo giá trị màu, nên nếu sau này cần dark mode thì chỉ khai
báo lại giá trị biến, **không phải sửa component**. Không thiết kế và không dựng dark mode ở giai
đoạn này.

### 1.4 Typography

**Font chữ: Be Vietnam Pro**, weight 400 / 500 / 600 / 700. Đây là font Việt hóa gốc, dấu tiếng
Việt đặt cân và không chạm chữ ở cỡ nhỏ — quan trọng vì toàn bộ sản phẩm là tiếng Việt. Font chữ
số dùng dạng **tabular** ở bảng Admin và ở cột giá tiền để các con số thẳng cột.

Font dự phòng: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.

| Token          | Cỡ / Dòng | Weight | Dùng cho                                                  |
| -------------- | --------- | ------ | --------------------------------------------------------- |
| `display`      | 30 / 38   | 700    | Tiêu đề banner, tổng thanh toán ở Checkout                |
| `h1`           | 24 / 32   | 700    | Tiêu đề trang, tên sản phẩm ở trang chi tiết              |
| `h2`           | 20 / 28   | 600    | Tiêu đề khu vực ("Sản phẩm bán chạy"), tiêu đề card Admin |
| `h3`           | 17 / 26   | 600    | Tiêu đề nhóm trong form, tiêu đề trong dialog             |
| `body`         | 16 / 26   | 400    | **Cỡ chữ mặc định.** Nội dung, mô tả, giá trị trong bảng  |
| `body-sm`      | 14 / 22   | 400    | Thông tin phụ, mô tả ngắn, ghi chú dưới ô nhập            |
| `caption`      | 12 / 18   | 500    | Nhãn badge, thời gian, chú thích ảnh                      |
| `label`        | 14 / 20   | 500    | Nhãn trường trong form                                    |
| `button`       | 16 / 24   | 600    | Chữ trên nút                                              |
| `price-lg`     | 24 / 32   | 700    | Giá ở trang chi tiết sản phẩm, dòng tổng tiền             |
| `price-md`     | 17 / 24   | 700    | Giá trên thẻ sản phẩm                                     |
| `price-strike` | 14 / 20   | 400    | Giá gốc bị gạch ngang, màu `--muted-foreground`           |

Quy tắc:

- **Cỡ chữ nhỏ nhất trên Storefront là 12px**, và chỉ dùng cho caption. Mọi nội dung khách cần đọc
  để ra quyết định (tên sản phẩm, giá, tình trạng hàng) tối thiểu **14px**, mặc định **16px**.
- **Ô nhập liệu trên mobile phải ≥ 16px** để iOS không tự phóng to trang khi focus.
- Tên sản phẩm trên thẻ: tối đa **2 dòng**, cắt bằng `…`. Không cắt giữa chừng bằng cách giảm cỡ chữ.
- Không dùng chữ IN HOA cho cả câu (dấu tiếng Việt viết hoa rất khó đọc). Chỉ dùng cho nhãn badge
  rất ngắn, và cũng nên hạn chế.
- Không căn đều hai bên (`justify`) — khoảng cách chữ tiếng Việt sẽ bị giãn xấu.

### 1.5 Spacing & Layout grid

Thang khoảng cách theo bội số **4px**.

| Token      | px  | Dùng cho                                                |
| ---------- | --- | ------------------------------------------------------- |
| `space-1`  | 4   | Khoảng cách icon–chữ trong badge                        |
| `space-2`  | 8   | Khoảng cách giữa các phần tử liền kề trong một nhóm     |
| `space-3`  | 12  | Padding trong thẻ nhỏ, gap lưới sản phẩm trên mobile    |
| `space-4`  | 16  | **Padding mặc định** của thẻ và của mép màn hình mobile |
| `space-5`  | 20  | Khoảng cách giữa các trường trong form                  |
| `space-6`  | 24  | Padding thẻ trên desktop, gap lưới sản phẩm desktop     |
| `space-8`  | 32  | Khoảng cách giữa các khối nội dung                      |
| `space-12` | 48  | Khoảng cách giữa các khu vực lớn của trang chủ          |
| `space-16` | 64  | Khoảng trống trên/dưới của trang trên desktop           |

**Vùng an toàn của trang:** mép trái/phải 16px (mobile) · 24px (tablet) · 32px (desktop).
Bề rộng nội dung tối đa **1280px**, canh giữa.

**Vùng chạm tối thiểu 44 × 44px** cho mọi phần tử bấm được. Nếu icon chỉ 20px thì phần đệm xung
quanh phải bù cho đủ. Hai nút bấm cạnh nhau cách nhau tối thiểu 8px để không bấm nhầm bằng ngón cái.

**Breakpoint** (theo mặc định Tailwind):

| Tên  | Từ   | Thiết bị đại diện khi thiết kế            |
| ---- | ---- | ----------------------------------------- |
| base | 0    | Điện thoại — **khung thiết kế gốc 390px** |
| `sm` | 640  | Điện thoại lớn / xoay ngang               |
| `md` | 768  | Tablet — khung thiết kế 768px             |
| `lg` | 1024 | Laptop nhỏ                                |
| `xl` | 1280 | Desktop — khung thiết kế 1440px           |

**Lưới sản phẩm:** 2 cột (mobile) → 3 cột (`md`) → 4 cột (`lg` trở lên). Đây là mở rộng của quy
định 2 cột/4 cột trong PRD, thêm mốc tablet ở giữa.

### 1.6 Border radius

| Token         | px   | Dùng cho                                                           |
| ------------- | ---- | ------------------------------------------------------------------ |
| `radius-sm`   | 6    | Badge, chip, ô nhỏ                                                 |
| `radius-md`   | 8    | **Mặc định** — nút, ô nhập, select                                 |
| `radius-lg`   | 12   | Thẻ sản phẩm, panel, ảnh                                           |
| `radius-xl`   | 16   | Modal, bảng trượt từ dưới lên (bottom sheet) — chỉ bo hai góc trên |
| `radius-full` | 9999 | Badge số lượng trên icon giỏ hàng, avatar                          |

Biến shadcn/ui: `--radius: 0.5rem`.

### 1.7 Shadow

Bóng dùng để **tách lớp**, không dùng để trang trí. Bóng luôn trung tính (không màu), rất nhẹ.

| Token        | Giá trị                         | Dùng cho                                             |
| ------------ | ------------------------------- | ---------------------------------------------------- |
| `shadow-sm`  | `0 1px 2px rgba(15,23,42,.06)`  | Thẻ ở trạng thái nghỉ (hoặc dùng viền 1px thay thế)  |
| `shadow-md`  | `0 2px 8px rgba(15,23,42,.08)`  | Dropdown, popover, thẻ khi hover trên desktop        |
| `shadow-lg`  | `0 8px 24px rgba(15,23,42,.12)` | Modal, bottom sheet, menu trượt                      |
| `shadow-top` | `0 -2px 8px rgba(15,23,42,.08)` | Thanh CTA cố định ở đáy màn hình (bóng hắt lên trên) |

Thẻ sản phẩm ở trạng thái nghỉ **ưu tiên dùng viền 1px** thay vì bóng — lưới nhiều thẻ mà thẻ nào
cũng có bóng sẽ trông bẩn.

### 1.8 Icon style

- **Bộ icon: Lucide** (đi kèm shadcn/ui). Không trộn nhiều bộ icon, không dùng emoji thay icon
  trong giao diện.
- Kiểu nét: outline, độ dày nét **1.75px**, không tô đặc.
- Cỡ chuẩn: **16px** (trong badge/chữ nhỏ) · **20px** (mặc định, đi cùng chữ body) · **24px**
  (nav, hành động chính trên mobile).
- Icon **không bao giờ đứng một mình để mang nghĩa quan trọng**. Nút chỉ có icon phải có nhãn ẩn
  cho trình đọc màn hình, và nếu là hành động phá hủy thì phải có chữ đi kèm.
- Icon mang màu theo chữ bên cạnh nó, trừ icon trạng thái thì dùng màu trạng thái tương ứng.

### 1.9 Image style

| Loại ảnh         | Tỷ lệ                         | Xử lý                                                                                        |
| ---------------- | ----------------------------- | -------------------------------------------------------------------------------------------- |
| Ảnh sản phẩm     | **1:1**                       | Nền trắng, `object-fit: contain` — **không cắt méo, không cắt mất sản phẩm**. Bo `radius-lg` |
| Banner trang chủ | 16:9 (mobile) · 3:1 (desktop) | `object-fit: cover`, nội dung chữ quan trọng đặt trong vùng an toàn giữa ảnh                 |
| Ảnh danh mục     | 1:1                           | `contain` trên nền `--muted`, bo `radius-lg`                                                 |
| Logo cửa hàng    | tự do, cao tối đa 40px        | Nền trong suốt                                                                               |

Quy tắc chung:

- **Tỷ lệ ảnh sản phẩm đồng nhất trên toàn site** — thẻ sản phẩm, trang chi tiết, giỏ hàng, chi
  tiết đơn, danh sách Admin đều 1:1. Đây là yêu cầu trực tiếp từ PRD.
- **Ô ảnh luôn được đặt chỗ trước bằng tỷ lệ cố định** (`aspect-ratio`) để trang không nhảy khi ảnh
  tải xong.
- **Khi thiếu ảnh:** hiển thị ô nền `--muted` + icon Lucide `image-off` màu `--placeholder`.
  Không bao giờ để lộ icon ảnh vỡ của trình duyệt.
- Mọi ảnh sản phẩm có `alt` là **tên sản phẩm**. Ảnh trang trí thuần túy để `alt=""`.
- Ảnh phục vụ WebP qua CDN; lazy-load tất cả trừ ảnh trong màn hình đầu tiên (banner, ảnh chính
  của trang chi tiết).

### 1.10 Motion

Chuyển động **chỉ để phản hồi thao tác**, không để trang trí.

- Micro-interaction (hover, đổi màu nút, hiện badge): **150ms**, `ease-out`.
- Panel trượt (menu, bottom sheet, dropdown): **200ms**, `ease-out`.
- Không có animation tự chạy khi vào trang, không carousel tự động, không hiệu ứng cuộn.
- Tôn trọng `prefers-reduced-motion: reduce` — tắt toàn bộ chuyển dịch, chỉ giữ đổi màu tức thì.

### 1.11 Design token — dán vào `globals.css`

```css
:root {
  /* --- shadcn/ui base --- */
  --background: #f8fafc;
  --foreground: #0f172a;
  --card: #ffffff;
  --card-foreground: #0f172a;
  --popover: #ffffff;
  --popover-foreground: #0f172a;
  --primary: #1d4ed8;
  --primary-foreground: #ffffff;
  --secondary: #f1f5f9;
  --secondary-foreground: #0f172a;
  --muted: #f1f5f9;
  --muted-foreground: #64748b;
  --accent: #ea580c;
  --accent-foreground: #ffffff;
  --destructive: #dc2626;
  --destructive-foreground: #ffffff;
  --border: #e2e8f0;
  --input: #e2e8f0;
  --ring: #1d4ed8;
  --radius: 0.5rem;

  /* --- Bổ sung riêng của Sonloc --- */
  --primary-hover: #1e40af;
  --primary-surface: #eff6ff;
  --accent-surface: #fff7ed;
  --placeholder: #94a3b8;

  --success: #16a34a;
  --success-surface: #f0fdf4;
  --warning: #d97706;
  --warning-surface: #fffbeb;
  --destructive-surface: #fef2f2;
  --info: #0284c7;
  --info-surface: #f0f9ff;

  /* Trạng thái đơn hàng — dùng thống nhất Storefront + Admin */
  --status-pending: #d97706;
  --status-pending-surface: #fffbeb;
  --status-confirmed: #2563eb;
  --status-confirmed-surface: #eff6ff;
  --status-shipping: #7c3aed;
  --status-shipping-surface: #f5f3ff;
  --status-delivered: #16a34a;
  --status-delivered-surface: #f0fdf4;
  --status-cancelled: #64748b;
  --status-cancelled-surface: #f1f5f9;

  /* Chữ & bóng */
  --font-sans:
    "Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.06);
  --shadow-md: 0 2px 8px rgba(15, 23, 42, 0.08);
  --shadow-lg: 0 8px 24px rgba(15, 23, 42, 0.12);
  --shadow-top: 0 -2px 8px rgba(15, 23, 42, 0.08);
}
```

---

## 2. Design Principles

Bảy nguyên tắc dưới đây là bản triển khai UX/UI của 5 nguyên tắc sản phẩm trong PRD. Khi hai
phương án thiết kế ngang nhau, chọn phương án phù hợp nguyên tắc đứng trước hơn.

### P1. Simplicity — Đơn giản trước, đầy đủ sau

Mỗi màn hình làm **một việc**. Thà hai màn hình rõ ràng còn hơn một màn hình gộp.

- **Đúng:** trang Checkout chỉ có form giao hàng + tóm tắt đơn + nút đặt hàng.
- **Sai:** nhét thêm "sản phẩm gợi ý", "mua kèm" vào Checkout để tăng đơn — làm khách phân tâm ở
  đúng bước quan trọng nhất.

Người dùng Admin chính là chủ cửa hàng, **không am hiểu công nghệ**. Không có thuật ngữ kỹ thuật
trong giao diện: không "SKU", không "slug", không "sync", không "webhook".

### P2. Clear CTA — Một hành động chính duy nhất

Mỗi màn hình có **đúng một** nút Primary. Mọi hành động khác là Secondary (viền) hoặc dạng chữ.

- **Đúng:** trang chi tiết sản phẩm — Primary là "Thêm vào giỏ".
- **Sai:** đặt "Thêm vào giỏ" và "Mua ngay" cạnh nhau cùng màu xanh đậm.

Nút chính phải nằm trong tầm ngón cái trên mobile: **thanh cố định ở đáy màn hình** cho trang chi
tiết sản phẩm, giỏ hàng, checkout và form Admin.

### P3. Mobile-first — Không phải mobile-cũng-được

Thiết kế **bắt đầu từ khung 390px**, rồi mới mở rộng ra desktop. Điều này áp dụng cho **cả Admin** —
chủ cửa hàng quản lý bằng điện thoại trong lúc đang bán hàng, nên **mọi việc trong Admin phải làm
trọn vẹn được trên điện thoại**, không có tính năng nào "chỉ dùng được trên máy tính".

- **Đúng:** danh sách đơn hàng Admin trên mobile là các thẻ, mỗi thẻ có nút hành động nhanh.
- **Sai:** bê nguyên bảng 8 cột rồi cho cuộn ngang trên điện thoại.

### P4. Consistency — Đã quyết một lần thì dùng ở mọi nơi

Một khái niệm chỉ có **một cách hiển thị** trên toàn sản phẩm: giá luôn là `250.000đ`, trạng thái
đơn luôn đúng 5 nhãn với đúng 5 màu ở mục 1.3, ảnh sản phẩm luôn 1:1, nhãn tồn kho luôn đúng 3 mức.

Trước khi vẽ một thành phần mới, kiểm tra mục 4 xem đã có component dùng chung chưa. Nếu có mà
không vừa ý, **sửa component dùng chung** thay vì tạo bản riêng cho một màn hình.

### P5. Fast Interaction — Việc làm hằng ngày phải xong trong 1–2 chạm

Xác định trước những thao tác lặp lại nhiều lần trong ngày và tối ưu riêng cho chúng:

| Thao tác              | Ràng buộc                                                         |
| --------------------- | ----------------------------------------------------------------- |
| Cập nhật số lượng tồn | Sửa **trực tiếp trên danh sách**, không mở trang riêng — 1–2 chạm |
| Xác nhận đơn mới      | Một nút ngay trên thẻ/dòng đơn trong danh sách                    |
| Ẩn/hiện sản phẩm      | Một công tắc ngay trên danh sách sản phẩm                         |
| Thêm sản phẩm vào giỏ | Một chạm từ thẻ sản phẩm (nếu sản phẩm không có biến thể)         |

Không bắt người dùng đi qua trang trung gian chỉ để đổi một con số.

### P6. Feedback — Không thao tác nào im lặng

Mọi hành động quan trọng phải có phản hồi **trong vòng 1 giây**, kể cả khi kết quả chưa xong:

- Thao tác nhanh (thêm giỏ, đổi số lượng) → **toast ngắn** + cập nhật ngay con số liên quan
  (badge giỏ hàng, dòng tổng).
- Thao tác có chờ (lưu sản phẩm, đặt hàng) → nút chuyển sang trạng thái đang xử lý **và bị khóa**
  để không bấm hai lần.
- Thao tác làm đổi ngữ cảnh (đặt hàng xong) → **màn hình kết quả** riêng, không chỉ một dòng toast.

### P7. Progressive Disclosure — Thông tin quan trọng nhất hiện trước

Hiện thứ người dùng cần để ra quyết định; phần còn lại cho họ mở ra khi muốn.

- **Storefront:** thẻ sản phẩm chỉ có ảnh, tên, giá, nhãn tồn kho. Thông số kỹ thuật nằm trong
  trang chi tiết, dạng khối mở rộng được.
- **Admin:** form thêm sản phẩm hiện trước nhóm thông tin cơ bản (tên, danh mục, ảnh, giá, tồn);
  mô tả dài và thông số chi tiết nằm ở nhóm bên dưới.
- **Không bao giờ giấu:** giá, phí vận chuyển, tổng tiền, tình trạng còn hàng, hành động chính.

---

## 3. Layout & Navigation

Phần này mô tả **thành phần nào nằm ở đâu và làm nhiệm vụ gì**, không mô tả pixel hay CSS.

### 3.1 Storefront

#### Cấu trúc khung

```
┌──────────────────────────────────────────┐
│ Header  (dính trên cùng khi cuộn)        │
├──────────────────────────────────────────┤
│                                          │
│ Main content                             │
│                                          │
├──────────────────────────────────────────┤
│ Footer                                   │
└──────────────────────────────────────────┘
   ▲ Thanh CTA cố định ở đáy (chỉ mobile, chỉ ở một số trang)
```

#### Header

Luôn hiển thị, dính trên cùng khi cuộn. Chứa đúng 5 phần tử:

| Phần tử       | Vai trò                              | Trên mobile                                                                         |
| ------------- | ------------------------------------ | ----------------------------------------------------------------------------------- |
| Logo cửa hàng | Về trang chủ                         | Giữ nguyên, thu nhỏ                                                                 |
| Ô tìm kiếm    | Tìm sản phẩm theo tên                | Thu thành **icon kính lúp**, chạm vào mở ô nhập **toàn màn hình**, bàn phím bật sẵn |
| Danh mục      | Điều hướng theo 8 nhóm hàng          | Thu vào **menu trượt** mở bằng icon ☰                                              |
| Giỏ hàng      | Vào giỏ hàng, kèm **badge số lượng** | Giữ nguyên — luôn hiển thị, không bao giờ ẩn                                        |
| Tài khoản     | Đăng nhập / Tra cứu đơn hàng         | Nằm trong menu trượt                                                                |

Thứ tự trên mobile từ trái sang phải: `☰` · Logo · `🔍` · `🛒 (badge)`.

#### Main content — trang chủ

Trang chủ gồm **6 khu vực theo đúng thứ tự** (chốt tại PRD):

1. Banner / khuyến mãi
2. Danh mục sản phẩm
3. Sản phẩm nổi bật
4. Sản phẩm bán chạy
5. Sản phẩm mới
6. CTA xem tất cả sản phẩm

> **Quy tắc:** khu vực nào **không có dữ liệu thì ẩn hoàn toàn** — không hiển thị tiêu đề kèm vùng
> trống. Trang chủ của một cửa hàng mới mở, chưa có banner và chưa có đơn nào, sẽ chỉ còn danh mục
> và sản phẩm mới — và như thế là đúng.

#### Footer

Thông tin cửa hàng · Địa chỉ · Số điện thoại (**bấm được để gọi trên mobile**) · Giờ mở cửa ·
Liên kết Chính sách giao hàng và Chính sách đổi trả · Liên kết tới các danh mục chính.

Footer là nơi tạo cảm giác tin cậy — đây là cửa hàng có thật, có địa chỉ, gọi được.

#### Thanh CTA cố định ở đáy (mobile)

Xuất hiện ở **trang chi tiết sản phẩm, giỏ hàng, checkout**. Luôn chứa **giá hoặc tổng tiền hiện
tại** bên trái và nút hành động chính bên phải, để người dùng không phải cuộn ngược lên kiểm tra.
Trên desktop không có thanh này; CTA nằm cạnh nội dung.

### 3.2 Admin

#### Cấu trúc khung

```
Desktop                              Mobile
┌────────┬────────────────────┐      ┌──────────────────────┐
│        │ Header             │      │ Header  ☰            │
│Sidebar ├────────────────────┤      ├──────────────────────┤
│(9 mục) │ Breadcrumb         │      │ Tiêu đề + hành động  │
│        │ Tiêu đề + hành động│      ├──────────────────────┤
│        ├────────────────────┤      │ Main content         │
│        │ Main content       │      │                      │
└────────┴────────────────────┘      ├──────────────────────┤
                                     │ Bottom nav (4 mục)   │
                                     └──────────────────────┘
```

#### Sidebar (desktop) — 9 mục, luôn hiển thị

`Dashboard` · `Đơn hàng` · `Sản phẩm` · `Danh mục` · `Tồn kho` · `Khách hàng` · `Khuyến mãi` ·
`Báo cáo` · `Cài đặt`

- Mục **Đơn hàng** có **badge số đơn đang chờ xử lý** — đây là con số chủ cửa hàng cần thấy ngay
  khi mở Admin.
- Mục đang mở được đánh dấu bằng nền `--primary-surface` + chữ `--primary` + thanh dọc bên trái.
- **Phân quyền hiển thị:** tài khoản **STAFF không nhìn thấy mục `Báo cáo` và `Cài đặt`** — hai mục
  này không hiện trong sidebar chứ không phải hiện rồi báo lỗi khi bấm.

#### Header (Admin)

Tên cửa hàng / logo (mobile) · nút mở menu trượt (mobile) · thông báo đơn mới · menu tài khoản
(tên người dùng, vai trò, đăng xuất).

#### Breadcrumb

Hiển thị trên desktop ở các trang cấp 2 trở xuống, ví dụ `Đơn hàng / SL260817-014`. Trên mobile
thay bằng **nút quay lại + tiêu đề trang** — breadcrumb nhiều cấp không đọc được trên màn hình hẹp.

#### Tiêu đề trang + Page actions

Mỗi trang Admin có một dải tiêu đề gồm: tên trang, mô tả ngắn (tùy chọn), và **hành động chính của
trang** đặt bên phải (ví dụ `+ Thêm sản phẩm`). Trên mobile, hành động chính chuyển xuống dạng nút
tròn nổi ở góc dưới phải hoặc nút rộng hết chiều ngang ngay dưới tiêu đề.

#### Tab điều hướng trong một khu vực

Một mục sidebar có thể chứa **nhiều trang con cùng cấp**. Khi đó các trang con hiện thành một hàng
tab ngay dưới dải tiêu đề, thay vì mọc thêm mục mới vào sidebar — sidebar giữ đúng 9 mục.

- **Mỗi tab là một đường dẫn thật**, không phải trạng thái chỉ tồn tại trong bộ nhớ trình duyệt. Nút
  Back phải quay về đúng tab trước đó và mỗi tab chia sẻ được bằng link (mục 3.3).
- Tab đang mở: chữ `--primary` + gạch chân 2px. Tab còn lại dùng chữ `--muted-foreground`.
- Tối đa 4 tab trong một khu vực. Nhiều hơn thì khu vực đó cần tách thành mục sidebar riêng.
- Mobile giữ nguyên hàng tab, cuộn ngang khi tràn — **không** đổi thành `Select`.

Hiện chỉ khu vực `Cài đặt` dùng tab: `Cửa hàng` (`/admin/cai-dat`) và `Nhân viên`
(`/admin/cai-dat/nhan-vien`).

#### Bottom nav (mobile) — 4 mục

`Dashboard` · `Đơn hàng` · `Sản phẩm` · `Tồn kho` — bốn việc làm nhiều nhất trong ngày.
Năm mục còn lại nằm trong menu trượt. Mục `Đơn hàng` mang badge số đơn chờ xử lý.

### 3.3 Quy ước điều hướng và URL

Kiến trúc quy định **trạng thái lọc / sắp xếp / phân trang nằm trong query param của URL**. Đây là
ràng buộc thiết kế, không phải chi tiết kỹ thuật, vì nó quyết định hành vi màn hình:

- **Nút Back của trình duyệt phải khôi phục nguyên trạng**: bộ lọc, thứ tự sắp xếp và **vị trí
  cuộn**. Khách xem sản phẩm rồi quay lại danh sách phải thấy đúng chỗ cũ.
- Một trang danh sách đã lọc **chia sẻ được bằng link**. Vì thế bộ lọc không được là trạng thái
  chỉ tồn tại trong bộ nhớ trình duyệt.
- Nút "Xem thêm" **nối tiếp danh sách hiện tại**, không đổi vị trí cuộn, không thay thế nội dung.

**Đường dẫn:** Storefront dùng slug tiếng Việt không dấu cho danh mục và sản phẩm.
Admin dùng slug tiếng Việt: `/admin/don-hang`, `/admin/san-pham`, `/admin/danh-muc`,
`/admin/ton-kho`, `/admin/khach-hang`, `/admin/khuyen-mai`, `/admin/bao-cao`, `/admin/cai-dat`.

### 3.4 Khác biệt mobile ↔ desktop

Bảng này chốt tại PRD và là căn cứ bắt buộc khi thiết kế mọi màn hình.

| Khu vực            | Mobile                                                            | Desktop                                                  |
| ------------------ | ----------------------------------------------------------------- | -------------------------------------------------------- |
| Danh sách sản phẩm | **Lưới 2 cột**                                                    | **Lưới 4 cột** (tablet 3 cột)                            |
| Bộ lọc             | Nút "Lọc" → bảng trượt từ dưới lên, có nút "Áp dụng" và "Xóa lọc" | Cột lọc cố định bên trái, áp dụng ngay khi chọn          |
| Chi tiết sản phẩm  | Thanh CTA "Thêm vào giỏ" **cố định ở đáy** khi cuộn               | CTA nằm cạnh ảnh sản phẩm                                |
| Checkout           | Một trang duy nhất, cuộn dọc; tóm tắt đơn thu gọn được            | Hai cột: form bên trái, tóm tắt đơn **cố định** bên phải |
| Danh sách Admin    | Dạng **thẻ**, 3–4 thông tin quan trọng + một hành động nhanh      | Dạng **bảng** đầy đủ cột                                 |
| Biểu mẫu Admin     | Trường xếp dọc, nhóm theo phần, nút **Lưu cố định ở đáy**         | Nhiều cột, nút Lưu ở đầu và cuối form                    |

---

## 4. Shared UI Components

Đây **không phải** một design system đầy đủ. Chỉ định nghĩa những component dùng chung nhiều nơi:
**dùng khi nào, nguyên tắc, hành vi chính**. Chi tiết hình thái lấy theo shadcn/ui.

> **Ghi chú kiến trúc quan trọng:** Storefront mặc định là Server Component. Chỉ **giỏ hàng, bộ lọc
> và phần chọn biến thể** là thành phần tương tác phía trình duyệt. Khi thiết kế, không vẽ ra những
> tương tác client không cần thiết (ví dụ lọc tức thì không tải lại ở nơi lẽ ra chỉ cần đổi URL).

### 4.1 Navigation

| Component               | Dùng khi nào                    | Nguyên tắc & hành vi chính                                                                                         |
| ----------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Header (Storefront)** | Mọi trang Storefront            | Dính trên cùng. Giỏ hàng và badge **không bao giờ bị ẩn**. Mobile: search mở toàn màn hình, danh mục mở menu trượt |
| **Sidebar (Admin)**     | Mọi trang Admin trên desktop    | Luôn hiển thị, đánh dấu mục đang mở. Ẩn `Báo cáo` + `Cài đặt` với vai trò STAFF                                    |
| **Bottom nav (Admin)**  | Mọi trang Admin trên mobile     | Đúng 4 mục, luôn hiển thị, badge ở `Đơn hàng`                                                                      |
| **Menu trượt**          | Mobile, cả hai khu vực          | Trượt từ trái, có lớp phủ mờ, đóng bằng chạm ra ngoài hoặc vuốt                                                    |
| **Breadcrumb**          | Trang Admin cấp 2+ trên desktop | Tối đa 3 cấp. Mobile thay bằng nút quay lại + tiêu đề                                                              |

Khu vực Admin còn một thành phần điều hướng nữa — **Tab điều hướng**, dùng khi một khu vực có nhiều
trang con cùng cấp. Quy tắc của nó nằm ở mục 3.2 vì nó thuộc cấu trúc khung, không phải thành phần
nội dung.

### 4.2 Product

| Component                | Dùng khi nào                                  | Nguyên tắc & hành vi chính                                                                                                        |
| ------------------------ | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **Product Card**         | Mọi nơi hiển thị sản phẩm ở Storefront        | Xem chi tiết ở 4.2.1                                                                                                              |
| **Price**                | Mọi nơi hiển thị tiền                         | Xem chi tiết ở 4.2.2                                                                                                              |
| **Product Image**        | Ảnh sản phẩm ở mọi ngữ cảnh                   | Tỷ lệ 1:1, `contain`, nền trắng, có ô đặt chỗ trước, có ảnh thay thế khi thiếu                                                    |
| **Stock Badge**          | Thẻ sản phẩm, trang chi tiết, danh sách Admin | Đúng 3 mức, đúng màu ở mục 1.3. `Sắp hết hàng` luôn kèm số lượng còn lại                                                          |
| **Order Status Badge**   | Storefront và Admin                           | Đúng 5 nhãn, đúng 5 màu ở mục 1.3. Chỉ hiển thị, không bấm được                                                                   |
| **Quantity Selector**    | Trang chi tiết, giỏ hàng, giỏ hàng ở Admin    | Tối thiểu 1, tối đa bằng tồn kho hiện có. Nút `−` mờ đi khi ở 1. Vượt tồn → tự hạ về mức tối đa kèm thông báo. Nút bấm ≥ 44px     |
| **Variant Selector**     | Trang chi tiết sản phẩm có biến thể           | Xem chi tiết ở 4.2.3                                                                                                              |
| **Order Status Stepper** | Trang theo dõi đơn của khách                  | 4 mốc trực quan `Chờ xác nhận → Đã xác nhận → Đang giao → Đã giao`. Đơn hủy không dùng stepper mà hiển thị badge `Đã hủy` + lý do |

#### 4.2.1 Product Card — chuẩn dùng lại toàn site

Đây là component xuất hiện nhiều nhất trên Storefront. Mọi nơi liệt kê sản phẩm đều dùng đúng một
bản này: trang chủ, danh mục, kết quả tìm kiếm, sản phẩm liên quan.

Thành phần, từ trên xuống:

1. **Ảnh sản phẩm** 1:1. Góc trên bên trái đặt **nhãn giảm giá** (`-20%`) khi có khuyến mãi.
2. **Tên sản phẩm** — tối đa 2 dòng, cắt bằng `…`, cỡ `body-sm`/`body`.
3. **Giá** — `price-md`, đậm. Nếu đang khuyến mãi: giá đã giảm màu `--accent` đứng trước, **giá gốc
   gạch ngang, cỡ `price-strike`, màu mờ** đứng sau.
4. **Nhãn tồn kho** — chỉ hiện khi `Sắp hết hàng` hoặc `Hết hàng`.

Hành vi:

- Chạm vào bất kỳ đâu trên thẻ → mở trang chi tiết sản phẩm.
- **Sản phẩm hết hàng vẫn hiển thị** trong danh sách, nhưng ảnh giảm độ đậm, có nhãn `Hết hàng`,
  và **không có nút thêm vào giỏ nhanh**.
- Nút thêm giỏ nhanh chỉ xuất hiện với sản phẩm **không có biến thể** và còn hàng. Sản phẩm có
  biến thể bắt buộc vào trang chi tiết để chọn.
- Trên desktop, hover làm nổi thẻ bằng `shadow-md`. Trên mobile không có trạng thái hover.

#### 4.2.2 Price — quy tắc hiển thị giá

Đây là quy tắc quan trọng nhất của sản phẩm này, vì hiển thị sai giá là mất niềm tin.

**Định dạng:** số nguyên VNĐ, dấu chấm phân cách hàng nghìn, hậu tố `đ` — ví dụ `250.000đ`.

> **Tuyệt đối không viết tắt `250k`, `250K`, `250 nghìn` ở bất kỳ đâu**, kể cả trong Admin, biểu đồ,
> báo cáo hay thông báo lỗi.

**Khi sản phẩm đang được giảm giá**, hiển thị hai con số:

| Vị trí | Nội dung                                                                                                          | Kiểu                                                 |
| ------ | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Trước  | **Giá hiệu lực** — mức thấp nhất sau khi so giữa giá khuyến mãi của biến thể và chương trình khuyến mãi đang chạy | `price-md`/`price-lg`, đậm, màu `--accent`           |
| Sau    | **Giá gốc** — luôn là giá niêm yết ban đầu của biến thể                                                           | `price-strike`, gạch ngang, màu `--muted-foreground` |

Ba điều dễ làm sai, cần nhớ:

- **Khuyến mãi không cộng dồn.** Không bao giờ hiển thị "giảm thêm" chồng lên nhau.
- **Giá bị gạch ngang luôn là giá niêm yết gốc**, không phải giá trung gian sau một lớp giảm.
- Sản phẩm có nhiều biến thể mà giá khác nhau: trên **thẻ sản phẩm** hiển thị **giá thấp nhất**;
  vào **trang chi tiết**, giá cập nhật theo biến thể đang chọn.

Ở Checkout, **dòng "Tổng thanh toán" là con số nổi bật nhất màn hình** — `display`/`price-lg`, đậm,
màu `--foreground`, tách khỏi các dòng phía trên bằng một đường kẻ.

#### 4.2.3 Variant Selector

- Nhãn nhóm biến thể lấy theo tên thuộc tính của sản phẩm ("Dung tích", "Màu", "Size"). Sản phẩm
  chỉ có **một** thuộc tính biến thể — không có bộ chọn nhiều tầng.
- Các lựa chọn hiển thị dạng chip bấm được, xếp hàng, xuống dòng khi hết chỗ.
- **Biến thể hết hàng vẫn hiển thị** nhưng bị vô hiệu hóa, có dấu hiệu thị giác rõ (mờ + gạch chéo),
  không chỉ đổi màu.
- Phải chọn biến thể trước khi thêm vào giỏ. Nếu người dùng bấm "Thêm vào giỏ" khi chưa chọn, cuộn
  tới khu vực biến thể và làm nổi nó lên, kèm nhắc nhở ngắn.
- **Sản phẩm không có biến thể: không hiển thị bộ chọn.** Trong dữ liệu, sản phẩm loại này vẫn có
  một biến thể mặc định — **giao diện phải giấu hoàn toàn**, không được lộ ra dòng "Mặc định" hay
  một chip trống ở bất cứ màn hình nào, kể cả Admin và chi tiết đơn hàng.

### 4.3 Form

| Component            | Dùng khi nào                | Nguyên tắc & hành vi chính                                                                                                                                                          |
| -------------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Input**            | Mọi trường nhập             | Label **luôn hiển thị bên trên**, không dùng placeholder thay label. Cỡ chữ ≥ 16px. Trường bắt buộc đánh dấu `*`. Ô số điện thoại mở bàn phím số                                    |
| **Textarea**         | Ghi chú, mô tả              | Cao tối thiểu 3 dòng, tự giãn theo nội dung                                                                                                                                         |
| **Select**           | Chọn 1 trong danh sách ngắn | Mobile dùng bộ chọn gốc của hệ điều hành. Trên 8 lựa chọn thì đổi sang dạng có ô tìm                                                                                                |
| **Search**           | Header, danh sách Admin     | Gợi ý bật từ **2 ký tự**, chờ người dùng ngừng gõ rồi mới gọi, tối đa **8 gợi ý** kèm ảnh nhỏ và giá. Không dấu và không phân biệt hoa thường vẫn tìm ra. Có nút xóa nhanh nội dung |
| **Button**           | Mọi hành động               | Xem mục 6.4                                                                                                                                                                         |
| **Checkbox / Radio** | Bộ lọc, tùy chọn thanh toán | Vùng chạm gồm **cả phần nhãn**, không chỉ ô vuông. Radio dùng khi các lựa chọn loại trừ nhau                                                                                        |
| **Switch**           | Bật/tắt tức thì             | Chỉ dùng cho thay đổi **có hiệu lực ngay** (ẩn/hiện sản phẩm). Nếu cần bấm Lưu mới có hiệu lực thì dùng Checkbox                                                                    |
| **Image Uploader**   | Form sản phẩm, banner, logo | Xem chi tiết bên dưới                                                                                                                                                               |

**Image Uploader** — dùng ở form sản phẩm, là nơi chủ cửa hàng thao tác nhiều nhất:

- Cho phép chọn **nhiều ảnh cùng lúc**, từ **thư viện hoặc chụp trực tiếp bằng camera** (quan trọng
  vì chủ shop chụp hàng bằng điện thoại ngay tại cửa hàng).
- **Ảnh đầu tiên là ảnh đại diện** — nói rõ điều này bằng nhãn trên ảnh đầu tiên, không bắt người
  dùng đoán. Đổi ảnh đại diện = kéo ảnh khác lên đầu.
- Kéo thả để sắp xếp lại; xóa được từng ảnh; mỗi ảnh có thanh tiến trình riêng khi đang tải.
- **Ảnh lỗi hoặc quá lớn bị từ chối riêng lẻ, các ảnh hợp lệ khác vẫn được giữ.** Không hủy cả mẻ
  vì một ảnh sai. Thông báo nói rõ tên ảnh bị từ chối và lý do bằng ngôn ngữ thường.

### 4.4 Feedback

| Component       | Dùng khi nào                             | Nguyên tắc & hành vi chính                                                                                                                         |
| --------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Toast**       | Xác nhận thao tác nhanh đã thành công    | Ngắn, một dòng, tự tắt sau ~3 giây. Mobile hiện ở đáy (trên thanh CTA), desktop ở góc trên phải. **Không dùng toast cho lỗi cần người dùng xử lý** |
| **Dialog**      | Xác nhận hành động không hoàn tác        | Nêu rõ **tên đối tượng cụ thể**. Nút phá hủy màu Danger, nút hủy bỏ đứng bên trái. Mobile hiển thị dạng bảng trượt từ dưới lên                     |
| **Alert**       | Thông tin quan trọng gắn với một khu vực | Bốn sắc thái: info / success / warning / danger. Đặt **ngay cạnh nội dung liên quan**, không đặt ở đầu trang nếu lỗi nằm ở cuối trang              |
| **Skeleton**    | Đang tải nội dung                        | Khối xám mờ **giữ đúng kích thước và vị trí** của nội dung thật, tránh trang nhảy khi tải xong                                                     |
| **Spinner**     | Đang xử lý trong một nút hoặc vùng nhỏ   | Chỉ dùng trong nút hoặc vùng nhỏ. **Không dùng spinner che cả trang**                                                                              |
| **Empty State** | Không có dữ liệu                         | Icon nhẹ + **một câu giải thích đời thường** + **một nút hành động**. Xem mục 7.3                                                                  |
| **Error State** | Không tải được hoặc thao tác thất bại    | Nói vấn đề + cách xử lý + nút thử lại. **Không hiển thị mã lỗi kỹ thuật.** Xem mục 7.4                                                             |

### 4.5 Data (Admin)

| Component             | Dùng khi nào                  | Nguyên tắc & hành vi chính                                                                                                                                                    |
| --------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Data Table**        | Danh sách Admin trên desktop  | Thông tin nhận diện ở cột trái, cột hành động ở cuối. Số căn phải, chữ căn trái. Xem mục 6.3                                                                                  |
| **List Card**         | Cùng danh sách đó trên mobile | 3–4 thông tin quan trọng nhất + **một hành động nhanh** theo ngữ cảnh. Cùng dữ liệu, khác cách trình bày — không phải màn hình khác                                           |
| **Filter Panel**      | Danh sách sản phẩm, đơn hàng  | Desktop: cột trái cố định, áp dụng ngay. Mobile: bảng trượt từ dưới với "Áp dụng" + "Xóa lọc". Bộ lọc đang bật hiển thị thành **chip gỡ được từng cái** + "Xóa tất cả bộ lọc" |
| **Stat Card**         | Dashboard                     | Nhãn + con số lớn + mức thay đổi so kỳ trước. **Bấm được** để đi tới danh sách đã lọc sẵn tương ứng                                                                           |
| **Timeline**          | Chi tiết đơn hàng (Admin)     | Lịch sử chuyển trạng thái theo thứ tự thời gian: ai làm, lúc nào, ghi chú gì                                                                                                  |
| **Date Range Picker** | Dashboard, Báo cáo            | Ưu tiên 4 lựa chọn nhanh **Hôm nay / 7 ngày qua / 30 ngày qua / Tháng này**; chọn khoảng tùy ý là tùy chọn phụ                                                                |

---

## 5. Screen Specification

> **Nguyên tắc:** phần này **không liệt kê và không thiết kế sẵn toàn bộ màn hình của hệ thống**.
> Chỉ tạo specification cho màn hình **khi feature chứa nó được đưa vào development**.

Đặc tả từng màn hình **không nằm trong tài liệu này**. Mỗi màn hình là một thư mục riêng, chứa
prompt Stitch, checklist duyệt–nghiệm thu và mockup đã duyệt cạnh nhau:

```text
docs/screens/phaseN/<mã>-<slug>/{prompt.md, checklist.md, mockups/}
```

Lý do tách: để `design.md` giữ đúng vai trò **guideline chung** và không phình to theo số màn
hình. 5/33 màn hình đã chiếm 548 dòng; nếu để lại thì tài liệu này sẽ vượt 4500 dòng.

Xem [`docs/screens/README.md`](./screens/README.md) — nơi chứa:

- **Khuôn bắt buộc của `prompt.md` và `checklist.md`** (Phạm vi đã chốt → Kiểm mockup khi duyệt →
  Kiểm hành vi khi implement) và quy tắc khi viết
- **Bảng theo dõi 33 màn hình** với cột `Trạng thái`
- Đường dẫn tới `prompt.md`, `checklist.md` và `mockups/` của từng màn hình đã đặc tả
- [`de-xuat-chua-duyet.md`](./screens/de-xuat-chua-duyet.md) — những điểm cố ý chưa đưa vào bản
  thiết kế, chờ user quyết

Mục 1–4 và 6–7 của tài liệu này vẫn là nguồn tham chiếu cho mọi `checklist.md`.

## 6. Design Rules

### 6.1 Product

- **Hình ảnh sản phẩm rõ ràng.** Tỷ lệ 1:1 đồng nhất, nền trắng, không cắt méo, không cắt mất
  sản phẩm.
- **Tên sản phẩm dễ đọc.** Tối đa 2 dòng, không viết tắt, không nhồi từ khóa.
- **Giá bán nổi bật.** Trên thẻ sản phẩm, giá là thông tin dễ nhìn thứ hai sau ảnh.
- **Giá khuyến mãi phân biệt rõ.** Giá mới màu cam đứng trước; giá gốc gạch ngang, mờ, nhỏ hơn,
  đứng sau. Nhãn `-20%` đặt trên ảnh.
- **Trạng thái còn/hết hàng rõ ràng.** Đúng 3 nhãn ở mục 1.3. `Sắp hết hàng` luôn kèm số lượng
  còn lại — đây là thông tin thúc đẩy quyết định mua.
- **CTA mua hàng dễ nhận biết.** Nút "Thêm vào giỏ" là nút Primary duy nhất trên trang chi tiết.
- **Sản phẩm hết hàng vẫn hiển thị**, nhưng bị làm mờ, có nhãn, không có nút thêm giỏ, và **luôn
  được xếp xuống cuối danh sách** bất kể đang sắp xếp theo tiêu chí nào.
- **Sản phẩm không có biến thể thì không hiển thị bộ chọn biến thể** ở bất kỳ đâu — Storefront,
  giỏ hàng, chi tiết đơn hay Admin.

### 6.2 Form

- **Label rõ ràng, luôn hiển thị bên trên ô nhập.** Không dùng placeholder thay label — khi người
  dùng bắt đầu gõ thì placeholder biến mất và họ không còn biết ô đó là gì.
- **Validation ngay tại nơi xảy ra lỗi.** Thông báo đặt ngay dưới trường lỗi, viền trường chuyển
  sang màu Danger. Khi submit thất bại, **cuộn tới trường lỗi đầu tiên** và focus vào đó.
- Kiểm tra khi người dùng rời khỏi trường (blur), không kiểm tra khi đang gõ chữ đầu tiên.
- **Error message dễ hiểu.** Nói **cái gì sai** và **phải làm gì**. Không mã lỗi, không tên trường
  kỹ thuật, không thuật ngữ.

  | Nên                                                                        | Không nên                      |
  | -------------------------------------------------------------------------- | ------------------------------ |
  | "Vui lòng nhập số điện thoại để cửa hàng liên hệ giao hàng."               | "phone: required"              |
  | "Số điện thoại chưa đúng định dạng. Ví dụ: 0912345678."                    | "Invalid phone format (E.164)" |
  | "Mã _SONLOC50_ áp dụng cho đơn từ 300.000đ. Đơn của bạn hiện là 250.000đ." | "PROMO_MIN_ORDER_NOT_MET"      |

  Giọng văn của các thông báo nghiệp vụ đã được viết sẵn trong tài liệu kiến trúc — dùng lại nguyên
  văn, không tự diễn đạt lại.

- **Không yêu cầu thông tin không cần thiết.** Checkout chỉ có 4 trường khách phải nhập: Họ tên,
  Số điện thoại, Địa chỉ, Ghi chú (không bắt buộc). **Không bắt đăng ký để đặt hàng.**
- **Trường bắt buộc đánh dấu `*`**, và ghi chú "\* Thông tin bắt buộc" một lần ở đầu form.
- **Cảnh báo khi rời form còn thay đổi chưa lưu** (áp dụng cho form Admin).
- Nút Lưu luôn trong tầm với: **cố định ở đáy trên mobile**; ở đầu và cuối form trên desktop.

### 6.3 Table

Bảng Admin phải **quét được bằng mắt**, vì chủ cửa hàng thường chỉ liếc qua để tìm một dòng.

- **Thông tin nhận diện nằm bên trái**: mã đơn, tên sản phẩm, tên khách hàng — đây là thứ mắt tìm
  đầu tiên.
- Thứ tự cột đi theo mức độ quan trọng, không theo thứ tự trong cơ sở dữ liệu.
- **Số căn phải** (giá, số lượng, tồn kho), **chữ căn trái**, dùng chữ số tabular để thẳng cột.
- **Cột hành động nằm cuối cùng**, cố định khi cuộn ngang nếu bảng rộng.
- Mỗi dòng có **một hành động chính rõ ràng**; các hành động phụ nằm trong menu `…`.
- **Hành động phá hủy không bao giờ nằm cạnh hành động thường dùng** — tránh bấm nhầm.
- Bảng có bộ lọc và ô tìm kiếm **ngay từ đầu**, kể cả khi mới có ít dữ liệu, vì số lượng sản phẩm
  sẽ tăng nhanh.
- **Responsive:** trên mobile chuyển hẳn sang dạng thẻ (`List Card`), giữ 3–4 thông tin quan trọng
  nhất và một hành động nhanh. **Không cho bảng cuộn ngang trên điện thoại.**
- Có phân trang hoặc "Xem thêm" — không tải toàn bộ danh sách cùng lúc.

### 6.4 Button

| Loại            | Hình thái                                      | Dùng cho                                         | Ràng buộc                               |
| --------------- | ---------------------------------------------- | ------------------------------------------------ | --------------------------------------- |
| **Primary**     | Nền `--primary`, chữ trắng                     | Hành động chính của màn hình                     | **Tối đa một nút Primary mỗi màn hình** |
| **Secondary**   | Nền trắng, viền `--border`, chữ `--foreground` | Hành động phụ (Hủy, Quay lại, Xem thêm)          | Không giới hạn số lượng                 |
| **Ghost**       | Không nền, không viền, chữ `--primary`         | Hành động nhẹ trong danh sách, liên kết dạng nút | Dùng tiết chế                           |
| **Destructive** | Nền `--destructive` hoặc viền đỏ + chữ đỏ      | Xóa, Hủy đơn                                     | **Luôn kèm bước xác nhận**              |

Quy tắc chung:

- Chiều cao tối thiểu **44px**; trên mobile, nút hành động chính **rộng hết chiều ngang**.
- Nhãn nút là **động từ nói rõ việc sẽ xảy ra**: "Đặt hàng", "Lưu sản phẩm", "Xác nhận đơn" —
  không dùng "OK", "Submit", "Gửi".
- **Trạng thái đang xử lý:** nút hiển thị spinner + chữ đổi thành dạng đang diễn ra ("Đang đặt
  hàng…") và **bị khóa**. Nút "Đặt hàng" bị vô hiệu hóa ngay sau lần bấm đầu tiên để không tạo
  trùng đơn.
- **Trạng thái vô hiệu hóa phải giải thích được.** Nếu một nút bị khóa, phải có chữ ngay gần đó nói
  vì sao — ví dụ "Giỏ hàng có sản phẩm đã hết hàng, vui lòng xóa để tiếp tục".

### 6.5 Confirmation

Mọi hành động **không hoàn tác được** phải qua một bước xác nhận, bằng Dialog:

| Hành động               | Nội dung xác nhận phải nêu                                              |
| ----------------------- | ----------------------------------------------------------------------- |
| Xóa sản phẩm            | Tên sản phẩm cụ thể                                                     |
| Xóa danh mục            | Tên danh mục + số sản phẩm đang thuộc danh mục đó                       |
| Xóa ảnh sản phẩm        | Ảnh nào, và nếu là ảnh đại diện thì báo rõ ảnh nào sẽ thay thế          |
| Hủy đơn hàng            | Mã đơn + hệ quả (hoàn lại tồn kho nếu đã trừ) + **bắt buộc nhập lý do** |
| Xóa khuyến mãi          | Tên chương trình + trạng thái đang chạy hay chưa                        |
| Xóa tài khoản nhân viên | Tên và email của tài khoản                                              |

Cấu trúc Dialog:

- **Tiêu đề là câu hỏi cụ thể**, có tên đối tượng: "Xóa sản phẩm _Nồi chiên không dầu 5L_?"
- **Nội dung nói rõ hệ quả**, đặc biệt là những gì không lấy lại được.
- **Nút phá hủy màu Danger, đặt bên phải; nút "Hủy bỏ" đặt bên trái** và là nút được focus mặc định.
- Nhãn nút phá hủy nhắc lại hành động ("Xóa sản phẩm"), không phải "Đồng ý".
- Trên mobile, Dialog hiển thị dạng **bảng trượt từ dưới lên**, hai nút xếp dọc, nút phá hủy ở dưới.

**Không dùng Dialog cho** những việc đảo ngược được dễ dàng (ẩn/hiện sản phẩm, đổi số lượng trong
giỏ) — những việc đó chỉ cần một toast xác nhận.

---

## 7. UI States

Sáu trạng thái dưới đây là bộ chuẩn. **Không phải màn hình nào cũng có đủ sáu** — chỉ thiết kế
trạng thái phù hợp với hành vi thực tế của màn hình đó. Nhưng khi một trạng thái tồn tại, nó phải
được thể hiện theo đúng quy tắc ở đây.

### 7.1 Default

Trạng thái có dữ liệu bình thường. Đây là trạng thái được thiết kế trước, các trạng thái còn lại
được suy ra từ nó.

### 7.2 Loading

- Dùng **skeleton**, không dùng spinner che trang. Skeleton phải **giữ đúng kích thước và vị trí**
  của nội dung thật để trang không nhảy khi tải xong.
- Thao tác trong một nút → spinner **bên trong nút** + khóa nút.
- Tải thêm dữ liệu vào danh sách có sẵn → skeleton **nối vào cuối**, phần đã hiển thị giữ nguyên,
  không đổi vị trí cuộn.
- Ô ảnh luôn được đặt chỗ trước bằng tỷ lệ cố định.

### 7.3 Empty

Công thức bắt buộc: **icon nhẹ + một câu giải thích đời thường + một nút hành động**.
Nguyên tắc PRD: _không bao giờ để người dùng bế tắc_ — mọi trạng thái rỗng đều phải có lối đi tiếp.

| Ngữ cảnh                      | Câu giải thích                                                                                                  | Nút hành động         |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------- |
| Giỏ hàng trống                | "Giỏ hàng của bạn đang trống"                                                                                   | Bắt đầu mua sắm       |
| Không có kết quả tìm kiếm     | "Không tìm thấy sản phẩm nào phù hợp với _máy xay_" + gợi ý kiểm tra lại chính tả + danh sách sản phẩm bán chạy | Xem tất cả sản phẩm   |
| Danh mục chưa có sản phẩm     | "Danh mục này chưa có sản phẩm nào"                                                                             | Xem danh mục khác     |
| Admin chưa có sản phẩm        | "Bạn chưa có sản phẩm nào. Thêm sản phẩm đầu tiên để bắt đầu bán hàng."                                         | + Thêm sản phẩm       |
| Admin chưa có đơn hàng        | "Chưa có đơn hàng nào. Đơn hàng mới sẽ xuất hiện ở đây."                                                        | Xem sản phẩm đang bán |
| Danh sách đã lọc không còn gì | "Không có đơn hàng nào khớp với bộ lọc hiện tại"                                                                | Xóa tất cả bộ lọc     |

**Dashboard khi cửa hàng chưa có dữ liệu** là một trường hợp riêng: **không hiển thị các ô chỉ số
bằng 0** — đó là trải nghiệm nản lòng. Thay vào đó hiển thị **màn hình hướng dẫn khởi đầu**: các
bước cần làm (tạo danh mục → thêm sản phẩm → cài đặt cửa hàng), mỗi bước có nút đi thẳng tới đó.

### 7.4 Error

- **Đặt ngay cạnh chỗ gây lỗi.** Lỗi của một trường nằm dưới trường đó; lỗi của cả form nằm ngay
  trên nút submit; lỗi tải dữ liệu nằm trong đúng khu vực không tải được.
- **Nói rõ vấn đề và cách xử lý.** Luôn có một hành động: thử lại, quay lại, hoặc liên hệ cửa hàng.
- **Không bao giờ hiển thị mã lỗi kỹ thuật, stack trace hay tên trường trong cơ sở dữ liệu.**
- Lỗi hệ thống (không tải được trang) → trang lỗi có nút "Thử lại" + liên kết về trang chủ.
- Trang 404 → giải thích ngắn + ô tìm kiếm + liên kết tới các danh mục chính.

### 7.5 Success

- Thao tác nhỏ → **toast** ngắn, tự tắt (thêm vào giỏ, lưu tồn kho, đổi trạng thái đơn).
- Thao tác lớn → **màn hình kết quả riêng**. Màn hình "Đặt hàng thành công" phải có:
  **mã đơn hàng hiển thị nổi bật và sao chép được** (khách sẽ đọc mã này qua điện thoại),
  tóm tắt đơn, hướng dẫn bước tiếp theo, và nút tra cứu đơn hàng.
- Không dùng animation ăn mừng, không confetti.

### 7.6 Disabled

- Phần tử bị vô hiệu hóa giảm độ đậm nhưng **vẫn phải đọc được** (tương phản tối thiểu 3:1).
- **Luôn giải thích được lý do.** Không có nút nào bị khóa mà không có chữ nào giải thích ở gần đó.
- Ưu tiên **khóa nút kèm lời giải thích** hơn là ẩn nút đi — ẩn khiến người dùng tưởng tính năng
  không tồn tại.
- Biến thể hết hàng: hiển thị, bị khóa, có dấu hiệu hình dạng rõ ràng, không chỉ nhạt màu.

### 7.7 Trạng thái riêng của giỏ hàng

Giỏ hàng được kiểm tra lại với dữ liệu thật mỗi lần mở, nên mỗi dòng trong giỏ có thể rơi vào **bốn
tình huống bắt buộc phải thiết kế**:

| Tình huống                                 | Cách hiển thị                                                                                                                                                |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Sản phẩm không còn bán (đã xóa hoặc bị ẩn) | Dòng bị làm mờ, gắn nhãn "Sản phẩm không còn bán", **không tính vào tổng tiền**, kèm nút "Xóa khỏi giỏ"                                                      |
| Sản phẩm đã hết hàng                       | Dòng bị làm mờ, gắn nhãn `Hết hàng`, không tính vào tổng, **chặn thanh toán cho tới khi người dùng xóa dòng đó** — nút Thanh toán bị khóa kèm chữ giải thích |
| Số lượng vượt quá tồn kho                  | **Tự động hạ xuống mức tối đa còn lại** + thông báo rõ ràng ngay trên dòng: "Chỉ còn 2 sản phẩm, số lượng đã được điều chỉnh"                                |
| Giá đã thay đổi                            | Hiển thị giá mới + ghi chú ngay dòng đó: "Giá sản phẩm này vừa được cập nhật"                                                                                |

Trong cả bốn trường hợp, **tổng tiền luôn phản ánh đúng những dòng còn hợp lệ**, và người dùng
không bao giờ bị kẹt — luôn có một hành động để đi tiếp.

### 7.8 Trạng thái chờ thanh toán chuyển khoản

Thanh toán online của Sonloc là **chuyển khoản ngân hàng đối soát tự động**, không phải trang thanh
toán của bên thứ ba. Vì vậy có một màn hình chờ mà thiết kế phải xử lý cẩn thận:

- Màn hình hiển thị **mã QR chuyển khoản**, **số tiền**, và **nội dung chuyển khoản chính là mã đơn
  hàng** — ba thông tin này phải to, rõ, và **sao chép được từng phần**.
- Có trạng thái chờ tự động cập nhật khi cửa hàng nhận được tiền, kèm chữ trấn an: "Đang chờ xác
  nhận chuyển khoản…".
- **Người dùng phải luôn có lối thoát.** Nếu chưa chuyển hoặc không chuyển nữa: đơn hàng vẫn tồn
  tại ở trạng thái `Chờ xác nhận` và chưa thanh toán; màn hình phải nói rõ điều đó và cho họ
  **quay lại thanh toán sau qua link tra cứu đơn**, hoặc **đổi sang thanh toán khi nhận hàng (COD)**.
- **Không thiết kế** thanh toán bằng thẻ quốc tế hay ví điện tử — không nằm trong phạm vi.

---

## 8. Screen Design Workflow

Khi bắt đầu một feature mới, đi theo đúng 10 bước:

```mermaid
graph TD
    A["1. Đọc PRD — feature này giải quyết gì"] --> B["2. Đọc architecture.md — dữ liệu và luồng nghiệp vụ"]
    B --> C["3. Đọc design.md — token, component, rule đã có"]
    C --> D["4. Xác định các màn hình cần thiết cho feature"]
    D --> E["5. Viết checklist.md + prompt.md trong docs/screens/"]
    E --> F["6. Tạo màn hình trên Stitch"]
    F --> G["7. User review"]
    G -->|Cần sửa| H["8. Chỉnh sửa"]
    H --> G
    G -->|Đạt| I["9. User approve"]
    I --> J["10. Implement"]
```

Ràng buộc của quy trình:

- **Bước 7 — User review là bắt buộc.** Không chuyển sang implement khi màn hình chưa được duyệt.
- **Chỉ thiết kế màn hình thuộc feature hiện tại.** Không tạo trước màn hình của feature chưa
  triển khai, kể cả khi "tiện tay".
- Mọi màn hình mới phải **tái sử dụng component ở mục 4**. Nếu buộc phải thêm component mới, bổ
  sung nó vào mục 4 **trước**, để màn hình sau còn dùng lại.
- Nếu trong lúc thiết kế phát hiện PRD hoặc kiến trúc thiếu/mâu thuẫn, **dừng lại và hỏi user** —
  không tự quyết định thay và cũng không tự mở rộng phạm vi.
- Sau khi user approve, cập nhật cột `Trạng thái` ở bảng theo dõi trong [`docs/screens/README.md`](./screens/README.md).

---

## 9. Design Checklist

Dùng danh sách này để duyệt **từng màn hình** trước khi chuyển sang implement.

- [ ] Đúng yêu cầu trong PRD (đối chiếu với phần Tiêu chí chấp nhận của tính năng tương ứng)
- [ ] Đúng architecture / business flow (dữ liệu hiển thị đều có thật, trạng thái chuyển đúng luồng)
- [ ] Layout rõ ràng, thông tin quan trọng nhất nằm ở trên
- [ ] CTA chính rõ ràng và **chỉ có một** trên màn hình
- [ ] User flow hoàn chỉnh — từ màn hình này đi tiếp được và quay lại được
- [ ] Loading state phù hợp (skeleton giữ đúng vị trí, không làm nhảy layout)
- [ ] Empty state phù hợp (một câu giải thích + một hành động)
- [ ] Error state phù hợp (đặt cạnh chỗ lỗi, không có mã lỗi kỹ thuật)
- [ ] Responsive hợp lý ở cả ba khung: mobile 390px, tablet 768px, desktop 1440px
- [ ] Consistent với các màn hình đã duyệt (token, component, cách hiển thị giá và trạng thái)
- [ ] Không thêm feature ngoài scope

Kiểm tra nhanh riêng cho Sonloc:

- [ ] Giá hiển thị đúng định dạng `250.000đ`, **không có chỗ nào viết `250k`**
- [ ] Nhãn trạng thái đơn và nhãn tồn kho dùng đúng chữ và đúng màu ở mục 1.3
- [ ] Ảnh sản phẩm tỷ lệ 1:1, có trạng thái khi thiếu ảnh
- [ ] Vùng chạm ≥ 44px, nút chính trong tầm ngón cái trên mobile
- [ ] Hành động không hoàn tác đều có bước xác nhận nêu rõ tên đối tượng
- [ ] Màn hình Admin có phân biệt những gì **STAFF không được thấy** (doanh thu, Báo cáo, Cài đặt)
- [ ] Sản phẩm không có biến thể **không lộ** bộ chọn biến thể ở bất kỳ đâu

---

**Bước tiếp theo trong luồng làm việc:** sau khi tài liệu này được duyệt, chuyển sang
[`docs/plan.md`](./plan.md) — kế hoạch triển khai theo từng feature. Khi feature đầu tiên vào
development, viết `checklist.md` và `prompt.md` trong [`docs/screens/`](./screens/) cho đúng những màn hình của
feature đó, rồi dựng UI trên Stitch để user review.
