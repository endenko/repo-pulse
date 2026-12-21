# 🧭 RepoPulse — Sức khỏe repo GitHub

Dashboard chi tiết cho 1 repo GitHub — Star, Fork, Issues, Ngôn ngữ, License, Topics + **điểm khỏe** (health score) + vòng tròn hoạt động.

## 🚀 Chạy

```bash
cd repo-pulse
npm run serve          # http://localhost:8080
# hoặc mở http://localhost:8080/ vào trình duyệt
```

Không cần build, không cần framework — mở `index.html` qua một máy chủ tĩnh (module ES không chạy trực tiếp bằng `file://`).

## 📁 Cấu trúc

```
repo-pulse/
├── index.html            — shell dashboard
├── css/styles.css        — design system dark
├── js/utils.js           — hàm thuần (fmtStars, healthScore, langBarConfig...)
├── js/app.js             — logic app (fetch GitHub REST, offline fallback, render)
├── data/snapshot.json    — snapshot offline mặc định (tensorflow/tensorflow)
├── scripts/snapshot.mjs  — sinh snapshot offline cho repo khác
├── tests/utils.test.mjs  — node:test (8 test)
└── package.json          — "test": "node --test tests/" | "serve": "python3 -m http.server 8080"
```

## ⚙️ Tính năng chính

- **LIVE**: gọi trực tiếp GitHub REST API (`/repos/{owner}/{repo}` + `/languages`) — không cần token.
- **OFFLINE**: nếu lỗi API, dùng snapshot đã nhúng (`data/snapshot.json`) + toast cảnh báo.
- **Health score** (0-100): kết hợp độ → gần nhất push, tỷ lệ issue/sao, số ngôn ngữ, quy mô stars.
- **Vòng hoạt động**: kể từ push gần nhất ("% năm").
- **Top ngôn ngữ**: thanh tiến trình theo số bytes.
- **Topics chips** + thông tin chi tiết (branch, size, license, ngày tạo).
- **CSV/link GitHub** + nhanh để xem `tensorflow/tensorflow`, `facebook/react`, `endenko/cute-games`.

## 🧪 Test & snapshot

```bash
npm test               # 8 test (node:test) — utils.js
npm run snapshot -- owner/repo   # tạo lại data/snapshot.json
```

## 📝 Ghi chú
- `healthScore` là **heuristic tham khảo**, không phải chỉ số chính thức GitHub.
- Không lưu token nào trong trang. API Public chỉ giới hạn 60 req/giờ trên IP.
