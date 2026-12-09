// Lõi xử lý dùng chung cho Pages Function và Worker
const MAU = ["Mau_01", "Mau_02", "Mau_03"];
const MAX_BODY = 8 * 1024 * 1024; // 8 MB
const json = (o, s = 200) => new Response(JSON.stringify(o), {
  status: s, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

export async function handle(request, env) {
  if (!env.GAS_URL || !env.GAS_KEY) return json({ success: false, message: "Máy chủ chưa cấu hình GAS_URL / GAS_KEY." }, 500);
  if (request.method !== "POST") return json({ success: false, message: "Chỉ chấp nhận POST." }, 405);

  // Chỉ cho phép gọi từ chính trang web này (chặn trang lạ dùng ké)
  const origin = request.headers.get("Origin");
  if (!origin || new URL(origin).host !== new URL(request.url).host) return json({ success: false, message: "Nguồn gọi không hợp lệ." }, 403);

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ success: false, message: "Tệp quá lớn." }, 413);
  let d;
  try { d = JSON.parse(raw); } catch { return json({ success: false, message: "Dữ liệu không hợp lệ." }, 400); }
  if (!MAU.includes(d.loaiMau) || !/\.docx$/i.test(d.fileName || "") || !d.fileBase64 || !d.donvi)
    return json({ success: false, message: "Thiếu hoặc sai thông tin báo cáo." }, 400);

  // Chỉ chuyển tiếp các trường cần thiết + khóa bí mật do máy chủ thêm vào
  const body = JSON.stringify({
    key: env.GAS_KEY, loaiMau: d.loaiMau, donvi: String(d.donvi).slice(0, 200),
    nguoiCapNhat: String(d.nguoiCapNhat || "").slice(0, 100), thoigian: d.thoigian,
    thang: +d.thang, nam: +d.nam, fileName: String(d.fileName).slice(0, 200),
    fileBase64: d.fileBase64, thongKe: Array.isArray(d.thongKe) ? d.thongKe.map(Number) : [] });
  try {
    const r = await fetch(env.GAS_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body, redirect: "follow" });
    const t = await r.text();
    try { return json(JSON.parse(t), 200); } catch { return json({ success: false, message: "Google trả về dữ liệu lạ (HTTP " + r.status + "). Kiểm tra GAS_URL và quyền truy cập Web App." }, 502); }
  } catch { return json({ success: false, message: "Không kết nối được máy chủ Google." }, 502); }
}

// ---- Trang quản trị: kiểm tra mật khẩu Ở MÁY CHỦ rồi mới đọc thống kê từ Google ----
// Cần thêm Secret ADMIN_PASS trên Cloudflare (mật khẩu đăng nhập admin.html)
export async function handleAdmin(request, env) {
  if (!env.GAS_URL || !env.GAS_KEY || !env.ADMIN_PASS) return json({ success: false, message: "Chưa cấu hình GAS_URL / GAS_KEY / ADMIN_PASS trên Cloudflare." }, 500);
  if (request.method !== "POST") return json({ success: false, message: "Chỉ chấp nhận POST." }, 405);
  const origin = request.headers.get("Origin");
  if (!origin || new URL(origin).host !== new URL(request.url).host) return json({ success: false, message: "Nguồn gọi không hợp lệ." }, 403);
  let d; try { d = await request.json(); } catch { return json({ success: false, message: "Dữ liệu không hợp lệ." }, 400); }
  const a = new TextEncoder().encode(String(d.pass || "")), b = new TextEncoder().encode(env.ADMIN_PASS);
  let diff = a.length ^ b.length; for (let i = 0; i < b.length; i++) diff |= (a[i] || 0) ^ b[i];
  if (diff !== 0) { await new Promise(r => setTimeout(r, 800)); return json({ success: false, message: "Sai mật khẩu." }, 401); }
  const sheet = String(d.sheet || "");
  if (sheet && !/^Mau_0[123]\/T\d{2}-\d{4}$/.test(sheet)) return json({ success: false, message: "Tham số không hợp lệ." }, 400);
  try {
    const u = env.GAS_URL + "?key=" + encodeURIComponent(env.GAS_KEY) + (sheet ? "&sheet=" + encodeURIComponent(sheet) : "");
    const r = await fetch(u, { redirect: "follow" }), t = await r.text();
    try { return json(JSON.parse(t), 200); } catch {
      const hint = t.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
      return json({ success: false, message: "Google trả về dữ liệu lạ (HTTP " + r.status + "): " + hint }, 502); }
  } catch { return json({ success: false, message: "Không kết nối được máy chủ Google." }, 502); }
}
