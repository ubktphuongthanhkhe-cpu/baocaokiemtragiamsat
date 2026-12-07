# Triển khai GitHub + Cloudflare (ẩn link Google Apps Script)

Link Apps Script chỉ nằm trong biến bí mật của Cloudflare, không có trong mã nguồn/GitHub.
Trình duyệt chỉ gọi `/api/proxy`; máy chủ Cloudflare mới gọi Google và tự thêm khóa `GAS_KEY`.

## 1. Apps Script
1. Dán `code.gs` → Triển khai Web App (Chạy bằng: Tôi; Truy cập: Bất kỳ ai).
2. Project Settings → Script properties → thêm `KEY` = chuỗi bí mật dài (vd 32 ký tự ngẫu nhiên).
3. Sao chép URL `/exec`.

## 2. Cloudflare Workers (GitHub → Workers Builds)
Cấu trúc: web nằm trong `public/`, Worker `worker.js` xử lý `/api/proxy`.
1. Đẩy toàn bộ thư mục lên GitHub (giữ nguyên cấu trúc, `wrangler.toml` ở thư mục gốc).
2. Build command: để trống · Deploy command: `npx wrangler deploy` · Root directory: `/`.
3. Sửa `name` trong `wrangler.toml` đúng tên Worker trên Cloudflare.
4. Worker → Settings → Variables and Secrets → thêm **Secret** `GAS_URL` và `GAS_KEY` → Deploy.

## Lưu ý
- Đổi `KEY` định kỳ; nếu lộ URL Google cũng không gửi được vì thiếu khóa.
- Không commit `.dev.vars`.

## Trang quản trị (admin.html)
Thêm Secret `ADMIN_PASS` (mật khẩu đăng nhập) trên Cloudflare cùng `GAS_URL`, `GAS_KEY`. Mật khẩu được kiểm tra ở Worker (`/api/admin`), không nằm trong mã nguồn.
