# SocChat Theme & Effects (v2.0)

Chrome Extension (Manifest V3) mang đến **5 bộ chủ đề họa tiết 2D nghệ thuật dịu mắt** cho 17 thành phần giao diện của **https://socchat.vn/** và **https://socchat.vnpaytest.vn/** kèm **hiệu ứng động (tuyết rơi, hoa rơi, lá thu rơi)** mượt mà, tương thích hoàn toàn cả chế độ Sáng (Light) và Tối (Dark) của SocChat.

## 5 Bộ chủ đề 2D

- **🎄 Giáng Sinh**: Dây lá thông, quả châu & ngôi sao mảnh 2D + hiệu ứng tuyết rơi & sao lấp lánh dịu
- **❄️ Mùa Đông**: Đồi thông, sương băng & bông tuyết hình học 2D + hiệu ứng tuyết rơi đa tầng
- **🧧 Tết Âm Lịch**: Cành hoa đào, hoa mai, đèn lồng giấy & mây lành 2D + hiệu ứng hoa đào & hoa mai rơi
- **🌸 Xuân Hoa Anh Đào**: Cành anh đào mảnh & cánh hoa pastel + hiệu ứng cánh hoa anh đào xoay theo gió
- **🍁 Thu Lá Vàng**: Lá phong, lá ngân hạnh & nắng thu dịu + hiệu ứng lá thu rơi lượn

## Điểm nổi bật kỹ thuật

- **Ảnh 2D Vector (inline SVG data URI)**: siêu sắc nét ở mọi độ phân giải, tải tức thì, không bị chặn bởi CSP và có bảng màu riêng dịu mắt cho cả Light Mode & Dark Mode.
- **Tự động áp dụng ngay lên các tab `socchat.vn` và `socchat.vnpaytest.vn` đang mở** nhờ đồng bộ trực tiếp + tự động nạp script nếu tab chưa tải lại sau khi cài/reload extension.
- **Hiệu ứng Canvas nhẹ**: `pointer-events: none` (không cản click), tự tạm dừng khi chuyển tab, tôn trọng `prefers-reduced-motion`, chọn được phạm vi (*Toàn trang* / *Chỉ khung chat*) và mật độ (*Nhẹ* / *Vừa* / *Sinh động*).

## Cách cài đặt / cập nhật trên Chrome

1. Mở `chrome://extensions/` và bật **Developer mode**.
2. Nếu đã cài bản trước: bấm **Tải lại (↻)** trên thẻ extension.
   Nếu cài mới: bấm **Load unpacked** và chọn `D:\consoc\socchat-chrome-ext`.
3. Bấm biểu tượng extension trên thanh công cụ và chọn chủ đề muốn dùng — thay đổi áp dụng ngay lên `https://socchat.vn/` và `https://socchat.vnpaytest.vn/`.
