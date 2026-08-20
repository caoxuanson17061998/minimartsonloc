# PRD — Minimart Sonloc

| Thông tin | Nội dung |
| --- | --- |
| Tên sản phẩm | Minimart Sonloc |
| Loại sản phẩm | Website bán đồ gia dụng (Storefront + Admin quản trị) |
| Phiên bản tài liệu | 1.0 |
| Ngày cập nhật | 17/08/2026 |
| Trạng thái | Đã duyệt |
| Bước kế tiếp | `docs/architecture.md` + `docs/design.md` |

> Tài liệu này chỉ mô tả **trải nghiệm người dùng, hành vi giao diện và tiêu chí chấp nhận**.
> Mọi nội dung về công nghệ, cấu trúc dữ liệu và giải pháp kỹ thuật thuộc về tài liệu kiến trúc ở bước sau.

---

## 📌 Tổng quan sản phẩm

### 1. Vấn đề cần giải quyết

Các hộ kinh doanh đồ gia dụng nhỏ hiện đã có cửa hàng offline nhưng chưa có cách bán hàng trên Internet.
Họ gặp ba khó khăn chính:

- **Không đưa được sản phẩm lên mạng.** Hàng hóa chỉ tồn tại trên kệ, khách ở xa không biết cửa hàng có gì, giá bao nhiêu.
- **Không có kênh nhận đơn có tổ chức.** Đơn hàng đến rải rác qua điện thoại và tin nhắn, dễ sót đơn, dễ nhầm địa chỉ, không tra cứu lại được.
- **Không nắm được tình hình kinh doanh.** Doanh thu, hàng bán chạy, hàng sắp hết đều nằm trong trí nhớ hoặc sổ tay.

Các nền tảng thương mại điện tử hiện có thì quá phức tạp so với nhu cầu của họ: quá nhiều tính năng, quá nhiều bước cấu hình,
và đòi hỏi mức độ am hiểu công nghệ mà chủ cửa hàng không có.

### 2. Mục tiêu sản phẩm

Minimart Sonloc là một website bán hàng **đủ dùng và đủ đơn giản** cho một cửa hàng đồ gia dụng.

Mục tiêu với **chủ cửa hàng**:

- Tự đưa sản phẩm lên website mà không cần ai hỗ trợ kỹ thuật.
- Nhận và xử lý đơn hàng online ở một nơi duy nhất.
- Biết ngay tình hình bán hàng trong vòng vài giây khi mở Dashboard.
- Làm được toàn bộ các việc trên **bằng điện thoại**.

Mục tiêu với **khách hàng**:

- Tìm được sản phẩm cần mua trong vài thao tác.
- Nhìn thấy rõ hình ảnh, giá, khuyến mãi và tình trạng còn hàng trước khi quyết định.
- Đặt hàng nhanh, không phải đăng ký tài khoản nếu không muốn.
- Biết đơn hàng của mình đang ở đâu.

### 3. Nhóm sản phẩm kinh doanh

Đồ điện gia dụng · Bát, đũa, thìa, dĩa · Cốc, chén, ly · Nồi, chảo · Dụng cụ nhà bếp ·
Đồ dùng vệ sinh · Đồ dùng sinh hoạt · Phụ kiện và đồ gia dụng khác.

Quy mô dự kiến: từ vài chục đến vài nghìn sản phẩm.

### 4. Người dùng mục tiêu

#### Nhóm 1 — Chủ cửa hàng (người dùng chính của Admin)

| Đặc điểm | Hệ quả với thiết kế sản phẩm |
| --- | --- |
| Không am hiểu nhiều về công nghệ | Dùng từ ngữ đời thường, không dùng thuật ngữ kỹ thuật; mỗi màn hình chỉ làm một việc |
| Đã có cửa hàng offline, bận bán hàng trực tiếp | Thao tác thường dùng phải xong trong 1–2 chạm; không bắt điền dữ liệu không cần thiết |
| Có vài chục đến vài nghìn sản phẩm | Danh sách phải có tìm kiếm và bộ lọc ngay từ đầu, không giả định danh sách ngắn |
| Muốn tự quản lý website | Không có bước nào bắt buộc phải nhờ kỹ thuật viên |
| Thường dùng điện thoại để quản lý | Toàn bộ Admin phải dùng được trọn vẹn trên màn hình điện thoại |

#### Nhóm 2 — Nhân viên cửa hàng

Hỗ trợ chủ cửa hàng các việc hằng ngày: quản lý sản phẩm, xử lý đơn hàng, kiểm tra tồn kho, cập nhật trạng thái đơn.
Nhân viên dùng chung khu vực Admin nhưng **không thấy các chức năng nhạy cảm**: báo cáo doanh thu và cài đặt cửa hàng.

#### Nhóm 3 — Khách hàng

- Chủ yếu truy cập bằng **điện thoại**.
- Muốn tìm sản phẩm nhanh, ít kiên nhẫn với các bước thừa.
- Quan tâm nhất tới: **giá, hình ảnh, tình trạng còn hàng, khuyến mãi và phí vận chuyển**.
- Muốn quá trình đặt hàng ngắn gọn; nhiều người sẽ bỏ giữa chừng nếu bị bắt đăng ký tài khoản.

### 5. Các quyết định phạm vi đã chốt

| Chủ đề | Quyết định cho phiên bản đầu |
| --- | --- |
| Tài khoản khách hàng | Đặt hàng **không cần đăng nhập** (guest checkout). Tra cứu đơn bằng **mã đơn + số điện thoại**. Đăng ký tài khoản là **tùy chọn**, dùng để xem lịch sử mua hàng. |
| Thanh toán | **COD** (thanh toán khi nhận hàng) và **thanh toán online qua SePay**. Khách chọn một trong hai khi checkout. |
| Phí vận chuyển | **Một mức phí cố định** do chủ cửa hàng cấu hình, **miễn phí** khi giá trị đơn vượt ngưỡng cấu hình. |
| Biến thể sản phẩm | Hỗ trợ **biến thể đơn giản với một thuộc tính** (ví dụ: size, hoặc màu, hoặc dung tích). Mỗi biến thể có giá và tồn kho riêng. Sản phẩm không có biến thể là trường hợp mặc định. |
| Ngôn ngữ & tiền tệ | Tiếng Việt, đơn vị VNĐ. |

### 6. Nguyên tắc sản phẩm

1. **Mobile-first, không phải mobile-cũng-được.** Mọi màn hình được thiết kế cho điện thoại trước, màn hình lớn là bản mở rộng.
2. **Ít bước nhất có thể.** Mỗi bước thừa trong luồng đặt hàng là một phần khách hàng bị mất.
3. **Ngôn ngữ đời thường.** Không dùng thuật ngữ kỹ thuật ở bất kỳ đâu người dùng nhìn thấy.
4. **Không bao giờ để người dùng bế tắc.** Mọi trạng thái rỗng, lỗi hoặc không tìm thấy đều phải kèm một hành động tiếp theo rõ ràng.
5. **Thông tin quan trọng nhất hiển thị trước.** Với khách: ảnh, giá, còn hàng. Với chủ shop: đơn cần xử lý, hàng sắp hết.

---

## 🎨 Định hướng Thiết kế & Bố cục

### 1. Nguyên tắc thị giác

- **Hiện đại, sạch sẽ, nhiều khoảng trắng.** Ưu tiên sự dễ đọc hơn là mật độ thông tin.
- **Hình ảnh sản phẩm là nhân vật chính.** Ảnh lớn, tỷ lệ đồng nhất trên toàn bộ website, không bị cắt méo.
- **Giá bán là thông tin dễ nhìn thứ hai.** Cỡ chữ lớn, đậm, tương phản cao. Khi có khuyến mãi: giá mới nổi bật, giá cũ gạch ngang và mờ hơn.
- **CTA rõ ràng, duy nhất trên mỗi màn hình.** Mỗi màn hình có đúng một hành động chính nổi bật nhất (ví dụ "Thêm vào giỏ", "Đặt hàng").
- **Hạn chế hiệu ứng.** Chuyển động chỉ dùng để phản hồi thao tác, không dùng để trang trí.
- **Chữ đủ lớn.** Nội dung chính không nhỏ hơn cỡ chữ đọc thoải mái trên điện thoại ở khoảng cách bình thường.
- **Vùng chạm đủ rộng.** Mọi nút và liên kết trên mobile phải chạm trúng dễ dàng bằng ngón tay cái.
- **Phù hợp khách hàng phổ thông.** Thân thiện, gần gũi; không tối giản đến mức khó hiểu, không hoa mỹ đến mức rối.

### 2. Bố cục Storefront (website khách hàng)

**Header** (luôn hiển thị, thu gọn trên mobile):

- Logo cửa hàng — bấm vào quay về trang chủ.
- Ô tìm kiếm — trên mobile có thể là biểu tượng mở ra ô tìm kiếm toàn màn hình.
- Danh mục sản phẩm — trên mobile nằm trong menu trượt.
- Giỏ hàng — kèm số lượng sản phẩm đang có.
- Tài khoản — Đăng nhập / Tra cứu đơn hàng.

**Vùng nội dung trang chủ** (theo thứ tự ưu tiên từ trên xuống):

1. Banner / khuyến mãi đang chạy.
2. Danh mục sản phẩm.
3. Sản phẩm nổi bật.
4. Sản phẩm bán chạy.
5. Sản phẩm mới.
6. CTA dẫn tới danh sách toàn bộ sản phẩm.

**Footer**: thông tin cửa hàng, địa chỉ, số điện thoại, giờ mở cửa, chính sách giao hàng và đổi trả, liên kết tới các danh mục chính.

### 3. Bố cục Admin (quản trị cửa hàng)

Điều hướng chính gồm 9 mục: **Dashboard · Đơn hàng · Sản phẩm · Danh mục · Tồn kho · Khách hàng · Khuyến mãi · Báo cáo · Cài đặt**.

- Trên desktop: thanh điều hướng dọc bên trái, luôn hiển thị.
- Trên mobile: menu trượt, kèm thanh điều hướng dưới cho 4 mục dùng nhiều nhất (Dashboard, Đơn hàng, Sản phẩm, Tồn kho).
- Mục **Đơn hàng** hiển thị số đơn đang chờ xử lý ngay trên nhãn điều hướng.

### 4. Quy ước hiển thị dùng chung

**Giá tiền:** luôn hiển thị đầy đủ theo định dạng Việt Nam, có dấu phân cách hàng nghìn và hậu tố đơn vị (ví dụ: `250.000đ`). Không viết tắt thành `250k` ở bất kỳ đâu.

**Nhãn tình trạng tồn kho:**

| Nhãn | Khi nào hiển thị |
| --- | --- |
| Còn hàng | Số lượng tồn lớn hơn ngưỡng sắp hết |
| Sắp hết hàng | Số lượng tồn còn ít, bằng hoặc dưới ngưỡng cấu hình (kèm số lượng còn lại) |
| Hết hàng | Số lượng tồn bằng 0 |

**Nhãn trạng thái đơn hàng:** `Chờ xác nhận` · `Đã xác nhận` · `Đang giao` · `Đã giao` · `Đã hủy`.
Mỗi trạng thái có một màu riêng, dùng thống nhất ở cả Storefront và Admin.

**Trạng thái rỗng (empty state):** mỗi trạng thái rỗng gồm một câu giải thích ngắn bằng ngôn ngữ đời thường và một nút hành động tiếp theo.
Ví dụ: giỏ hàng rỗng → "Giỏ hàng của bạn đang trống" + nút "Bắt đầu mua sắm".

**Trạng thái đang tải:** hiển thị khung xám mờ giữ đúng vị trí nội dung sắp xuất hiện, tránh việc bố cục nhảy khi tải xong.

**Hiển thị lỗi:** thông báo lỗi đặt ngay cạnh chỗ gây lỗi, nói rõ vấn đề và cách xử lý bằng ngôn ngữ đời thường.
Không hiển thị mã lỗi kỹ thuật cho người dùng.

**Xác nhận hành động không hoàn tác được:** mọi thao tác xóa hoặc hủy đều cần một bước xác nhận, nêu rõ đối tượng bị ảnh hưởng.

### 5. Ưu tiên mobile — khác biệt giữa mobile và desktop

| Khu vực | Trên mobile | Trên desktop |
| --- | --- | --- |
| Danh sách sản phẩm (Storefront) | Lưới 2 cột | Lưới 4 cột |
| Bộ lọc sản phẩm | Nút "Lọc" mở bảng trượt từ dưới lên, có nút "Áp dụng" và "Xóa lọc" | Cột lọc cố định bên trái, áp dụng ngay khi chọn |
| Chi tiết sản phẩm | Thanh CTA "Thêm vào giỏ" cố định ở đáy màn hình khi cuộn | CTA nằm cạnh ảnh sản phẩm |
| Checkout | Một trang duy nhất, cuộn dọc; tóm tắt đơn có thể thu gọn | Hai cột: biểu mẫu bên trái, tóm tắt đơn cố định bên phải |
| Danh sách trong Admin | Dạng thẻ, mỗi thẻ hiển thị 3–4 thông tin quan trọng nhất và một hành động nhanh | Dạng bảng đầy đủ cột |
| Biểu mẫu trong Admin | Các trường xếp dọc, nhóm theo phần, nút Lưu cố định ở đáy màn hình | Bố cục nhiều cột, nút Lưu ở đầu và cuối biểu mẫu |

---

## ⚙️ Chi tiết các tính năng chính

## A. Storefront — Website khách hàng

### 1. Trang chủ

**Mô tả**

Trang chủ là điểm chạm đầu tiên, có nhiệm vụ giới thiệu cửa hàng đang bán gì, đang có khuyến mãi gì,
và dẫn khách hàng tới sản phẩm nhanh nhất có thể. Nội dung trang chủ được lấy tự động từ dữ liệu bán hàng,
chủ cửa hàng không phải tự sắp xếp thủ công ngoài việc chọn sản phẩm nổi bật và banner.

**Hành vi người dùng mong muốn**

Khách hàng mở website trên điện thoại, thấy ngay khuyến mãi đang chạy, lướt xuống thấy các nhóm hàng quen thuộc
(nồi chảo, bát đũa, đồ điện...), bấm vào một danh mục hoặc một sản phẩm đang bán chạy và bắt đầu mua sắm
mà không cần tìm kiếm.

**Tiêu chí chấp nhận**

- [ ] Trang chủ hiển thị đầy đủ 6 khu vực theo đúng thứ tự: Banner/khuyến mãi → Danh mục → Sản phẩm nổi bật → Sản phẩm bán chạy → Sản phẩm mới → CTA xem tất cả sản phẩm.
- [ ] Khu vực banner hiển thị các banner đang trong thời gian áp dụng; bấm vào banner dẫn tới trang đích tương ứng (danh mục, sản phẩm hoặc trang khuyến mãi).
- [ ] Nếu không có banner nào đang chạy, khu vực banner được ẩn hoàn toàn thay vì hiển thị khung trống.
- [ ] Khu vực danh mục hiển thị các danh mục đang bật, kèm tên và hình đại diện; bấm vào dẫn tới trang danh mục đó.
- [ ] Mỗi thẻ sản phẩm hiển thị: ảnh, tên sản phẩm, giá bán, giá gốc gạch ngang nếu đang khuyến mãi, nhãn giảm giá, và nhãn tình trạng tồn kho khi sản phẩm sắp hết hoặc hết hàng.
- [ ] "Sản phẩm bán chạy" được xác định theo số lượng đã bán trong 30 ngày gần nhất.
- [ ] "Sản phẩm mới" được xác định theo thời điểm sản phẩm được thêm vào website, mới nhất đứng trước.
- [ ] Sản phẩm đang ẩn hoặc thuộc danh mục đang ẩn không xuất hiện ở bất kỳ khu vực nào trên trang chủ.
- [ ] Sản phẩm hết hàng vẫn hiển thị nhưng có nhãn "Hết hàng" rõ ràng và không có nút thêm vào giỏ nhanh.
- [ ] Nếu một khu vực sản phẩm không có dữ liệu, khu vực đó được ẩn thay vì hiển thị tiêu đề với vùng trống.
- [ ] Trên mobile, các khu vực sản phẩm hiển thị dạng lưới 2 cột hoặc dải cuộn ngang; không có thanh cuộn ngang cho toàn trang.
- [ ] Nút CTA cuối trang dẫn tới trang danh sách toàn bộ sản phẩm.

---

### 2. Danh mục sản phẩm

**Mô tả**

Trang danh mục hiển thị danh sách sản phẩm thuộc một nhóm hàng, kèm công cụ lọc và sắp xếp
để khách hàng thu hẹp lựa chọn. Đây là màn hình khách hàng dành nhiều thời gian nhất khi chưa biết chính xác mình cần gì.

**Hành vi người dùng mong muốn**

Khách hàng vào danh mục "Nồi, chảo", thấy khoảng vài chục sản phẩm, muốn xem loại dưới 500.000đ nên bấm "Lọc",
chọn khoảng giá, bấm "Áp dụng" và thấy danh sách rút gọn ngay. Sau đó sắp xếp theo giá tăng dần để so sánh.

**Tiêu chí chấp nhận**

- [ ] Trang hiển thị tên danh mục, mô tả ngắn (nếu có) và tổng số sản phẩm tìm thấy.
- [ ] Danh sách sản phẩm hiển thị dạng lưới, mỗi thẻ đủ các thông tin như quy ước ở mục Trang chủ.
- [ ] Bộ lọc gồm tối thiểu: khoảng giá, tình trạng còn hàng, và đang khuyến mãi.
- [ ] Bộ sắp xếp gồm: Mới nhất, Giá tăng dần, Giá giảm dần, Bán chạy nhất.
- [ ] Có thể áp dụng đồng thời nhiều điều kiện lọc cùng với một điều kiện sắp xếp.
- [ ] Các điều kiện lọc đang áp dụng hiển thị dưới dạng nhãn có thể gỡ bỏ từng cái, kèm nút "Xóa tất cả bộ lọc".
- [ ] Khi không có sản phẩm nào khớp bộ lọc, hiển thị thông báo rõ ràng kèm nút xóa bộ lọc để quay lại danh sách đầy đủ.
- [ ] Danh sách hỗ trợ phân trang hoặc nút "Xem thêm"; số sản phẩm mỗi lần tải là cố định và nhất quán.
- [ ] Khi bấm "Xem thêm", sản phẩm mới được nối tiếp vào cuối danh sách, vị trí cuộn hiện tại không bị thay đổi.
- [ ] Khi khách hàng mở một sản phẩm rồi bấm quay lại, danh sách giữ nguyên bộ lọc, cách sắp xếp và vị trí cuộn trước đó.
- [ ] Sản phẩm hết hàng luôn được xếp xuống cuối danh sách bất kể cách sắp xếp đang chọn.
- [ ] Trên mobile, bộ lọc mở dưới dạng bảng trượt từ dưới lên và chỉ áp dụng khi bấm nút "Áp dụng".

---

### 3. Tìm kiếm sản phẩm

**Mô tả**

Tìm kiếm là lối vào nhanh nhất cho khách hàng đã biết mình cần mua gì.
Với cửa hàng có tới vài nghìn sản phẩm, tìm kiếm quan trọng ngang với danh mục.

**Hành vi người dùng mong muốn**

Khách hàng gõ "nồi chiên", thấy gợi ý xuất hiện ngay khi đang gõ, bấm vào một gợi ý hoặc nhấn tìm kiếm
để xem toàn bộ kết quả. Nếu gõ sai chính tả hoặc không có kết quả, khách hàng vẫn được dẫn tới lựa chọn khác thay vì màn hình trống.

**Tiêu chí chấp nhận**

- [ ] Ô tìm kiếm hiển thị ở header trên mọi trang của Storefront.
- [ ] Tìm kiếm hoạt động theo tên sản phẩm, không phân biệt chữ hoa chữ thường và không phân biệt có dấu hay không dấu.
- [ ] Gợi ý tìm kiếm xuất hiện sau khi khách hàng nhập từ 2 ký tự trở lên, hiển thị tối đa 8 gợi ý kèm ảnh nhỏ và giá.
- [ ] Bấm vào một gợi ý dẫn thẳng tới trang chi tiết sản phẩm đó.
- [ ] Nhấn tìm kiếm dẫn tới trang kết quả, hiển thị từ khóa đã tìm và tổng số kết quả.
- [ ] Trang kết quả tìm kiếm dùng chung bộ lọc và bộ sắp xếp với trang danh mục.
- [ ] Khi không có kết quả, hiển thị thông báo "Không tìm thấy sản phẩm nào phù hợp với ...", kèm gợi ý kiểm tra lại chính tả và danh sách sản phẩm bán chạy để khách hàng có lối đi tiếp.
- [ ] Tìm kiếm với từ khóa rỗng hoặc chỉ có khoảng trắng không thực hiện tìm kiếm và không dẫn tới trang kết quả trống.
- [ ] Sản phẩm đang ẩn hoặc thuộc danh mục đang ẩn không xuất hiện trong kết quả tìm kiếm và gợi ý.
- [ ] Trên mobile, bấm vào biểu tượng tìm kiếm mở ô nhập toàn màn hình với bàn phím bật sẵn.

---

### 4. Chi tiết sản phẩm

**Mô tả**

Trang chi tiết cung cấp toàn bộ thông tin khách hàng cần để ra quyết định mua,
và là nơi diễn ra hành động quan trọng nhất của Storefront: thêm vào giỏ hàng.

**Hành vi người dùng mong muốn**

Khách hàng xem ảnh sản phẩm ở nhiều góc, đọc giá và thấy đang giảm giá, kiểm tra còn hàng,
chọn dung tích phù hợp nếu sản phẩm có biến thể, tăng số lượng lên 2 và bấm "Thêm vào giỏ hàng"
mà không phải cuộn đi tìm nút.

**Tiêu chí chấp nhận**

- [ ] Trang hiển thị đầy đủ: bộ ảnh sản phẩm, tên sản phẩm, giá bán, giá khuyến mãi (nếu có), tình trạng tồn kho, mô tả, thông tin sản phẩm, chọn số lượng, nút thêm vào giỏ hàng và khu vực sản phẩm liên quan.
- [ ] Bộ ảnh cho phép xem nhiều ảnh; bấm vào ảnh để phóng to xem chi tiết.
- [ ] Khi sản phẩm đang khuyến mãi: giá khuyến mãi hiển thị nổi bật, giá gốc gạch ngang bên cạnh, kèm nhãn phần trăm hoặc số tiền được giảm.
- [ ] Với sản phẩm có biến thể: các lựa chọn của thuộc tính hiển thị rõ ràng; khách hàng phải chọn một biến thể trước khi thêm vào giỏ.
- [ ] Khi chọn biến thể khác, giá và tình trạng tồn kho cập nhật ngay theo biến thể đó.
- [ ] Biến thể đã hết hàng vẫn hiển thị nhưng ở trạng thái không chọn được và có dấu hiệu thị giác rõ ràng.
- [ ] Ô số lượng không cho nhập giá trị nhỏ hơn 1 và không cho vượt quá số lượng tồn kho hiện có.
- [ ] Khi sản phẩm sắp hết hàng, hiển thị số lượng còn lại (ví dụ: "Chỉ còn 3 sản phẩm").
- [ ] Khi sản phẩm hết hàng, nút thêm vào giỏ chuyển sang trạng thái không bấm được và hiển thị nhãn "Hết hàng".
- [ ] Sau khi thêm vào giỏ thành công, hiển thị xác nhận ngắn và số lượng trên biểu tượng giỏ hàng tăng tương ứng, khách hàng vẫn ở lại trang sản phẩm.
- [ ] Khu vực sản phẩm liên quan hiển thị các sản phẩm cùng danh mục, không bao gồm chính sản phẩm đang xem.
- [ ] Trên mobile, nút "Thêm vào giỏ hàng" cố định ở đáy màn hình khi khách hàng cuộn xuống, luôn kèm giá hiện tại.

---

### 5. Giỏ hàng

**Mô tả**

Giỏ hàng cho khách hàng xem lại và điều chỉnh những gì sắp mua trước khi đặt hàng,
đồng thời cảnh báo sớm nếu có sản phẩm không còn khả dụng.

**Hành vi người dùng mong muốn**

Khách hàng mở giỏ, thấy 3 sản phẩm đã chọn cùng tổng tiền, tăng số lượng một món, xóa một món không cần nữa,
thấy tổng tiền cập nhật ngay, rồi bấm "Đặt hàng".

**Tiêu chí chấp nhận**

- [ ] Giỏ hàng hiển thị từng dòng sản phẩm gồm: ảnh, tên, biến thể đã chọn (nếu có), đơn giá, số lượng và thành tiền của dòng đó.
- [ ] Khách hàng thay đổi được số lượng từng sản phẩm trực tiếp trong giỏ; tổng tiền cập nhật ngay lập tức.
- [ ] Giảm số lượng xuống 0 hoặc bấm nút xóa sẽ gỡ sản phẩm khỏi giỏ, có bước xác nhận trước khi xóa.
- [ ] Không cho tăng số lượng vượt quá tồn kho hiện có; khi chạm giới hạn hiển thị thông báo nêu rõ số lượng tối đa có thể mua.
- [ ] Giỏ hàng hiển thị tạm tính (tổng tiền hàng), số tiền được giảm nếu có khuyến mãi tự động, và tổng cộng.
- [ ] Nếu một sản phẩm trong giỏ đã hết hàng hoặc bị ẩn kể từ lúc thêm vào, dòng đó được đánh dấu rõ ràng, không tính vào tổng tiền, và không cho tiếp tục đặt hàng cho tới khi khách hàng xóa nó.
- [ ] Nếu giá sản phẩm thay đổi kể từ lúc thêm vào giỏ, giỏ hàng hiển thị giá mới kèm thông báo cho khách hàng biết.
- [ ] Giỏ hàng rỗng hiển thị thông báo thân thiện kèm nút "Bắt đầu mua sắm" dẫn về trang danh sách sản phẩm.
- [ ] Có nút "Tiếp tục mua hàng" đưa khách hàng quay lại nơi họ vừa xem.
- [ ] Có nút chuyển sang trang đặt hàng, hiển thị nổi bật kèm tổng tiền.
- [ ] Nội dung giỏ hàng được giữ lại khi khách hàng đóng trình duyệt và quay lại sau trên cùng thiết bị.
- [ ] Số lượng sản phẩm trong giỏ hiển thị chính xác trên biểu tượng giỏ hàng ở header mọi trang.

---

### 6. Checkout / Đặt hàng

**Mô tả**

Màn hình đặt hàng thu thập thông tin nhận hàng và hoàn tất đơn.
Đây là điểm dễ mất khách nhất, nên quy trình phải ngắn nhất có thể: **một trang duy nhất, không chia bước, không bắt đăng nhập**.

**Hành vi người dùng mong muốn**

Khách hàng điền họ tên, số điện thoại, địa chỉ, chọn thanh toán khi nhận hàng, xem tổng tiền cuối cùng đã gồm phí ship,
bấm "Đặt hàng" và nhận được mã đơn hàng ngay trên màn hình.

**Tiêu chí chấp nhận**

*Biểu mẫu thông tin*

- [ ] Toàn bộ quy trình đặt hàng nằm trên **một trang duy nhất**, không chia thành nhiều bước.
- [ ] Khách hàng đặt được hàng **mà không cần đăng nhập hay đăng ký tài khoản**.
- [ ] Biểu mẫu gồm các trường: Họ tên, Số điện thoại, Địa chỉ nhận hàng, Ghi chú, Phương thức thanh toán.
- [ ] Các trường bắt buộc là: Họ tên, Số điện thoại, Địa chỉ nhận hàng. Ghi chú là tùy chọn.
- [ ] Số điện thoại được kiểm tra định dạng hợp lệ; báo lỗi ngay dưới ô nhập với hướng dẫn cụ thể.
- [ ] Nếu khách hàng đã đăng nhập, thông tin nhận hàng của lần đặt gần nhất được điền sẵn và vẫn sửa được.
- [ ] Khi bấm đặt hàng mà còn trường chưa hợp lệ, trang tự cuộn tới trường lỗi đầu tiên và hiển thị rõ lỗi.

*Tóm tắt đơn hàng và tính tiền*

- [ ] Tóm tắt đơn hiển thị: danh sách sản phẩm kèm số lượng, tạm tính, phí vận chuyển, giảm giá (nếu có) và tổng thanh toán.
- [ ] Phí vận chuyển áp dụng theo mức cố định do cửa hàng cấu hình, hiển thị thành dòng riêng.
- [ ] Khi giá trị đơn hàng đạt hoặc vượt ngưỡng miễn phí vận chuyển, phí ship hiển thị là 0đ kèm ghi chú "Miễn phí vận chuyển".
- [ ] Khi đơn hàng chưa đạt ngưỡng, hiển thị gợi ý số tiền còn thiếu để được miễn phí vận chuyển.
- [ ] Có ô nhập mã giảm giá; áp dụng thành công thì dòng giảm giá xuất hiện và tổng thanh toán cập nhật ngay.
- [ ] Mã giảm giá sai, hết hạn, đã dùng hết lượt hoặc chưa đạt điều kiện đơn tối thiểu đều báo lỗi nêu rõ lý do; đơn hàng không bị chặn, khách hàng vẫn đặt được mà không có mã.
- [ ] Tổng thanh toán luôn là con số nổi bật nhất trong khu vực tóm tắt.

*Thanh toán và hoàn tất*

- [ ] Khách hàng chọn được một trong hai phương thức: **Thanh toán khi nhận hàng (COD)** hoặc **Thanh toán online qua SePay**.
- [ ] Chỉ những phương thức thanh toán đang được bật trong Cài đặt cửa hàng mới hiển thị cho khách hàng.
- [ ] Với COD: bấm "Đặt hàng" tạo đơn ngay ở trạng thái `Chờ xác nhận` và dẫn tới màn hình đặt hàng thành công.
- [ ] Với SePay: khách hàng được chuyển sang màn hình thanh toán; đơn hàng chỉ được đánh dấu đã thanh toán khi giao dịch thành công.
- [ ] Nếu thanh toán SePay thất bại hoặc bị khách hàng hủy giữa chừng, đơn hàng vẫn được giữ lại ở trạng thái chờ thanh toán và khách hàng có thể thanh toán lại hoặc chuyển sang COD.
- [ ] Trước khi tạo đơn, hệ thống kiểm tra lại tồn kho; nếu có sản phẩm vừa hết hàng, đơn không được tạo và khách hàng nhận thông báo nêu đích danh sản phẩm đó cùng hướng dẫn xử lý.
- [ ] Nút "Đặt hàng" bị vô hiệu hóa ngay sau lần bấm đầu tiên để tránh tạo trùng đơn.
- [ ] Màn hình đặt hàng thành công hiển thị: mã đơn hàng, tổng tiền, phương thức thanh toán, địa chỉ nhận hàng và liên kết tra cứu đơn.
- [ ] Màn hình đặt hàng thành công nhắc khách hàng lưu lại mã đơn để tra cứu sau.
- [ ] Giỏ hàng được làm rỗng sau khi đặt hàng thành công.
- [ ] Trên mobile, khu vực tóm tắt đơn có thể thu gọn nhưng dòng tổng thanh toán luôn hiển thị.

---

### 7. Theo dõi đơn hàng & Tài khoản khách hàng

**Mô tả**

Sau khi đặt hàng, khách hàng cần biết đơn của mình đang ở đâu.
Khách vãng lai tra cứu bằng mã đơn và số điện thoại; khách có tài khoản xem được toàn bộ lịch sử mua hàng.

**Hành vi người dùng mong muốn**

Hai ngày sau khi đặt, khách hàng mở website, vào "Tra cứu đơn hàng", nhập mã đơn và số điện thoại,
thấy đơn đang ở trạng thái "Đang giao" và biết khi nào hàng tới.

**Tiêu chí chấp nhận**

*Tra cứu đơn hàng (không cần tài khoản)*

- [ ] Có trang tra cứu đơn hàng, truy cập được từ header và footer trên mọi trang.
- [ ] Tra cứu yêu cầu **mã đơn hàng + số điện thoại đặt hàng**; sai một trong hai thì không hiển thị thông tin đơn.
- [ ] Khi tra cứu sai, hiển thị thông báo chung "Không tìm thấy đơn hàng phù hợp" mà không tiết lộ mã nào tồn tại.
- [ ] Trang chi tiết đơn hiển thị: mã đơn hàng, ngày đặt, danh sách sản phẩm kèm số lượng và đơn giá, tạm tính, phí vận chuyển, giảm giá, tổng tiền, phương thức thanh toán, địa chỉ nhận hàng và trạng thái hiện tại.
- [ ] Trạng thái đơn hiển thị dạng các mốc trực quan theo luồng: `Chờ xác nhận → Đã xác nhận → Đang giao → Đã giao`, mốc đã qua được đánh dấu rõ.
- [ ] Đơn bị hủy hiển thị trạng thái `Đã hủy` kèm lý do hủy (nếu chủ cửa hàng đã ghi).
- [ ] Trang chi tiết đơn có số điện thoại cửa hàng để khách hàng liên hệ khi cần.
- [ ] Khách hàng hủy được đơn của mình khi đơn còn ở trạng thái `Chờ xác nhận`; từ `Đã xác nhận` trở đi thì không hủy được và trang hướng dẫn liên hệ cửa hàng.

*Tài khoản và lịch sử mua hàng (tùy chọn)*

- [ ] Khách hàng đăng ký tài khoản bằng số điện thoại; việc đăng ký là hoàn toàn tùy chọn, không phải điều kiện để đặt hàng.
- [ ] Sau khi đăng nhập, khách hàng xem được danh sách toàn bộ đơn hàng của mình, sắp xếp mới nhất trước.
- [ ] Danh sách lịch sử hiển thị mỗi đơn kèm: mã đơn, ngày đặt, số lượng sản phẩm, tổng tiền và trạng thái.
- [ ] Từ danh sách, bấm vào một đơn để mở trang chi tiết đơn với đầy đủ thông tin như trên.
- [ ] Khách hàng đã đăng nhập không cần nhập lại mã đơn và số điện thoại để xem đơn của mình.
- [ ] Khách hàng sửa được thông tin cá nhân (họ tên, địa chỉ mặc định) trong trang tài khoản.
- [ ] Đơn hàng đặt ở chế độ khách vãng lai với cùng số điện thoại được hiển thị trong lịch sử sau khi khách hàng đăng ký tài khoản bằng số điện thoại đó.

---

## B. Admin — Quản trị cửa hàng

### 8. Dashboard

**Mô tả**

Dashboard là màn hình đầu tiên chủ cửa hàng thấy khi mở Admin.
Mục tiêu duy nhất: **nắm được tình hình kinh doanh trong vài giây**, và biết ngay hôm nay cần làm gì.

**Hành vi người dùng mong muốn**

Buổi sáng, chủ cửa hàng mở Admin trên điện thoại, thấy ngay hôm qua bán được bao nhiêu,
có 4 đơn đang chờ xác nhận và 3 sản phẩm sắp hết hàng, bấm thẳng vào "4 đơn chờ xử lý" để bắt đầu làm việc.

**Tiêu chí chấp nhận**

- [ ] Dashboard hiển thị các chỉ số: doanh thu, số đơn hàng, số đơn chờ xử lý, số sản phẩm sắp hết hàng.
- [ ] Có bộ chọn khoảng thời gian nhanh: Hôm nay, 7 ngày qua, 30 ngày qua, Tháng này.
- [ ] Mỗi chỉ số hiển thị kèm mức thay đổi so với kỳ trước cùng độ dài, có dấu hiệu tăng/giảm rõ ràng.
- [ ] Có biểu đồ doanh thu theo thời gian tương ứng với khoảng thời gian đang chọn.
- [ ] Có danh sách sản phẩm bán chạy trong khoảng thời gian đang chọn, kèm số lượng đã bán.
- [ ] Có danh sách sản phẩm sắp hết hàng và hết hàng, kèm số lượng tồn còn lại.
- [ ] Ô "Đơn hàng chờ xử lý" bấm vào dẫn thẳng tới danh sách đơn đã lọc sẵn theo trạng thái `Chờ xác nhận`.
- [ ] Ô "Sản phẩm sắp hết hàng" bấm vào dẫn thẳng tới trang tồn kho đã lọc sẵn.
- [ ] Doanh thu chỉ tính các đơn ở trạng thái `Đã giao`; cách tính này được ghi chú rõ ngay trên màn hình.
- [ ] Khi cửa hàng chưa có dữ liệu bán hàng, Dashboard hiển thị hướng dẫn bắt đầu (thêm sản phẩm, tạo danh mục) thay vì các ô chỉ số bằng 0.
- [ ] Toàn bộ Dashboard hiển thị đầy đủ và đọc được trên màn hình điện thoại, các ô chỉ số xếp dọc, biểu đồ co giãn theo chiều rộng màn hình.
- [ ] Nhân viên cửa hàng không nhìn thấy các chỉ số doanh thu và biểu đồ doanh thu.

---

### 9. Quản lý sản phẩm

**Mô tả**

Nơi chủ cửa hàng đưa hàng hóa lên website và duy trì thông tin sản phẩm.
Đây là màn hình được dùng nhiều nhất trong giai đoạn đầu, khi cửa hàng nhập toàn bộ hàng vào hệ thống.

**Hành vi người dùng mong muốn**

Chủ cửa hàng vừa nhập lô nồi mới, mở Admin trên điện thoại, bấm "Thêm sản phẩm", chụp ảnh sản phẩm ngay tại chỗ,
nhập tên, giá, số lượng, chọn danh mục "Nồi, chảo" và lưu. Toàn bộ mất chưa tới một phút.

**Tiêu chí chấp nhận**

*Danh sách sản phẩm*

- [ ] Danh sách hiển thị mỗi sản phẩm kèm: ảnh đại diện, tên, danh mục, giá bán, tồn kho và trạng thái hiển thị (đang hiện / đang ẩn).
- [ ] Có ô tìm kiếm sản phẩm theo tên, cho kết quả ngay khi gõ.
- [ ] Lọc được sản phẩm theo danh mục, theo trạng thái hiển thị và theo tình trạng tồn kho.
- [ ] Danh sách hoạt động mượt với vài nghìn sản phẩm nhờ phân trang hoặc tải dần.
- [ ] Ẩn/hiện sản phẩm được thực hiện ngay trên danh sách bằng một thao tác, không cần mở trang chỉnh sửa.

*Thêm và chỉnh sửa sản phẩm*

- [ ] Biểu mẫu sản phẩm gồm: tên sản phẩm, danh mục, hình ảnh, giá bán, giá khuyến mãi, số lượng tồn kho, mô tả, thông tin sản phẩm và trạng thái hiển thị.
- [ ] Trường bắt buộc tối thiểu là: tên sản phẩm, giá bán và danh mục. Các trường còn lại có thể bổ sung sau.
- [ ] Tải lên được nhiều hình ảnh cho một sản phẩm; ảnh đầu tiên mặc định là ảnh đại diện và thay đổi được.
- [ ] Sắp xếp lại và xóa được từng ảnh đã tải lên.
- [ ] Tải ảnh trực tiếp từ thư viện ảnh hoặc camera điện thoại.
- [ ] Ảnh sai định dạng hoặc vượt dung lượng cho phép bị báo lỗi rõ ràng, các ảnh hợp lệ khác vẫn được giữ lại.
- [ ] Giá khuyến mãi phải nhỏ hơn giá bán; nếu không sẽ báo lỗi ngay tại ô nhập.
- [ ] Khi có giá khuyến mãi, Storefront tự động hiển thị giá gốc gạch ngang và nhãn giảm giá.
- [ ] Thiết lập được biến thể theo **một thuộc tính** (ví dụ: Dung tích, Màu, Size); mỗi biến thể có giá và số lượng tồn kho riêng.
- [ ] Sản phẩm không cần biến thể vẫn tạo được bình thường mà không phải cấu hình gì thêm — đây là trường hợp mặc định.
- [ ] Trạng thái còn hàng / hết hàng được xác định tự động theo số lượng tồn kho, không phải nhập tay.
- [ ] Sản phẩm đang ẩn không hiển thị ở bất kỳ đâu trên Storefront nhưng vẫn giữ nguyên trong Admin.
- [ ] Xóa sản phẩm cần bước xác nhận nêu rõ tên sản phẩm sẽ bị xóa.
- [ ] Sản phẩm đã nằm trong đơn hàng cũ khi bị xóa vẫn hiển thị đúng tên và giá tại thời điểm đặt trong các đơn hàng đó.
- [ ] Rời khỏi biểu mẫu khi còn thay đổi chưa lưu sẽ có cảnh báo trước.
- [ ] Toàn bộ thao tác thêm và sửa sản phẩm thực hiện được trọn vẹn trên điện thoại, nút Lưu luôn nằm trong tầm với ở đáy màn hình.

---

### 10. Quản lý danh mục

**Mô tả**

Danh mục quyết định cách khách hàng duyệt hàng trên Storefront.
Cấu trúc danh mục giữ ở mức đơn giản, phù hợp với 8 nhóm hàng của cửa hàng.

**Hành vi người dùng mong muốn**

Chủ cửa hàng bắt đầu bán thêm đồ dùng vệ sinh, tạo danh mục mới, kéo nó lên vị trí thứ 3
để hiển thị nổi bật hơn trên trang chủ, và gán sản phẩm vào.

**Tiêu chí chấp nhận**

- [ ] Danh sách danh mục hiển thị: tên danh mục, hình đại diện, số lượng sản phẩm và trạng thái hiển thị.
- [ ] Tạo danh mục mới với tên và hình đại diện; tên danh mục là trường bắt buộc.
- [ ] Chỉnh sửa được tên và hình đại diện của danh mục đã tạo.
- [ ] Thay đổi được thứ tự hiển thị của danh mục, và thứ tự này được áp dụng đúng trên Storefront.
- [ ] Ẩn/hiện danh mục bằng một thao tác ngay trên danh sách.
- [ ] Danh mục bị ẩn thì danh mục đó và toàn bộ sản phẩm bên trong không hiển thị trên Storefront.
- [ ] Không cho xóa danh mục đang chứa sản phẩm; hệ thống thông báo số sản phẩm đang thuộc danh mục và yêu cầu chuyển chúng sang danh mục khác trước.
- [ ] Xóa danh mục rỗng cần bước xác nhận.
- [ ] Không cho tạo hai danh mục trùng tên.

---

### 11. Quản lý đơn hàng

**Mô tả**

Trung tâm vận hành hằng ngày của cửa hàng: xem đơn mới, xác nhận, cập nhật trạng thái giao hàng.
Đây là màn hình chủ cửa hàng và nhân viên mở nhiều lần nhất trong ngày.

**Hành vi người dùng mong muốn**

Có đơn mới, chủ cửa hàng mở danh sách đơn, thấy đơn ở trạng thái "Chờ xác nhận", mở ra kiểm tra sản phẩm và địa chỉ,
gọi điện xác nhận với khách, rồi bấm "Xác nhận đơn". Chiều hôm đó giao hàng xong thì cập nhật "Đã giao".

**Tiêu chí chấp nhận**

*Danh sách đơn hàng*

- [ ] Danh sách hiển thị mỗi đơn kèm: mã đơn, tên khách hàng, số điện thoại, tổng tiền, phương thức thanh toán, ngày đặt và trạng thái.
- [ ] Đơn mới nhất hiển thị trên cùng theo mặc định.
- [ ] Tìm kiếm đơn theo mã đơn, tên khách hàng hoặc số điện thoại.
- [ ] Lọc đơn theo trạng thái và theo khoảng thời gian đặt hàng.
- [ ] Đơn ở trạng thái `Chờ xác nhận` có dấu hiệu thị giác nổi bật để không bị bỏ sót.
- [ ] Số lượng đơn chờ xử lý hiển thị ngay trên mục điều hướng "Đơn hàng".

*Chi tiết và xử lý đơn*

- [ ] Trang chi tiết đơn hiển thị: thông tin khách hàng (họ tên, số điện thoại, địa chỉ, ghi chú), danh sách sản phẩm kèm số lượng và đơn giá tại thời điểm đặt, tạm tính, phí vận chuyển, giảm giá, tổng tiền, phương thức thanh toán và trạng thái thanh toán.
- [ ] Số điện thoại khách hàng bấm được để gọi trực tiếp từ điện thoại.
- [ ] Cập nhật trạng thái đơn theo đúng luồng: `Chờ xác nhận → Đã xác nhận → Đang giao → Đã giao`; không cho nhảy cóc qua trạng thái trung gian.
- [ ] Không cho chuyển đơn về trạng thái trước đó sau khi đã tiến lên bước tiếp theo.
- [ ] Hủy đơn được thực hiện ở bất kỳ trạng thái nào trước `Đã giao`, kèm ô nhập lý do hủy.
- [ ] Đơn `Đã giao` và `Đã hủy` là trạng thái kết thúc, không thay đổi được nữa.
- [ ] Khi xác nhận đơn, số lượng tồn kho của các sản phẩm trong đơn được trừ tương ứng.
- [ ] Khi hủy đơn đã xác nhận, số lượng tồn kho đã trừ được hoàn lại.
- [ ] Mọi thay đổi trạng thái được ghi vào lịch sử xử lý đơn kèm thời điểm và người thực hiện.
- [ ] Lịch sử xử lý đơn hiển thị ngay trong trang chi tiết đơn theo thứ tự thời gian.
- [ ] Với đơn thanh toán online, trạng thái thanh toán (chưa thanh toán / đã thanh toán) hiển thị rõ và tách biệt với trạng thái giao hàng.
- [ ] Trên mobile, danh sách đơn hiển thị dạng thẻ, mỗi thẻ có nút hành động nhanh phù hợp với trạng thái hiện tại của đơn.

---

### 12. Quản lý tồn kho

**Mô tả**

Giúp cửa hàng biết còn bao nhiêu hàng và cảnh báo sớm trước khi hết,
để không nhận đơn cho sản phẩm không còn hàng. Ở mức đơn giản, không phải hệ thống kho chuyên nghiệp.

**Hành vi người dùng mong muốn**

Cuối tuần, chủ cửa hàng mở trang tồn kho, lọc "sắp hết hàng", thấy 5 sản phẩm cần nhập thêm,
và sau khi nhập hàng về thì cập nhật lại số lượng ngay trên danh sách.

**Tiêu chí chấp nhận**

- [ ] Trang tồn kho hiển thị danh sách sản phẩm kèm số lượng tồn hiện tại và nhãn tình trạng (Còn hàng / Sắp hết hàng / Hết hàng).
- [ ] Với sản phẩm có biến thể, tồn kho hiển thị theo từng biến thể.
- [ ] Cập nhật số lượng tồn trực tiếp trên danh sách mà không cần mở trang chỉnh sửa sản phẩm.
- [ ] Lọc danh sách theo tình trạng tồn kho: tất cả, sắp hết hàng, hết hàng.
- [ ] Sắp xếp danh sách theo số lượng tồn tăng dần để thấy ngay hàng cần nhập.
- [ ] Ngưỡng cảnh báo "sắp hết hàng" được cấu hình trong Cài đặt cửa hàng và áp dụng cho toàn bộ sản phẩm.
- [ ] Sản phẩm có tồn kho bằng 0 tự động chuyển sang trạng thái "Hết hàng" trên Storefront, không cần thao tác thủ công.
- [ ] Sản phẩm hết hàng sau khi được cập nhật số lượng lớn hơn 0 sẽ tự động trở lại trạng thái còn hàng.
- [ ] Không cho nhập số lượng tồn là số âm.
- [ ] Mọi lần thay đổi tồn kho thủ công đều được ghi nhận kèm thời điểm và người thực hiện.
- [ ] Trên mobile, cập nhật số lượng tồn thực hiện được bằng một hoặc hai chạm cho mỗi sản phẩm.

---

### 13. Quản lý khách hàng

**Mô tả**

Danh sách khách hàng ở mức cơ bản, giúp chủ cửa hàng nhận ra khách quen
và tra cứu nhanh lịch sử mua hàng khi khách gọi điện hỏi.

**Hành vi người dùng mong muốn**

Một khách gọi điện hỏi về đơn hàng tuần trước. Chủ cửa hàng tìm theo số điện thoại,
mở ra thấy toàn bộ đơn của khách này và trả lời được ngay.

**Tiêu chí chấp nhận**

- [ ] Danh sách khách hàng hiển thị: tên, số điện thoại, số đơn hàng đã đặt và tổng giá trị mua hàng.
- [ ] Tìm kiếm khách hàng theo tên hoặc số điện thoại.
- [ ] Sắp xếp danh sách theo tổng giá trị mua hàng hoặc theo số đơn hàng.
- [ ] Trang chi tiết khách hàng hiển thị thông tin liên hệ, địa chỉ đã dùng gần nhất và danh sách các đơn hàng gần đây.
- [ ] Từ danh sách đơn của khách hàng, bấm vào một đơn để mở trang chi tiết đơn đó.
- [ ] Khách hàng đặt ở chế độ khách vãng lai vẫn được ghi nhận, gộp theo số điện thoại.
- [ ] Tổng giá trị mua hàng chỉ tính các đơn ở trạng thái `Đã giao`, và điều này được ghi chú rõ trên màn hình.
- [ ] Đơn đã hủy không được tính vào số đơn hàng và tổng giá trị mua hàng, nhưng vẫn hiển thị trong lịch sử đơn của khách.

---

### 14. Khuyến mãi

**Mô tả**

Công cụ tạo các chương trình giảm giá đơn giản để cửa hàng kích cầu,
không đòi hỏi hiểu biết về marketing hay cấu hình phức tạp.

**Hành vi người dùng mong muốn**

Dịp cuối tháng, chủ cửa hàng tạo chương trình "Giảm 15% toàn bộ danh mục Nồi, chảo"
áp dụng trong 7 ngày, và tạo thêm mã `SONLOC50` giảm 50.000đ cho đơn từ 300.000đ.

**Tiêu chí chấp nhận**

- [ ] Tạo được chương trình khuyến mãi với hai kiểu giảm: **giảm theo phần trăm** hoặc **giảm số tiền cố định**.
- [ ] Chọn được phạm vi áp dụng: theo sản phẩm cụ thể, theo danh mục, hoặc cho toàn bộ đơn hàng.
- [ ] Thiết lập được thời gian bắt đầu và thời gian kết thúc cho mỗi chương trình.
- [ ] Tạo được mã giảm giá để khách hàng tự nhập khi thanh toán.
- [ ] Với mã giảm giá, thiết lập được: giá trị đơn hàng tối thiểu và số lượt sử dụng tối đa.
- [ ] Chương trình khuyến mãi có trạng thái rõ ràng: Sắp diễn ra / Đang chạy / Đã kết thúc, xác định tự động theo thời gian.
- [ ] Bật/tắt được một chương trình bất kể đang trong thời gian áp dụng hay không.
- [ ] Khuyến mãi theo sản phẩm và theo danh mục được áp dụng tự động trên Storefront, khách hàng không phải nhập mã.
- [ ] Khi khuyến mãi kết thúc, giá sản phẩm tự động trở về giá gốc mà không cần thao tác thủ công.
- [ ] Danh sách khuyến mãi hiển thị: tên chương trình, kiểu giảm, phạm vi áp dụng, thời gian và trạng thái.
- [ ] Mỗi đơn hàng chỉ áp dụng được **một mã giảm giá**; điều này được nói rõ tại ô nhập mã trên trang thanh toán.
- [ ] Giá trị giảm không bao giờ vượt quá tổng tiền hàng; tổng thanh toán không bao giờ là số âm.
- [ ] Xóa chương trình khuyến mãi cần bước xác nhận, và không ảnh hưởng tới các đơn hàng đã áp dụng trước đó.

---

### 15. Báo cáo cơ bản

**Mô tả**

Cung cấp bức tranh bán hàng ở mức đủ để ra quyết định nhập hàng và đánh giá hiệu quả kinh doanh.
Chỉ gồm những con số chủ cửa hàng thực sự dùng.

**Hành vi người dùng mong muốn**

Đầu tháng, chủ cửa hàng xem báo cáo tháng trước: doanh thu bao nhiêu, bao nhiêu đơn,
mặt hàng nào bán chạy nhất để nhập thêm.

**Tiêu chí chấp nhận**

- [ ] Báo cáo hiển thị: tổng doanh thu, tổng số đơn hàng, giá trị đơn hàng trung bình và danh sách sản phẩm bán chạy.
- [ ] Chọn được khoảng thời gian báo cáo theo ngày, tuần, tháng, hoặc khoảng thời gian tùy chọn.
- [ ] Có biểu đồ doanh thu theo thời gian tương ứng với khoảng thời gian đang chọn.
- [ ] Mỗi chỉ số hiển thị kèm so sánh với kỳ trước cùng độ dài.
- [ ] Danh sách sản phẩm bán chạy hiển thị tên sản phẩm, số lượng đã bán và doanh thu tương ứng.
- [ ] Doanh thu chỉ tính các đơn ở trạng thái `Đã giao`; cách tính được ghi chú rõ ngay trên màn hình.
- [ ] Đơn đã hủy không được tính vào bất kỳ chỉ số nào.
- [ ] Khi khoảng thời gian được chọn không có dữ liệu, hiển thị thông báo rõ ràng thay vì biểu đồ trống.
- [ ] Toàn bộ báo cáo đọc được trên màn hình điện thoại, biểu đồ co giãn theo chiều rộng màn hình.
- [ ] Nhân viên cửa hàng không truy cập được khu vực báo cáo.

---

### 16. Cài đặt cửa hàng

**Mô tả**

Nơi chủ cửa hàng khai báo thông tin cửa hàng và các quy tắc bán hàng dùng chung
cho toàn bộ website. Chỉ chủ cửa hàng truy cập được.

**Hành vi người dùng mong muốn**

Khi mới dựng website, chủ cửa hàng vào Cài đặt điền tên cửa hàng, số điện thoại, địa chỉ,
đặt phí ship 30.000đ và miễn phí cho đơn từ 500.000đ, rồi bật cả hai phương thức thanh toán.

**Tiêu chí chấp nhận**

- [ ] Khai báo được thông tin cửa hàng: tên cửa hàng, logo, số điện thoại, địa chỉ, giờ mở cửa.
- [ ] Thông tin cửa hàng đã khai báo hiển thị đúng ở header, footer và trang chi tiết đơn hàng trên Storefront.
- [ ] Thiết lập được **mức phí vận chuyển cố định** áp dụng cho mọi đơn hàng.
- [ ] Thiết lập được **ngưỡng giá trị đơn hàng để miễn phí vận chuyển**; để trống nghĩa là không áp dụng miễn phí.
- [ ] Bật/tắt được từng phương thức thanh toán (COD, thanh toán online qua SePay) một cách độc lập.
- [ ] Không cho tắt cả hai phương thức thanh toán cùng lúc; hệ thống chặn và giải thích lý do.
- [ ] Thiết lập được **ngưỡng cảnh báo sắp hết hàng** dùng chung cho toàn bộ sản phẩm.
- [ ] Soạn được nội dung chính sách giao hàng và chính sách đổi trả hiển thị ở footer Storefront.
- [ ] Quản lý được tài khoản nhân viên: thêm, tạm khóa và xóa tài khoản nhân viên.
- [ ] Nhân viên cửa hàng không truy cập được khu vực Cài đặt.
- [ ] Mọi thay đổi cài đặt có hiệu lực ngay trên Storefront sau khi lưu.

---

## 🚫 Phạm vi KHÔNG làm (Out of Scope)

Những hạng mục dưới đây **không được xây dựng ở phiên bản đầu tiên**.
Lý do được nêu để bước thiết kế kiến trúc không thiết kế thừa cho chúng.

| # | Hạng mục | Lý do chưa làm |
| --- | --- | --- |
| 1 | Marketplace nhiều người bán | Sản phẩm phục vụ **một cửa hàng duy nhất**; mô hình nhiều người bán thay đổi toàn bộ cấu trúc sản phẩm. |
| 2 | Livestream bán hàng | Chi phí xây dựng và vận hành lớn, không giải quyết vấn đề cốt lõi là đưa hàng lên mạng và nhận đơn. |
| 3 | Chương trình khách hàng thân thiết phức tạp (tích điểm, hạng thành viên) | Khuyến mãi đơn giản đã đủ cho quy mô hộ kinh doanh; hệ thống điểm thưởng làm phức tạp cả vận hành lẫn giao diện. |
| 4 | Affiliate / cộng tác viên bán hàng | Cần hệ thống theo dõi hoa hồng và đối soát, vượt xa nhu cầu hiện tại. |
| 5 | Gợi ý sản phẩm bằng AI | Cửa hàng chưa có đủ dữ liệu hành vi để gợi ý có ý nghĩa; "sản phẩm liên quan theo danh mục" là đủ. |
| 6 | Chat trực tuyến với khách hàng | Chủ cửa hàng vẫn trả lời khách qua điện thoại và mạng xã hội; chat realtime đòi hỏi phải trực máy liên tục. |
| 7 | Tính năng mạng xã hội (bình luận, theo dõi, chia sẻ nội bộ) | Không phục vụ mục tiêu bán hàng ở giai đoạn đầu. |
| 8 | Hệ thống ERP | Quy mô hộ kinh doanh nhỏ không cần hoạch định nguồn lực doanh nghiệp. |
| 9 | Kế toán chuyên sâu (sổ sách, hóa đơn, thuế) | Nằm ngoài chuyên môn của sản phẩm; báo cáo doanh thu cơ bản là đủ để nắm tình hình. |
| 10 | Quản lý nhiều chi nhánh phức tạp | Sản phẩm hướng tới **một cửa hàng**; tồn kho và đơn hàng theo chi nhánh sẽ làm mọi màn hình phức tạp hơn. |
| 11 | Quản lý kho nâng cao (nhiều kho, phiếu nhập/xuất, kiểm kê, lô, hạn dùng) | Nhu cầu hiện tại chỉ là biết còn bao nhiêu hàng và cảnh báo khi sắp hết. |
| 12 | Định giá động (dynamic pricing) | Cửa hàng bán theo giá niêm yết cố định; giá thay đổi tự động gây khó hiểu cho cả chủ shop lẫn khách. |
| 13 | Hệ thống vận chuyển tự xây dựng (điều phối shipper, theo dõi vị trí giao hàng) | Cửa hàng tự giao hoặc thuê ngoài; chỉ cần cập nhật trạng thái đơn thủ công. |
| 14 | Các tính năng cấp doanh nghiệp không cần thiết (phân quyền nhiều tầng, quy trình phê duyệt, nhật ký kiểm toán chi tiết, đa ngôn ngữ, đa tiền tệ) | Làm chậm và làm rối một sản phẩm vốn cần đơn giản cho người dùng không rành công nghệ. |

Ngoài ra, các điểm sau cũng **nằm ngoài phạm vi phiên bản đầu** do các quyết định đã chốt:

- Biến thể sản phẩm nhiều thuộc tính (ví dụ vừa chọn màu vừa chọn size cùng lúc) — phiên bản đầu chỉ hỗ trợ một thuộc tính.
- Phí vận chuyển tính theo khu vực hoặc theo trọng lượng — phiên bản đầu chỉ có một mức phí cố định kèm ngưỡng miễn phí.
- Đổi trả và hoàn tiền online — xử lý ngoài hệ thống qua liên hệ trực tiếp với cửa hàng.
- Đánh giá và bình luận sản phẩm từ khách hàng.

---

## Phụ lục — Luồng trạng thái đơn hàng

```
                    ┌──────────────┐
                    │ Chờ xác nhận │  ← đơn vừa được đặt
                    └──────┬───────┘
                           │ chủ cửa hàng xác nhận
                    ┌──────▼───────┐
                    │ Đã xác nhận  │  ← tồn kho được trừ
                    └──────┬───────┘
                           │ bắt đầu giao hàng
                    ┌──────▼───────┐
                    │  Đang giao   │
                    └──────┬───────┘
                           │ khách nhận hàng
                    ┌──────▼───────┐
                    │   Đã giao    │  ← tính vào doanh thu · trạng thái kết thúc
                    └──────────────┘

  Từ "Chờ xác nhận", "Đã xác nhận" hoặc "Đang giao" đều có thể chuyển sang:

                    ┌──────────────┐
                    │   Đã hủy     │  ← hoàn lại tồn kho nếu đã trừ · trạng thái kết thúc
                    └──────────────┘

  Quy tắc: không quay lui về trạng thái trước.
           Khách hàng chỉ tự hủy được khi đơn còn ở "Chờ xác nhận".
```

---

**Bước tiếp theo trong luồng làm việc:** sau khi PRD này được duyệt, chuyển sang
`docs/architecture.md` và `docs/design.md`.
