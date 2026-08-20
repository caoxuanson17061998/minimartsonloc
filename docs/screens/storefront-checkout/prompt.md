# Stitch Design Prompt: Checkout One-Page (Trang thanh toán)

## Project & Design System
- Project ID: `4864851280584991768`
- Design System ID: `assets/2315625824942541585`
- Screen Checkout: `ca54fc4158d8481dbff7d1f0f0c3cfe3`

## Features
- One-page Checkout (Guest checkout không bắt buộc đăng nhập).
- Form thông tin người nhận: Họ tên, Số điện thoại (chuẩn VN), Địa chỉ giao hàng chi tiết, Ghi chú đơn hàng.
- Phương thức thanh toán: COD (Thanh toán khi nhận hàng) hoặc Chuyển khoản VietQR qua SePay.
- Ô nhập mã giảm giá Coupon Voucher + Nút áp dụng.
- Tóm tắt đơn hàng: Danh sách sản phẩm rút gọn, Tạm tính, Giảm giá voucher, Phí vận chuyển (Freeship nếu đạt ngưỡng), Tổng thanh toán.
- Nút "Đặt hàng ngay" (#1D4ED8) kèm chống double-submit (Idempotency Key).
- Màn hình đặt hàng thành công: Mã đơn hàng to rõ `SLyymmdd-xxx` kèm nút Sao chép (Copy).
