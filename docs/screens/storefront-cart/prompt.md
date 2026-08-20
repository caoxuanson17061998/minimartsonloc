# Stitch Design Prompt: Shopping Cart (Giỏ hàng)

## Project & Design System
- Project ID: `4864851280584991768`
- Design System ID: `assets/2315625824942541585`
- Screen Cart: `df4d5be7ee8f4983af1ea4cb2906ab2f`

## Features
- Danh sách sản phẩm trong giỏ (ảnh 1:1, tên sản phẩm, biến thể, giá gốc, giá khuyến mãi cam #EA580C).
- Bộ chọn số lượng (+ / -) với kích thước tối thiểu 44x44px.
- Xóa sản phẩm khỏi giỏ hàng.
- Xử lý 4 tình huống bất thường:
  1. Sản phẩm ẩn/xóa.
  2. Sản phẩm hết hàng (nhãn đỏ, khóa nút đặt hàng cho đến khi xóa).
  3. Tồn kho giảm (tự hạ số lượng kèm banner cảnh báo vàng #D97706).
  4. Giá thay đổi (hiển thị giá cập nhật).
- Cột tóm tắt đơn hàng (Sticky summary card): Tạm tính, giảm giá, phí ship tạm tính (Freeship nếu >= 500k), tổng thanh toán.
- Nút Primary "Tiến hành đặt hàng" (#1D4ED8).
- Trạng thái giỏ rỗng với CTA tiếp tục mua sắm.
