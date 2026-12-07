// Dùng khi triển khai bằng Cloudflare WORKERS (thay cho Pages Functions)
import { handle, handleAdmin } from "./proxy-core.js";
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/proxy") return handle(request, env);
    if (pathname === "/api/admin") return handleAdmin(request, env);
    return env.ASSETS.fetch(request);
  },
};
