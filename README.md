# Trang Trại Bạn Thân 🌻

Game nông trại 3D chơi cùng bạn bè (1–5 người). Cài được như một ứng dụng riêng có biểu tượng.

## Cấu trúc thư mục

```
trang-trai-ban-than/
├── index.html            ← khung trang: giao diện, nút bấm, bảng menu
├── manifest.webmanifest  ← thông tin ứng dụng: tên, biểu tượng, màu
├── sw.js                 ← cho phép cài app và chơi một mình khi mất mạng
├── css/style.css         ← màu sắc, bố cục, kiểu chữ
├── js/game.js            ← toàn bộ code game
├── js/app.js             ← nút "Cài game về máy"
└── icons/                ← biểu tượng ứng dụng các cỡ
```

## Chạy thử trên máy (VS Code)

Cài tiện ích **Live Server**, chuột phải `index.html` → **Open with Live Server**.
Không nhấp đúp mở `index.html` trực tiếp (trình duyệt sẽ chặn `js/game.js`).

## Cài game thành ứng dụng

Sau khi đưa lên GitHub Pages, mở link bằng Edge hoặc Chrome rồi:
- bấm nút **📲 Cài game về máy** ở màn hình chính, hoặc
- bấm biểu tượng **Cài đặt ứng dụng** ở cuối thanh địa chỉ.

Game sẽ có biểu tượng trên Desktop và Start, mở trong cửa sổ riêng.
Mỗi lần cập nhật game lên GitHub, ứng dụng đã cài tự nhận bản mới ở lần mở sau.
