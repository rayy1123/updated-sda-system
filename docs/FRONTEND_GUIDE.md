# Panduan Pengembangan Frontend — SDA (Software Development AI)

> **Dokumen Acuan Kolaborasi (Developer & AI Coding Assistant)**  
> Proyek: **SDA — Software Development AI** (`sda-web/frontend`)  
> Stack: **React 19 + TypeScript 5.8 + Vite 6 + Zustand 5 + `@xterm/xterm` v6**  
> Arsitektur: **Feature-Based Architecture** · **Mobile-Ready PWA** · **Mode Dummy Data (Backend Rust Standby)**

Dokumen ini adalah panduan resmi pengerjaan frontend **SDA** untuk kolaborator baru maupun AI coding assistant yang digunakan selama pengembangan. **Semua kode, komponen, dan PR baru wajib mengikuti aturan di dokumen ini** agar konsisten, bebas *deprecated API*, dan siap disambungkan ke single-binary backend **Rust** pada tahap berikutnya.

---

## Daftar Isi

1. [Gambaran Proyek & Status Saat Ini](#1-gambaran-proyek--status-saat-ini)
2. [Aturan Wajib (Non-Negotiable Rules untuk Developer & AI)](#2-aturan-wajib-non-negotiable-rules-untuk-developer--ai)
3. [Struktur Folder (Feature-Based Architecture)](#3-struktur-folder-feature-based-architecture)
4. [Alur Halaman, Routing & Matriks RBAC](#4-alur-halaman-routing--matriks-rbac)
5. [Arsitektur Dual-Mode Terminal (`tmux` & `Plain Bash`)](#5-arsitektur-dual-mode-terminal-tmux--plain-bash)
6. [Standar UI/UX, Tema, Animasi, Mobile & PWA](#6-standar-uiux-tema-animasi-mobile--pwa)
7. [Panduan Menambah Fitur & Transisi ke Backend Rust](#7-panduan-menambah-fitur--transisi-ke-backend-rust)
8. [Setup Lokal, Quality Gate & Checklist Sebelum Commit/PR](#8-setup-lokal-quality-gate--checklist-sebelum-commitpr)
9. [Prompt Siap Pakai untuk AI Assistant Kolaborator](#9-prompt-siap-pakai-untuk-ai-assistant-kolaborator)

---

## 1. Gambaran Proyek & Status Saat Ini

**SDA (Software Development AI)** adalah *control center* web ultra-ringan untuk:
- Memantau banyak PC/VPS Ubuntu terdaftar dalam satu **Dashboard Fleet** (CPU, RAM, Disk, sparkline live, status Online/Offline).
- Mendeteksi otomatis **AI Coding Agent CLI** yang terpasang di masing-masing PC (`Claude Code`, `Gemini CLI`, `Codex CLI`, `OpenCode`, `Aider`, `Ollama`).
- Membuka **Dual-Mode Terminal** (**`tmux` & AI Agents** + **`Plain Bash`**) langsung di browser desktop maupun HP/PWA.
- Mendelegasikan akses secara aman lewat **RBAC 4 Role** (`Superadmin`, `Admin`, `Developer`, `Viewer`), di mana atasan mendaftarkan PC & kredensial lalu role di bawahnya cukup login akun SDA dan langsung memakai PC yang di-assign.

> **Status Tahap Saat Ini:**
> - **Frontend (`frontend/`)** aktif menggunakan **Dummy Data (`mockApi.ts`) & Interactive Mock PTY (`mockPty.ts`)** dengan persistensi di `sessionStorage`.
> - **Backend (`backend/`)** masih *placeholder* (Rust `sda server` + `sda agent` + SQLite embedded akan dikerjakan pada fase terpisah). **Jangan ubah kontrak data/API secara sepihak tanpa menyinkronkan dengan dokumen kontrak API.**

---

## 2. Aturan Wajib (Non-Negotiable Rules untuk Developer & AI)

### A. Header Copyright di Setiap File Source
Setiap file source baru (`.ts`, `.tsx`, `.css`, `.js`) **wajib** mencantumkan header copyright di baris paling atas:

```ts
/**
 * Created by Muhamad Syafii
 * DD/MM/YYYY - muhamadsyafii4@gmail.com
 * Copyright (c) YYYY.
 * All Rights Reserved
 */
```

*(Ganti `DD/MM/YYYY` dan `YYYY` dengan tanggal pembuatan file. Jangan hapus header copyright pada file yang sudah ada saat melakukan edit.)*

---

### B. Dilarang Menggunakan Paket, Tipe, atau API Deprecated
Setiap perubahan **wajib** memakai standar modern non-deprecated berikut:

| Area | WAJIB Digunakan | DILARANG (Deprecated / Legacy) |
| :--- | :--- | :--- |
| **React 19 Events** | `SyntheticEvent<HTMLFormElement>`, `ChangeEvent`, `KeyboardEvent`, `MouseEvent`, `PointerEvent` | `FormEvent`, `FormEventHandler` *(deprecated di `@types/react` 19)* |
| **React 19 Entry & Components** | `createRoot` (`react-dom/client`), function components standar, JSX transform `react-jsx` | `ReactDOM.render`, `React.FC`, `defaultProps`, `forwardRef` yang tidak perlu |
| **Terminal (`@xterm/*` v6)** | Paket scoped resmi (`@xterm/xterm`, `@xterm/addon-fit`, `@xterm/addon-search`, `@xterm/addon-web-links`) dan `term.options.*` | Paket unscoped `xterm`/`xterm-addon-*`, `term.setOption()`, opsi v5 yang dihapus (`windowsMode`, `fastScrollModifier`, `bellStyle`, `bellSound`, `rendererType: 'canvas'`) |
| **Ikon (`lucide-react`)** | Nama ikon kanonik (mis. `TriangleAlert`, `SquareTerminal`) | Alias deprecated (`AlertTriangle`, `TerminalSquare`) & brand icons yang dihapus di Lucide v1 (`Github`, `Twitter`, dll.) |
| **Web Platform API** | Native `<dialog>` (`showModal()` + `::backdrop`), `ResizeObserver`, `Fullscreen API` standar, `window.visualViewport`, `KeyboardEvent.key` | `window.confirm()`, `keyCode` / `which`, `webkitFullscreenElement` |
| **PWA Meta** | `<meta name="mobile-web-app-capable" content="yes" />` | Hanya mengandalkan meta legacy tanpa manifest & SW |

---

### C. Zero React Re-Render pada Streaming Terminal (`xterm.js`)
- **DILARANG** menyimpan instance `Terminal`, `FitAddon`, `SearchAddon`, koneksi WebSocket/`MockPtyConnection`, atau buffer output karakter ke dalam `useState` maupun Zustand store.
- Seluruh pool terminal dikelola di luar siklus render React di `src/features/terminal/engine/terminalManager.ts` (key: `${nodeId}:${mode}:${sessionName}`) dan di-mount ke DOM melalui `useRef` di `TerminalWorkspace.tsx`.
- React + Zustand **hanya** mengelola UI chrome (daftar sesi, status koneksi, tema, font size, modal, navigasi, dan metrik dashboard).

---

### D. Dual-Mode Terminal (`tmux` & `Plain Bash`) Wajib Dipertahankan
Jangan pernah menghapus atau menggabungkan secara paksa mode **`Plain Bash`** ke dalam `tmux`. Kedua mode adalah identitas inti SDA dengan perilaku spesifik (lihat [Bagian 5](#5-arsitektur-dual-mode-terminal-tmux--plain-bash)).

---

### E. Keamanan & Offline-First (Zero External CDN)
- **DILARANG** memuat script, font, atau stylesheet dari CDN eksternal (Google Fonts, unpkg, jsDelivr, dll.) karena produksi berjalan di LAN offline dengan CSP ketat `'self'` (aset di-embed ke binary Rust via `rust-embed`).
- **DILARANG** menggunakan `dangerouslySetInnerHTML` atau `innerHTML`. Andalkan auto-escaping JSX React.
- **WAJIB** memvalidasi input menggunakan regex terpusat di `src/shared/config/constants.ts`:
  - Username: `USERNAME_REGEX` (`^[a-z_][a-z0-9_-]{0,31}$`) — selalu blokir `root`.
  - Nama sesi terminal: `SESSION_NAME_REGEX` (`^[a-zA-Z0-9_-]{1,32}$`).

---

## 3. Struktur Folder (Feature-Based Architecture)

```text
frontend/
├── index.html                              # Entry HTML + PWA meta tags + viewport-fit=cover
├── package.json                            # Dependencies & scripts
├── tsconfig.json                           # Project references
├── tsconfig.app.json                       # Strict TS (include: vite-env, main, app, shared, features)
├── tsconfig.node.json                      # TS config untuk vite.config.ts
├── vite.config.ts                          # Vite config + proxy /api & /ws ke 127.0.0.1:3000
├── public/
│   ├── logo.svg                            # Logo vektor utama SDA
│   ├── logo-maskable.svg                   # Icon PWA adaptive/maskable (512x512)
│   ├── favicon.svg                         # Favicon browser
│   ├── manifest.webmanifest                # Manifest PWA standalone
│   └── sw.js                               # Service Worker network-first (skip /api & /ws)
└── src/
    ├── vite-env.d.ts                       # Deklarasi tipe vite/client & *.css
    ├── main.tsx                            # React 19 createRoot + initPwa() + CSS
    ├── index.css                           # Design tokens (Dark/Light), layout, animasi, responsive
    ├── app/                                # Shell & orkestrasi level aplikasi
    │   ├── App.tsx                         # Client-side router: / (Landing) -> /login -> /portal
    │   └── PortalLayout.tsx                # Layout portal 2 kolom, Fullscreen sync, visualViewport, modal global
    ├── shared/                             # Kode lintas fitur (types, constants, API/mock, store, PWA, hooks)
    │   ├── types/index.ts                  # Kontrak TypeScript global
    │   ├── config/constants.ts             # 5 tema terminal, katalog AI CLI, role labels, regex, makeSessionKey
    │   ├── services/mockApi.ts             # Mock REST API multi-PC + RBAC + Audit Log (sessionStorage)
    │   ├── store/useAppStore.ts            # Zustand global store
    │   ├── pwa/registerPwa.ts              # Registrasi SW + hook usePwaInstall()
    │   └── hooks/useVisualViewport.ts      # Sinkronisasi tinggi terminal terhadap keyboard virtual HP
    └── features/                           # Modul domain mandiri
        ├── landing/
        │   └── LandingPage.tsx             # Halaman publik (Hero, Live Typing Preview, Workflow, Bento, RBAC, CTA)
        ├── auth/
        │   └── LoginPage.tsx               # Form login SDA + 4-role Quick Demo Login + simulasi rate-limit
        ├── dashboard/
        │   └── DashboardView.tsx           # Command Center Fleet Monitoring + live SVG sparklines & ring gauges
        ├── terminal/
        │   ├── engine/
        │   │   ├── mockPty.ts              # Simulator PTY interaktif (tmux, AI CLI, Plain Bash)
        │   │   └── terminalManager.ts      # Pool non-React xterm.js v6 + Fit/Search/WebLinks/sendInput
        │   └── components/
        │       ├── Sidebar.tsx             # Navigasi RBAC + Terminal Aktif + Inline Rename + tombol "+ Baru"
        │       ├── Topbar.tsx              # Header kontekstual, "Semua Terminal", inline rename, keybar, fullscreen
        │       ├── TerminalWorkspace.tsx   # Host xterm.js + Terminal Hub (Grid & List dipisah tmux vs Plain Bash)
        │       ├── CreateSessionModal.tsx  # Native <dialog> modal buat sesi tmux / AI Agent / Plain Bash
        │       ├── CloseSessionModal.tsx   # Native <dialog> modal konfirmasi Close/Kill sesuai mode & RBAC
        │       ├── MobileKeybar.tsx        # Extra Keys toolbar 2 baris untuk HP/Tablet
        │       └── SearchBar.tsx           # Floating in-terminal search (Ctrl+Shift+F)
        ├── nodes/
        │   └── NodesView.tsx               # (Superadmin) Pendaftaran PC (Agent/SSH), status & AI CLI
        ├── users/
        │   └── UsersView.tsx               # (Superadmin & Admin) Manajemen user, role & matriks assignment PC
        └── audit/
            └── AuditView.tsx               # (Superadmin & Admin) Log aktivitas & penolakan RBAC
```

### Aturan Arah Dependensi (*Import Boundaries*)
1. `features/<x>` **boleh** mengimpor dari `shared/*` dan file internal di dalam `features/<x>` sendiri.
2. `features/<x>` **sebaiknya tidak** mengimpor langsung dari komponen internal `features/<y>` (hubungkan lewat `app/` atau state di `shared/store/`).
3. `app/` merangkai seluruh halaman/layout dari `features/*` dan `shared/*`.
4. Jangan membuat file baru di luar `src/app/`, `src/shared/`, atau `src/features/` (kecuali `main.tsx`, `index.css`, `vite-env.d.ts`).

---

## 4. Alur Halaman, Routing & Matriks RBAC

### Client-Side Routing (`app/App.tsx` & `useAppStore.ts`)
- `/` → **Landing Page** (publik; jika sudah login tombol CTA berubah menjadi *"Buka Portal"*).
- `/login` → **Login Page** (jika sudah login otomatis diarahkan ke `/portal`).
- `/portal` → **Portal Aplikasi** (dilindungi auth guard; jika belum login diarahkan ke `/login`).

### Matriks Hak Akses (RBAC)
Setiap fitur baru **wajib** menghormati batasan 4 role berikut di UI maupun service layer:

| Role | Visibilitas PC | Menu Portal | Akses Terminal | Rename & Kill Sesi |
| :--- | :--- | :--- | :--- | :--- |
| **`Superadmin`** | Semua PC terdaftar | Dashboard, Terminal, Manajemen PC, Users & Akses, Audit Log | Penuh (`tmux`, `Plain Bash`, AI CLI) | Semua sesi di semua PC |
| **`Admin`** | PC yang di-assign | Dashboard, Terminal, Users & Akses *(Developer/Viewer)*, Audit Log *(scoped)* | Penuh pada PC assigned | Semua sesi pada PC assigned |
| **`Developer`** | Hanya PC yang di-assign | Dashboard, Terminal | Penuh pada PC assigned | **Hanya sesi miliknya sendiri** (`ownerUsername === user.username`); sesi orang lain hanya bisa **Detach** |
| **`Viewer`** | Hanya PC yang di-assign | Dashboard *(read-only)* | **Tidak ada** | **Tidak ada** |

### Akun Demo Dummy (untuk QA)
| Username | Password | Role | Cakupan Dummy |
| :--- | :--- | :--- | :--- |
| `superadmin` | `superadmin` | Superadmin | 4 PC (semua) |
| `admin` | `admin` | Admin | 3 PC (`laptop`, `gpu`, `vps`) |
| `budi` | `budi` | Developer | 2 PC (`gpu`, `vps`) |
| `viewer` | `viewer` | Viewer | 3 PC (read-only) |

*(Masukkan password `wrong` 5× untuk menguji simulasi rate-limit `429`. User baru yang dibuat di menu `Users & Akses PC` langsung bisa dipakai login di sesi browser yang sama.)*

---

## 5. Arsitektur Dual-Mode Terminal (`tmux` & `Plain Bash`)

Semua sesi terminal diidentifikasi dengan composite key **`${nodeId}:${mode}:${sessionName}`** (`makeSessionKey()`).

| Aspek | Mode `tmux` (`mode: 'tmux'`) | Mode `Plain Bash` (`mode: 'shell'`) |
| :--- | :--- | :--- |
| **Peran** | Sesi persisten level OS & tempat menjalankan **AI Coding Agents** (`Claude Code`, `Gemini CLI`, `Codex`, `OpenCode`, `Aider`, `Ollama`). | Shell Bash/Zsh ringan non-tmux untuk perintah cepat tanpa mengotori daftar `tmux`. |
| **Persistensi Refresh & Logout** | Tetap hidup saat refresh, tutup tab, logout, maupun restart agent. | Tetap hidup saat pindah tab, refresh, maupun logout *(user-scoped RAM di agent)* sampai `exit`, ditutup manual, atau idle TTL / agent restart. |
| **Perintah `exit`** | Memutus tampilan koneksi (uji **Reconnect**). | Langsung menutup PTY dan **menghapus tab** dari sidebar & daftar sesi *(tetap akurat meski baru di-rename)*. |
| **Modal Close (`CloseSessionModal`)** | **3 tombol:** `Batal`, `Detach (Tutup Tab Saja)`, `Kill (Hapus Permanen)`. | **2 tombol:** `Batal`, `Tutup Terminal` *(tanpa Detach)*. |
| **Inline Rename** | Didukung di Sidebar & Topbar tanpa memutus PTY / menghilangkan output. | Didukung di Sidebar & Topbar tanpa memutus PTY / menghilangkan output. |
| **Terminal Hub (`TerminalWorkspace`)** | Ditampilkan terpisah di section **`tmux & AI Agents`** (Grid & List View). | Ditampilkan terpisah di section **`Plain Shell (Bash)`** (Grid & List View). |

---

## 6. Standar UI/UX, Tema, Animasi, Mobile & PWA

### A. Tema & Design Tokens (`src/index.css`)
- Semua warna wajib memakai CSS custom properties (`--bg-terminal`, `--bg-surface`, `--bg-surface-hover`, `--bg-input`, `--border`, `--text-primary`, `--text-secondary`, `--accent`, `--purple`, `--status-green`, `--status-yellow`, `--status-red`, `--danger`).
- **WAJIB uji tampilan di Dark Mode (`GitHub Dark` / `Tokyo Night`) DAN Light Mode (`GitHub Light`)** setiap kali menambah komponen!
- Pengecualian kontras: preview terminal mockup (`.lp-stage-window`, `.term-card-preview`) sengaja mempertahankan latar gelap `#0d1117` agar warna teks ANSI tetap terbaca tajam di Light Mode.

### B. Animasi & Performa
- Gunakan hanya properti GPU-composited (`transform`, `opacity`, `background-position`) untuk animasi berkelanjutan.
- Gunakan `.anim-rise` / `.lp-anim-up` dengan `animationDelay` bertahap untuk *staggered reveal*.
- Semua animasi baru **wajib** tunduk pada blok `@media (prefers-reduced-motion: reduce)` yang sudah ada di akhir `src/index.css`.

### C. Sidebar, Modal & Auto-Detect AI CLI UX
- **Jangan menumpuk form input panjang di dalam Sidebar.** Sidebar hanya untuk navigasi portal + daftar **Terminal Aktif** (plus inline rename & tombol `+ Baru`).
- **Jangan memakai checklist manual AI CLI saat pendaftaran PC dan hindari dropdown kaku untuk AI launcher.** Daftar AI CLI selalu berasal dari *auto-scan* `PATH` PC target (dengan tombol **Scan CLI** di `NodesView`), lalu di `CreateSessionModal` ditampilkan sebagai **field `Perintah Awal / Startup Command (Opsional)` + chip preset auto-detect** sesuai CLI yang benar-benar terpasang di PC terpilih (user tetap bebas mengetik perintah bebas atau membiarkannya kosong).
- Semua form pembuatan sesi baru diletakkan di **Modal `<dialog>`** (`CreateSessionModal.tsx`), dan konfirmasi penutupan di `CloseSessionModal.tsx`.

### D. Mobile & PWA
- Layout harus tetap nyaman mulai dari lebar `360px` (sidebar otomatis menjadi slide-over drawer).
- Pertahankan dukungan `useVisualViewport()` (`--app-height`), safe-area insets (`env(safe-area-inset-*)`), dan `MobileKeybar` (`onPointerDown` `e.preventDefault()` agar tidak menutup keyboard HP).
- Pada `public/sw.js`, **JANGAN PERNAH** men-cache path `/api/*` atau `/ws`.

---

## 7. Panduan Menambah Fitur & Transisi ke Backend Rust

### Menambah Fitur Baru
1. Buat folder `src/features/<nama-fitur>/` (pisahkan `components/`, `hooks/`, atau `utils/` jika lebih dari 2 file).
2. Tambahkan tipe domain di `src/shared/types/index.ts`.
3. Tambahkan metode simulasi di `src/shared/services/mockApi.ts` dengan aturan validasi, RBAC, dan pencatatan `appendAudit(...)`.
4. Ekspos state & action di `src/shared/store/useAppStore.ts`.
5. Hubungkan view ke `PortalLayout.tsx`, `Sidebar.tsx`, dan `Topbar.tsx` sesuai role yang diizinkan.

### Persiapan Transisi ke Backend Rust (Nanti)
Konfigurasi proxy di `frontend/vite.config.ts` sudah memetakan `/api` dan `/ws` ke `http://127.0.0.1:3000`. Saat backend Rust mulai tersedia:
1. Buat `src/shared/services/liveApi.ts` dengan signature fungsi yang **100% identik** dengan `mockApi.ts`.
2. Buat `src/features/terminal/engine/wsPty.ts` dengan interface yang **100% identik** dengan `MockPtyConnection` (`connect()`, `sendInput()`, `resize()`, `close()`, `updateSessionName()`).
3. Switch melalui env flag Vite (mis. `VITE_USE_MOCK=false`) sehingga seluruh komponen UI di `src/features/*` tidak perlu diubah.

---

## 8. Setup Lokal, Quality Gate & Checklist Sebelum Commit/PR

### Setup & Branching Git
Sebelum mulai coding, baca aturan lengkap di [`docs/GIT_WORKFLOW.md`](./GIT_WORKFLOW.md):
- Selalu buat branch dari `main` terbaru:
  - Fitur baru: `<namaOrang>/feature/<nama-fitur>`
  - Perbaikan bug: `<namaOrang>/fix/<nama-bug>`
- **Jangan `git commit` / `git push` otomatis oleh AI** tanpa aba-aba developer.

### Menjalankan Secara Lokal
```bash
cd frontend
npm install
npm run dev
```

### Quality Gate Wajib (Harus 0 Error Sebelum Push / PR)
```bash
cd frontend
npm run typecheck   # tsc -b --noEmit (strict, noUnusedLocals, noUnusedParameters, noUncheckedSideEffectImports)
npm run build       # Validasi build produksi Vite -> frontend/dist/
```

### Checklist QA Manual Sebelum Mengajukan PR
- [ ] Seluruh file baru memiliki **header copyright** yang benar.
- [ ] Tidak ada API/ikon/event deprecated (`FormEvent`, `AlertTriangle`, `xterm` unscoped, `window.confirm`, dll.).
- [ ] Tidak ada CDN eksternal & tidak ada `dangerouslySetInnerHTML`.
- [ ] **Landing Page (`/`)**: tampil rapi & animasi mulus di desktop & mobile, dark & light mode, interactive terminal tabs berjalan.
- [ ] **Login (`/login`)**: 4 role Quick Login jalan, `root` ditolak, password `wrong` 5× memicu `429`.
- [ ] **Dashboard Fleet**: KPI, sparkline live, CPU ring gauge, filter PC/status/AI CLI, dan panel *Active Agents* berjalan normal di Dark & Light Mode.
- [ ] **Terminal Hub & Workspace**: toggle Grid/List memisahkan `tmux & AI Agents` vs `Plain Shell (Bash)`, tombol `Semua Terminal` di Topbar berfungsi, `CreateSessionModal` menyediakan input *Startup Command* opsional + chip AI CLI hasil auto-detect PC terpilih, dan tombol **Scan CLI** di `NodesView` berjalan normal.
- [ ] **Inline Rename & Lifecycle**: rename di Sidebar & Topbar tidak memutus terminal; ketik `exit` di `Plain Bash` otomatis menghapus tab; modal close `Plain Bash` hanya 2 tombol (`Batal` & `Tutup Terminal`) dan `tmux` 3 tombol (`Batal`, `Detach`, `Kill Permanen`).
- [ ] **RBAC**: login `budi` (`Developer`) tidak melihat PC milik Superadmin, tidak melihat menu admin, dan tidak bisa Rename/Kill sesi milik `admin`; login `viewer` murni read-only.
- [ ] **Mobile & PWA**: drawer sidebar, `MobileKeybar` (tombol `Keyboard` di Topbar), resize `Fullscreen` + `Esc`, dan `manifest.webmanifest` valid tanpa error console.

---

## 9. Prompt Siap Pakai untuk AI Assistant Kolaborator

Kolaborator baru bisa langsung menyalin blok berikut ke AI coding assistant mereka di awal sesi kerja:

```text
Kamu sedang membantu mengerjakan frontend proyek SDA (Software Development AI) di `sda-web/frontend`.
Sebelum mengedit kode, WAJIB baca `docs/FRONTEND_GUIDE.md` terlebih dahulu dan patuhi semua aturan ini:
1. Arsitektur: Feature-Based Architecture (`src/app/`, `src/shared/`, `src/features/`).
2. Copyright header wajib di baris pertama setiap file source baru:
   /**
    * Created by Muhamad Syafii
    * DD/MM/YYYY - muhamadsyafii4@gmail.com
    * Copyright (c) YYYY.
    * All Rights Reserved
    */
3. Dilarang memakai API deprecated: gunakan React 19 `SyntheticEvent` (bukan `FormEvent`), paket scoped `@xterm/*` v6 + `term.options.*`, nama ikon kanonik `lucide-react` (mis. `TriangleAlert`, `SquareTerminal`), dan native `<dialog>`.
4. JANGAN taruh instance `xterm.js` atau PTY stream di React state/Zustand — wajib lewat `terminalManager.ts` + `useRef` (0 re-render).
5. Pertahankan Dual-Mode Terminal (`tmux` + `Plain Bash`), RBAC 4 role (`superadmin`, `admin`, `developer`, `viewer`), dukungan Dark & Light Mode, Mobile Extra Keys + PWA, serta zero external CDN.
6. Tahap ini masih Dummy Data (`mockApi.ts` & `mockPty.ts`) — jangan sentuh backend Rust dulu.
7. Baca juga `docs/GIT_WORKFLOW.md`: selalu buat branch dari `main` (`<namaOrang>/feature/...` atau `<namaOrang>/fix/...`) dan JANGAN commit/push tanpa aba-aba developer.
8. Selalu jalankan `npm run typecheck && npm run build` di `frontend/` sebelum selesai.
```

