<p align="center">
  <img src="frontend/public/logo.svg" alt="SDA logo" width="92" height="92" />
</p>

<h1 align="center">SDA — Software Development AI</h1>

<p align="center">
  <strong>Software Development AI (SDA)</strong> — Ultra-lightweight self-hosted Multi-PC Web Terminal (<code>tmux</code> &amp; <code>Plain Bash</code>), Fleet Monitor, and AI Coding Agent Control Center with Role-Based Access Control.<br />
  Single-binary target architecture: <strong>Rust</strong> (Hub + Node Agent + Embedded SQLite) + <strong>React (Vite + TypeScript · Feature-Based Architecture)</strong>.
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-blue.svg" /></a>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=0d1117" />
  <img alt="TypeScript 5.8" src="https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white" />
  <img alt="Vite 6" src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" />
  <img alt="Rust Backend: Planned" src="https://img.shields.io/badge/Rust-Planned-DEA584?logo=rust&logoColor=0d1117" />
  <img alt="Platform: Ubuntu / Linux" src="https://img.shields.io/badge/Platform-Ubuntu%20%2F%20Linux-E95420?logo=ubuntu&logoColor=white" />
  <img alt="RBAC: Multi-Role" src="https://img.shields.io/badge/Access-RBAC%20Multi--PC-a371f7" />
</p>

---

> **Current Development Status**
> - **Frontend (`frontend/`)** — **Ready to run** with **Feature-Based Architecture**, public **Landing Page (`/`) → Login (`/login`) → Portal (`/portal`)**, **Dual-Mode Terminal (`tmux` + `Plain Bash`)**, Fleet Dashboard, Multi-PC Monitoring, Dynamic AI CLI Launcher, RBAC (`Superadmin` / `Admin` / `Developer` / `Viewer`), PC & User Assignment Management, and Audit Logs *(Dummy Data & Interactive Mock PTY Mode)*.
> - **Backend (`backend/`)** — **Placeholder** (Rust Hub + Node Agent + SQLite + encrypted credentials + `rust-embed` scheduled for the next phase).
> - **Deployment (`deploy/`)** — **Placeholder** (`systemd` unit & security templates).

---

## Overview

**SDA (Software Development AI)** unifies lightweight `tmux` multi-terminal access, real-time PC fleet monitoring, and AI coding agent management across multiple Ubuntu machines—without heavy infrastructure like Terraform, Docker, Kubernetes, or PostgreSQL.

- **Public Landing Page → Protected Portal:** Visitors start at the lightweight **Landing Page** (`/`) showcasing SDA's capabilities, sign in at `/login`, and enter the protected multi-PC **Portal** (`/portal`).
- **Dual-Mode Terminal (`tmux` + `Plain Bash`):**
  - **`tmux` & AI Agents (OS-Persistent):** Survives browser refreshes, closed tabs, logouts, and agent restarts—and can also be attached directly from SSH/local Ubuntu (`tmux attach`). Ideal for long-running builds, dev servers, and AI coding agents.
  - **`Plain Bash` (User-Scoped Agent RAM):** Lightweight non-tmux Bash/Zsh tabs scoped to the user account—stay alive across `F5` refreshes and logouts until you type `exit`, close them manually, or hit idle TTL / agent restart (with per-user tab cap in the Rust agent).
- **Fleet Dashboard & PC Monitoring:** View all registered PCs (according to your role permissions) in one place with live CPU, RAM, Disk, load average, uptime, `tmux`/`bash` counts, and Online/Offline indicators.
- **Auto-Detected AI CLIs per PC:** Each registered PC automatically reports which AI CLIs are installed (`Claude Code`, `Gemini CLI`, `Codex CLI`, `OpenCode`, `Aider`, `Ollama`). The session launcher dynamically exposes only the AI CLIs actually available on the selected PC.
- **Delegated Access & RBAC:** `Superadmin` registers PCs (via Agent Token or encrypted SSH/OS credentials), creates SDA user accounts, assigns roles (`Admin`, `Developer`, `Viewer`), and scopes which PCs each user may access. Lower roles simply sign in to SDA and use their assigned PCs without ever needing OS/SSH passwords.
- **Zero-Re-Render Terminal Engine:** `@xterm/xterm` v6 instances (`fit`, `search`, `web-links`) are pooled by `${nodeId}:${mode}:${sessionName}` inside a non-React `TerminalManager` via `useRef`, giving 0 React re-renders during terminal streaming.
- **Mobile-Ready & Installable PWA:** Includes a web app manifest (`manifest.webmanifest`), standalone Service Worker (`sw.js`), one-click **Install App** CTA, `visualViewport` mobile keyboard auto-resize, safe-area insets, and a toggleable **Extra Keys Bar** (`ESC`, `TAB`, sticky `CTRL`/`ALT`, `^C`, `^L`, `tmux` prefix, arrows, paste, symbols).
- **Polished Terminal UX:** Node Switcher, 5 themes (**GitHub Dark**, **GitHub Light**, **Tokyo Night**, **Dracula**, **Monokai**), font sizing (`A-`/`A+`), search (`Ctrl+Shift+F`), Fullscreen API synced with `Esc`, Reconnect, Detach, and a native `<dialog>` Close/Kill modal enforcing owner permissions.

---

## Role-Based Access Control (RBAC)

| Role | PC Visibility | Capabilities |
| :--- | :--- | :--- |
| **`Superadmin`** | All registered PCs | Full fleet access, register/toggle/delete PCs (Agent Token or encrypted SSH credentials), manage all users & roles, assign PCs, control all `tmux`/AI sessions, view global Audit Logs. |
| **`Admin`** | Assigned PCs | Monitor & open terminals on assigned PCs, manage/kill any `tmux` or AI Agent session on assigned PCs, create & assign `Developer`/`Viewer` users within owned PCs, view scoped Audit Logs. |
| **`Developer`** | Assigned PCs only | Sign in and use assigned PCs without knowing OS credentials; create & run `tmux` + available AI CLI sessions; **Kill** only own sessions (can only **Detach** sessions owned by others). |
| **`Viewer`** | Assigned PCs only | Read-only access to the Fleet Dashboard (PC metrics and active session counts). No terminal access. |

---

## Architecture

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Frontend UI** | React 19 + TypeScript 5.8 + Vite 6 + Zustand 5 + `lucide-react` | Fleet Dashboard, Multi-PC Terminal Workspace, PC/Nodes Management, Users & Assignment Matrix, Audit Log, and native `<dialog>` modals. |
| **Terminal Engine** | `@xterm/xterm` v6 + `@xterm/addon-fit` + `@xterm/addon-search` + `@xterm/addon-web-links` | Multi-node terminal pool managed outside React state via `TerminalManager`. |
| **Dummy Layer *(Active)*** | `mockApi.ts` + `mockPty.ts` | Full in-browser simulation of multi-PC fleet, RBAC enforcement, live metric ticks, `sessionStorage` persistence, and per-node AI CLI / shell PTYs. |
| **Backend Hub *(Next Phase)*** | Rust (`tokio` + `axum` + `sqlx`/SQLite + `rust-embed`) | Single binary serving embedded React assets, Argon2id auth, RBAC, encrypted node secrets (`AES-256-GCM` + `zeroize`), and WebSocket routing. |
| **Node Agent *(Next Phase)*** | Rust (`sda agent` + `pty-process` / `nix`) | Ultra-lightweight daemon (~3–6 MB RAM) per PC: outbound TLS to Hub, telemetry heartbeat, auto-scan installed AI CLIs in `PATH`, and `tmux` PTY bridge. |
| **Persistence** | `tmux` | Keeps shell and AI coding agent sessions alive across browser refreshes, detaches, and disconnects. |

```text
┌────────────────────────────────────────────────────────────────────┐
│                       Browser (React 19 SPA)                       │
│  Dashboard Fleet │ Terminal & AI │ Nodes │ Users & RBAC │ Audit    │
│                  └─► TerminalManager (xterm.js pool, 0 re-render)  │
└───────────────────────────────┬────────────────────────────────────┘
                                │ HTTPS REST (/api/*) + WSS (/ws)
                                ▼
┌────────────────────────────────────────────────────────────────────┐
│            SDA Hub (Target: Single-Binary Rust + SQLite)           │
│   Argon2id Auth · RBAC · Encrypted Node Secrets · Audit Logs       │
└──────────────┬────────────────────────────────┬────────────────────┘
               │ Outbound TLS Agent / SSH       │ Outbound TLS Agent
               ▼                                ▼
  ┌─────────────────────────┐      ┌─────────────────────────┐
  │ PC 1: ubuntu-laptop     │      │ PC 2: workstation-gpu   │
  │ tmux + Claude, Gemini   │      │ tmux + OpenCode, Aider  │
  └─────────────────────────┘      └─────────────────────────┘
```

---

## Project Structure (Feature-Based Frontend Architecture)

```text
sda-web/
├── LICENSE                               # MIT License
├── README.md                             # Project documentation
├── .gitignore                            # Ignores node_modules, dist, target, .env
├── backend/                              # Rust Hub + Agent placeholder (next phase)
│   └── README.md
├── deploy/                               # systemd & security templates placeholder
│   └── README.md
└── frontend/                             # React 19 + Vite 6 + TypeScript (Feature-Based)
    ├── index.html                        # SPA entry document
    ├── package.json                      # Dependencies & npm scripts
    ├── tsconfig.json                     # TypeScript project references
    ├── tsconfig.app.json                 # Strict TS config (app, shared, features)
    ├── tsconfig.node.json                # TS config for vite.config.ts
    ├── vite.config.ts                    # Vite config + /api & /ws proxy to :3000
    ├── public/
    │   ├── logo.svg                      # Main SDA vector logo (192x192)
    │   └── favicon.svg                   # Browser favicon (64x64)
    └── src/
        ├── main.tsx                      # React 19 createRoot + @xterm/xterm CSS
        ├── index.css                     # Dark/Light tokens, Landing & Portal styles
        ├── app/
        │   ├── App.tsx                   # Client-side router: Landing (/) -> Login -> Portal
        │   └── PortalLayout.tsx          # Protected 2-column portal shell & Fullscreen sync
        ├── shared/
        │   ├── types/index.ts            # Shared domain types (Fleet, RBAC, tmux/shell, Audit)
        │   ├── config/constants.ts       # 5 terminal themes, AI CLI catalog, regexes
        │   ├── services/mockApi.ts       # Multi-PC, Dual-Mode & RBAC mock API (sessionStorage)
        │   └── store/useAppStore.ts      # Zustand global store
        └── features/
            ├── landing/
            │   └── LandingPage.tsx       # Public SDA Landing Page + interactive preview
            ├── auth/
            │   └── LoginPage.tsx         # SDA login + 4-role Quick Demo Login
            ├── dashboard/
            │   └── DashboardView.tsx     # Multi-PC monitoring + quick tmux / Plain Bash / AI launch
            ├── terminal/
            │   ├── engine/
            │   │   ├── mockPty.ts        # Dual-mode (tmux + Plain Bash) & AI CLI mock PTY
            │   │   └── terminalManager.ts# Non-React multi-node xterm.js pool
            │   └── components/
            │       ├── Sidebar.tsx       # RBAC nav, Node Switcher, Dual-mode form & session groups
            │       ├── Topbar.tsx        # Mode pill (tmux/bash), font, theme, search, fullscreen
            │       ├── TerminalWorkspace.tsx
            │       ├── SearchBar.tsx
            │       └── CloseSessionModal.tsx
            ├── nodes/
            │   └── NodesView.tsx         # Superadmin PC registration & status control
            ├── users/
            │   └── UsersView.tsx         # User creation, role control & PC assignment matrix
            └── audit/
                └── AuditView.tsx         # Filterable activity & RBAC denial log
```

---

## Requirements & Quick Start

### Current Phase (Frontend)
- **Node.js** `>= 20` & **npm** `>= 10`

```bash
cd frontend
npm install
npm run dev
```

Open `http://127.0.0.1:5173` in your browser.

### NPM Scripts (`frontend/`)

| Script | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server with HMR at `127.0.0.1:5173`. |
| `npm run typecheck` | Run strict TypeScript validation (`tsc -b --noEmit`). |
| `npm run build` | Validate types and build production bundle to `frontend/dist/`. |
| `npm run preview` | Preview the production build locally. |

---

## Dummy Mode Testing Guide

### 1. Pre-Seeded RBAC Demo Accounts (1-Click Quick Login Available)

| Username | Password | Role | Assigned PCs | What to Test |
| :--- | :--- | :--- | :--- | :--- |
| `superadmin` | `superadmin` | **Superadmin** | All 4 PCs | Register a new PC (`Manajemen PC`), create a new user & assign PCs (`Users & Akses PC`), view all Audit Logs, manage all terminals. |
| `admin` | `admin` | **Admin** | 3 PCs (`laptop`, `gpu`, `vps`) | Manage `Developer`/`Viewer` assignments, kill any session on assigned PCs, view scoped Audit Logs. |
| `budi` | `budi` | **Developer** | 2 PCs (`gpu`, `vps`) | Cannot see `ubuntu-laptop` or admin menus; can launch AI CLIs available on `gpu`/`vps`; trying to Kill `admin`'s session (`aider-tests`) is blocked (Detach only). |
| `viewer` | `viewer` | **Viewer** | 3 PCs | Read-only Dashboard monitoring; Terminal access is disabled. |

> **Tip:** Users you create in **Users & Akses PC** are saved in `sessionStorage` so you can immediately log out and sign in using the newly created account to verify their exact assigned PCs and permissions! Enter password `wrong` 5 times to test login rate-limiting (`429`).

### 2. Pre-Seeded Registered PCs & Auto-Detected AI CLIs

| PC Name | Hostname | Connection | Status | Auto-Detected AI CLIs |
| :--- | :--- | :--- | :--- | :--- |
| **Ubuntu Laptop Utama** | `ubuntu-laptop` | Agent | Online | `Claude Code`, `Gemini CLI`, `Codex CLI` |
| **Workstation AI GPU** | `workstation-gpu` | Agent | Online | `Claude Code`, `OpenCode`, `Aider`, `Ollama` |
| **VPS Staging SG** | `vps-staging-01` | SSH | Online | `Gemini CLI` |
| **Mini PC Home Lab** | `mini-pc-lab` | Agent | Offline | `Ollama` |

### 3. Interactive Mock Terminal Commands
Inside any terminal session (`Bash Shell` or AI CLI session), you can run:
- `help`, `tmux ls`, `status`, `ls`, `ll`, `pwd`, `whoami`, `hostname`, `uname -a`, `date`, `neofetch`, `echo <text>`, `clear` (`Ctrl+L`), `exit` (simulates disconnect for testing **Reconnect**).
- Inside an AI CLI session (`Claude Code`, `Gemini CLI`, `OpenCode`, `Aider`, etc.), typing any free-form prompt returns a simulated AI agent response scoped to that PC and directory.
- Shortcuts: `↑`/`↓` history, `Tab` autocomplete, `Ctrl+C`, `Ctrl+Shift+F` search, and `Esc` to exit Fullscreen or close the `<dialog>` modal.

---

## REST & WebSocket API Contract (Target Rust Hub)

| Endpoint | Method | Role | Description |
| :--- | :--- | :--- | :--- |
| `/api/login` | `POST` | Public (rate-limited) | Authenticate SDA user (`Argon2id`) and set `HttpOnly; SameSite=Strict` cookie. |
| `/api/logout` | `POST` | Authenticated | Invalidate session, clear cookie, close active WebSockets (`tmux` stays alive). |
| `/api/me` | `GET` | Authenticated | Return active user identity, role, and assigned node IDs. |
| `/api/nodes` | `GET` | Authenticated | List registered PCs permitted for the current user, with live metrics & detected AI CLIs. |
| `/api/nodes` | `POST` | `Superadmin` | Register a new PC (Agent Token or encrypted SSH/OS credentials). |
| `/api/nodes/:id` | `DELETE` | `Superadmin` | Remove a PC and revoke its agent token / stored credentials. |
| `/api/nodes/:id/sessions` | `GET` / `POST` | `Developer+` | List or launch `tmux` / AI CLI sessions on an assigned online PC. |
| `/api/nodes/:id/sessions/:name` | `DELETE` | Owner / `Admin+` | Permanently kill a `tmux` session (`tmux kill-session -t <name>`). |
| `/api/users` | `GET` / `POST` | `Admin+` | List or create SDA accounts with role & PC assignment (`Admin` scoped to `Developer`/`Viewer`). |
| `/api/users/:id` | `PATCH` | `Admin+` | Update user role, active status, or assigned PC list. |
| `/api/audit` | `GET` | `Admin+` | Retrieve scoped or global security & activity audit logs. |
| `/ws?node=<id>&session=<name>` | `WS` | `Developer+` (Cookie + `Origin`) | Bidirectional PTY stream (`input`, `resize`, `output`, `exit`). |

---

## Security & Modern Standards

### Target Production Security Design (Rust Hub + Agent)
- **Password & Secret Safety:** User passwords hashed with **`Argon2id`**; stored PC credentials encrypted at rest with **`AES-256-GCM`** / **`ChaCha20-Poly1305`** and cleared from memory via **`zeroize`**. Credentials are never returned to the browser.
- **Strict RBAC & Ownership Enforcement:** Every REST endpoint and WebSocket upgrade validates role, node assignment, and session ownership server-side.
- **Zero Shell Interpolation:** `tmux` and AI CLI launchers execute with argument arrays (`Command::new("tmux").args([...])`), never `sh -c`.
- **Hardened Web Transport:** Strict `Content-Security-Policy` locked to `'self'` (all assets embedded via `rust-embed`, zero external CDNs), WebSocket `Origin` validation, login rate-limiting, loopback bind (`127.0.0.1`) behind HTTPS reverse proxy / Cloudflare Tunnel.

### Non-Deprecated Frontend Practices
- Scoped `@xterm/*` v6 packages using `term.options.*`.
- React 19 with `createRoot`, `react-jsx`, and `SyntheticEvent` (no deprecated `FormEvent`).
- Canonical `lucide-react` icon names (`TriangleAlert`, etc.).
- Native `<dialog>` (`showModal()` + `::backdrop`), `ResizeObserver`, standard Fullscreen API, and `KeyboardEvent.key`.

---

## Roadmap

- [x] **Phase 0 — Monorepo Init & Full Dummy Frontend:** Fleet Dashboard, Multi-PC Monitoring, Auto-Detected AI CLI Launcher, 4-role RBAC, PC & User Assignment UI, Audit Logs, and Non-React `TerminalManager`.
- [ ] **Phase 1 — Rust Hub Core (`sda server`):** Axum + Tokio + SQLite (`sqlx`), Argon2id auth, RBAC middleware, encrypted node secret storage (`zeroize`), and Audit Log persistence.
- [ ] **Phase 2 — Rust Node Agent (`sda agent`):** Outbound TLS tunnel to Hub, system telemetry heartbeat (CPU/RAM/Disk/Load), automatic `PATH` scan for installed AI CLIs, and `pty-process` + `tmux` runner.
- [ ] **Phase 3 — Live Integration & Single-Binary Packaging:** Connect React frontend to live Hub API/WSS, embed `frontend/dist/` via `rust-embed`, and add `systemd` deployment templates.
- [ ] **Phase 4 — End-to-End Verification:** Multi-PC tests, RBAC enforcement checks, `tmux` persistence, Fullscreen/resize, CSP/Origin security audits, and RSS memory benchmarks.

---

## Contributing

1. Read the [Frontend Development & AI Collaboration Guide](docs/FRONTEND_GUIDE.md) and [Git Workflow & Branching Rules](docs/GIT_WORKFLOW.md) first.
2. Always branch from the latest `main` using `<namaOrang>/feature/<name>` or `<namaOrang>/fix/<name>`.
3. Run `cd frontend && npm run typecheck && npm run build` before opening a pull request.
4. Avoid deprecated APIs, secrets, `.env` commits, or external CDN dependencies.

## License

Licensed under the [MIT License](LICENSE) — © 2026 Software Development AI (SDA).
