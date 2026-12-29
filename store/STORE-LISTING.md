# Chrome Web Store Listing & Submission Guide

Tài liệu này chứa sẵn toàn bộ nội dung để bạn **copy-paste trực tiếp** vào Chrome Web Store Developer Dashboard (`https://chrome.google.com/webstore/devconsole`).

---

## 1. Store Listing (Thông tin hiển thị trên Store)

- **Extension Name**: `SocChat Theme & Effects`
- **Summary** *(tự động lấy từ `manifest.json`, 127/132 ký tự)*:
  `Bộ 5 chủ đề 2D dịu mắt (Giáng Sinh, Mùa Đông, Tết, Anh Đào, Thu) kèm hiệu ứng tuyết rơi, pháo hoa và tùy chỉnh nền cho SocChat.`
- **Category**: `Appearance` (hoặc `Productivity`)
- **Language**: `Vietnamese` (có thể thêm mô tả tiếng Anh bên dưới trong phần Detailed Description)

### Detailed Description (Copy-paste)

```text
SocChat Theme & Effects giúp làm mới giao diện web SocChat (socchat.vn) với 5 bộ chủ đề họa tiết 2D nghệ thuật tối giản, dịu mắt cho cả chế độ Sáng (Light) và Tối (Dark), kết hợp hiệu ứng động mượt mà không cản thao tác làm việc.

✨ 5 BỘ CHỦ ĐỀ 2D ĐỒNG BỘ 17 THÀNH PHẦN GIAO DIỆN
• Giáng Sinh: Tông trắng tuyết, đỏ quà, xanh dương nhẹ & xanh lá thông — kèm hiệu ứng tuyết rơi và Ông già Noel cưỡi xe tuần lộc bay ngang màn hình thả quà theo lịch hẹn.
• Tết Âm Lịch: Hoa đào, hoa mai, bánh chưng xanh, dưa hấu, câu đối chữ Việt, tràng pháo, bao lì xì & chậu quất — kèm hiệu ứng hoa rơi và màn pháo hoa đa sắc 5 kiểu nổ.
• Xuân Hoa Anh Đào: Cành anh đào 5 cánh, chuông gió Furin, núi Phú Sĩ, cổng Torii & đèn lồng Chochin — kèm hiệu ứng cơn gió hoa anh đào và bướm pastel.
• Mùa Đông: Rừng thông tuyết Bắc Âu, nai Bắc Cực, nhà gỗ mái tuyết & dải băng — kèm hiệu ứng Bắc Cực Quang và cơn tuyết pha lê 6 cánh.
• Thu Lá Vàng: Lá phong, lá ngân hạnh, đèn đường cổ, ghế gỗ công viên & chú sóc nhỏ cầm hạt dẻ — kèm hiệu ứng gió lá thu và đàn chim di cư.

🎨 TÙY BIẾN LINH HOẠT & DỊU MẮT
• Tự động thích ứng độ tương phản cho cả Light Mode và Dark Mode của SocChat.
• Thanh chỉnh độ rõ họa tiết 2D (20%–100%).
• Tùy chỉnh chu kỳ hiệu ứng sự kiện (1 / 3 / 5 / 10 / 15 / 30 phút hoặc tắt tự động) kèm nút Chạy thử ngay.
• Chọn phạm vi hiệu ứng (Toàn trang hoặc Chỉ khung chat) và mật độ (Nhẹ / Vừa / Sinh động).
• Hỗ trợ đặt ảnh nền khung chat riêng (chọn ảnh từ máy tính hoặc Ctrl+V) kèm xem trước và chỉnh màu từng thành phần riêng lẻ.

🔒 RIÊNG TƯ & NHẸ NHÀNG
• 100% mã nguồn và họa tiết vector 2D chạy cục bộ, không gửi dữ liệu ra máy chủ ngoài.
• Hiệu ứng Canvas tự tạm dừng khi chuyển tab và tôn trọng cài đặt Reduce Motion của hệ điều hành.
```

---

## 2. Graphic Assets (Đã chuẩn hóa sẵn trong `store/`)

Upload các ảnh sau vào tab **Store listing**:

| Mục trên Store | Đường dẫn file | Kích thước chuẩn |
|---|---|---|
| **Store Icon** | `icons/icon128.png` | `128×128` PNG (có padding 16px chuẩn Store) |
| **Screenshot 1 (Giáng Sinh)** | `store/screenshots/01-giang-sinh-1280x800.png` | `1280×800` RGB PNG |
| **Screenshot 2 (Tết Âm Lịch)** | `store/screenshots/02-tet-am-lich-1280x800.png` | `1280×800` RGB PNG |
| **Screenshot 3 (Xuân Hoa Anh Đào)** | `store/screenshots/03-xuan-hoa-anh-dao-1280x800.png` | `1280×800` RGB PNG |
| **Screenshot 4 (Mùa Đông)** | `store/screenshots/04-mua-dong-1280x800.png` | `1280×800` RGB PNG |
| **Screenshot 5 (Thu Lá Vàng)** | `store/screenshots/05-thu-la-vang-1280x800.png` | `1280×800` RGB PNG |
| **Small Promo Tile** | `store/promo-small-440x280.png` | `440×280` RGB PNG |
| **Marquee Promo Tile** | `store/promo-marquee-1400x560.png` | `1400×560` RGB PNG |

> **Lưu ý về dữ liệu trong ảnh chụp màn hình**: Các ảnh chụp đã được cắt bỏ thanh tab/bookmark trình duyệt phía trên, tuy nhiên nội dung tin nhắn mẫu của SocChat vẫn hiển thị bên trong. Nếu bạn phát hành chế độ **Unlisted / Private** cho nội bộ công ty thì ổn; nếu phát hành **Public**, bạn nên cân nhắc chụp lại trong nhóm test không chứa thông tin dự án thật.

---

## 3. Privacy Practices (Điền vào tab Privacy — cực kỳ quan trọng)

### Single Purpose Description
```text
Customize the visual appearance of the SocChat web application with 2D minimalist themes, custom component backgrounds, and optional non-interactive decorative Canvas animations (snowfall, petals, fireworks, aurora, falling leaves).
```

### Permission Justifications

- **`storage`**:
  ```text
  Used strictly to save the user's local preferences (selected 2D theme, art intensity, effect schedule/density/scope, optional per-component background colors, and user-uploaded chat wallpaper) via chrome.storage.local. No data leaves the browser.
  ```
- **`scripting`**:
  ```text
  Used only to inject the extension's theme stylesheet and Canvas animation scripts into already-open SocChat tabs when the user first installs, enables, or updates the extension so changes apply immediately without requiring a manual page reload.
  ```
- **`host_permissions` (`https://socchat.vn/*`, `https://socchat.vnpaytest.vn/*`)**:
  ```text
  Restricts the extension to only style and render decorative themes on the SocChat web app (production and staging/test domains) and enables live synchronization from the popup UI to open SocChat tabs.
  ```
- **Are you using remote code?**: Chọn **`No, I am not using Remote code`**
- **Data Usage**:
  - **Không tích** bất kỳ loại dữ liệu thu thập nào.
  - Tích đủ **3 cam kết (Certify)**: không bán/chuyển dữ liệu, không dùng ngoài mục đích cốt lõi, không dùng cho mục đích tín dụng/cho vay.
- **Privacy Policy URL**:
  - Đẩy file `PRIVACY.md` lên 1 repo GitHub public (hoặc trang Notion/Google Sites công khai) rồi dán link vào ô này.

---

## 4. Đóng gói lại file `.zip` khi cần cập nhật phiên bản mới

Chạy lệnh PowerShell sau tại `D:\consoc\socchat-chrome-ext`:

- Bản đầy đủ (gồm cả `socchat.vn` và `socchat.vnpaytest.vn` — phù hợp Unlisted / nội bộ):
  ```powershell
  .\scripts\pack-store.ps1
  ```
- Bản Public chỉ gồm `socchat.vn` (tự động loại domain `vnpaytest` trong bản zip):
  ```powershell
  .\scripts\pack-store.ps1 -ProdOnly
  ```
File zip thành phẩm nằm tại `dist\socchat-theme-effects-v2.0.1.zip` (hoặc `-prod.zip`).
