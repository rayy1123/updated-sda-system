# SDA (Software Development AI) — Backend Rust (Placeholder)

Direktori ini disiapkan untuk implementasi backend **Rust** pada tahap berikutnya dengan arsitektur **1 binary tunggal** yang mendukung 2 mode:

1. **`sda server` (Hub / Control Plane):**
   - `axum` + `tokio` + `sqlx` (embedded **SQLite** `sda.db`) + `rust-embed` (aset `../frontend/dist`).
   - Autentikasi akun SDA (`Argon2id`) + sesi cookie `HttpOnly; SameSite=Strict` + rate-limiter.
   - RBAC (`superadmin`, `admin`, `developer`, `viewer`) + per-PC node assignment + Audit Log.
   - Penyimpanan terenkripsi untuk kredensial PC (`AES-256-GCM` / `ChaCha20-Poly1305` + `zeroize`).
   - Optional local **Linux PAM** login mode (`libpam0g` FFI di `spawn_blocking`).
2. **`sda agent` (Node Daemon — ~3–6 MB RAM per PC):**
   - Koneksi keluar (*outbound TLS WebSocket*) ke Hub menggunakan *enrollment token*.
   - Heartbeat metrik PC ringan (CPU, RAM, Disk, Load, Uptime).
   - Deteksi otomatis AI CLI di `PATH` (`claude`, `gemini`, `codex`, `opencode`, `aider`, `ollama`).
   - Eksekusi `tmux` tanpa shell + `pty-process` / `nix` untuk streaming PTY.

## Kontrak Endpoint Target
- `POST /api/login`, `POST /api/logout`, `GET /api/me`
- `GET /api/nodes`, `POST /api/nodes`, `DELETE /api/nodes/:id`
- `GET /api/nodes/:id/sessions`, `POST /api/nodes/:id/sessions`, `DELETE /api/nodes/:id/sessions/:name`
- `GET /api/users`, `POST /api/users`, `PATCH /api/users/:id`
- `GET /api/audit`
- `WS /ws?node=<id>&session=<name>`
