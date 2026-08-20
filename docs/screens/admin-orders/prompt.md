# Stitch Design Prompt: Admin Orders Management (Danh sách & Chi tiết Đơn hàng)

## Project & Design System
- Project ID: `4864851280584991768`
- Design System ID: `assets/2315625824942541585`
- Screen Order List: `5b6e3da1f0244183b2634bfd6a1feed3`
- Screen Order Detail: `e38ac5ac36174ff7b203f3f7d3f65f84`

## 1. Danh sách đơn hàng (Admin Order List)
- **Features:**
  - Header với tiêu đề "Quản lý đơn hàng", bộ lọc 5 trạng thái (Tất cả, Chờ xác nhận, Đã xác nhận, Đang giao, Đã giao, Đã hủy) kèm badge số lượng.
  - Ô tìm kiếm mã đơn / tên / SĐT + lọc ngày.
  - Bảng dữ liệu desktop và thẻ mobile.
  - Badge 5 màu chuẩn:
    * Chờ xác nhận: Vàng cam `#D97706` / `#FFFBEB` (nổi bật)
    * Đã xác nhận: Xanh dương `#2563EB` / `#EFF6FF`
    * Đang giao: Tím `#7C3AED` / `#F5F3FF`
    * Đã giao: Xanh lá `#16A34A` / `#F0FDF4`
    * Đã hủy: Xám `#64748B` / `#F1F5F9`
  - SĐT bấm gọi trực tiếp `tel:`.
  - Nút hành động nhanh: Xem chi tiết, Xác nhận đơn.

## 2. Chi tiết đơn hàng (Admin Order Detail & FSM)
- **Features:**
  - Tiêu đề mã đơn to rõ `SL260820-001`, ngày đặt, badge trạng thái đơn và badge trạng thái thanh toán riêng biệt (`Chưa thanh toán` / `Đã thanh toán`).
  - Thẻ thông tin khách hàng: Tên, SĐT gọi điện thoại trực tiếp, Địa chỉ nhận hàng, Ghi chú đơn hàng.
  - Thẻ sản phẩm đã mua (Snapshot bất biến): Ảnh 1:1, Tên SP, Biến thể, Đơn giá, Số lượng, Thành tiền.
  - Tóm tắt chi phí: Tạm tính, Phí vận chuyển, Mã giảm giá / tiền giảm, Tổng thanh toán nổi bật.
  - Thanh công cụ chuyển trạng thái FSM:
    * Xác nhận đơn (trừ kho)
    * Giao hàng
    * Hoàn tất giao hàng
    * Hủy đơn (mở modal nhập lý do hủy)
  - Lịch sử xử lý đơn (Timeline audit log): Thời gian, Người thực hiện (Chủ shop / Nhân viên / Khách hàng / Hệ thống), Hành động chuyển trạng thái, Ghi chú.
