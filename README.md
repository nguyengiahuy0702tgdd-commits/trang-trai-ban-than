# Trang Trại Bạn Thân 🌻

Game nông trại 3D chơi cùng bạn bè (1–5 người) ngay trên trình duyệt.

## Cấu trúc thư mục

```
trang-trai-ban-than/
├── index.html      ← khung trang: giao diện, nút bấm, bảng menu
├── css/
│   └── style.css   ← toàn bộ màu sắc, bố cục, kiểu chữ
├── js/
│   └── game.js     ← toàn bộ code game (3D, nhân vật, nhiệm vụ, chơi mạng...)
└── .vscode/        ← cài đặt gợi ý cho VS Code
```

## Chạy thử trên máy (VS Code)

1. Cài tiện ích **Live Server** (VS Code sẽ tự gợi ý khi mở thư mục này).
2. Chuột phải vào `index.html` → **Open with Live Server**.
3. Trình duyệt tự mở game. Sửa code rồi bấm Ctrl+S là trang tự tải lại.

> Không mở `index.html` bằng cách nhấp đúp: trình duyệt chặn file `js/game.js` khi mở trực tiếp từ ổ đĩa, game sẽ không chạy. Luôn mở bằng Live Server (hoặc qua link GitHub Pages).

## Đưa lên GitHub Pages

Tải cả thư mục lên một repository (giữ nguyên cấu trúc `css/`, `js/`), rồi vào **Settings → Pages → Deploy from a branch → main → / (root) → Save**.

## Thư viện dùng (tải tự động qua mạng)

- three.js r160 (đồ họa 3D)
- PeerJS 1.5.4 (chơi mạng ngang hàng)
- Phông chữ Baloo 2 (Google Fonts)
