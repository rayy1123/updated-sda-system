/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Bot,
  CheckCircle2,
  Cpu,
  Download,
  Layers,
  Lock,
  Moon,
  Server,
  Shield,
  Sparkles,
  SquareTerminal,
  Sun,
  Terminal,
  Users,
  Zap,
} from 'lucide-react';
import { TERMINAL_THEMES } from '../../shared/config/constants';
import { usePwaInstall } from '../../shared/pwa/registerPwa';
import { useAppStore } from '../../shared/store/useAppStore';

interface DemoScene {
  id: 'claude' | 'gemini' | 'bash';
  label: string;
  mode: 'tmux' | 'shell';
  node: string;
  prompt: string;
  command: string;
  outputLines: { text: string; tone?: 'dim' | 'green' | 'cyan' | 'purple' }[];
  cpu: string;
  ram: string;
}

const DEMO_SCENES: DemoScene[] = [
  {
    id: 'claude',
    label: 'claude-refactor',
    mode: 'tmux',
    node: 'ubuntu-laptop',
    prompt: 'claude@ubuntu-laptop >',
    command: 'audit RBAC middleware & run cargo test --workspace',
    outputLines: [
      { text: '● Scanning 18 Rust & React modules in ~/projects/sda-web...', tone: 'dim' },
      { text: '✓ RBAC guards verified (Superadmin / Admin / Developer / Viewer)', tone: 'green' },
      { text: '✓ 24/24 tests passed in 0.42s · RAM footprint: 6.4 MB', tone: 'cyan' },
    ],
    cpu: '18%',
    ram: '6.4 / 16 GB',
  },
  {
    id: 'gemini',
    label: 'gemini-review',
    mode: 'tmux',
    node: 'workstation-gpu',
    prompt: 'gemini@workstation-gpu >',
    command: 'optimize PTY backpressure buffer for 60fps xterm stream',
    outputLines: [
      { text: '● Analyzing TerminalManager pool & Tokio AsyncFd channel...', tone: 'dim' },
      { text: '✓ Zero React re-render confirmed across 120KB/s ANSI stream', tone: 'green' },
      { text: '✓ Auto-detected CLIs: Claude Code, OpenCode, Aider, Ollama', tone: 'purple' },
    ],
    cpu: '41%',
    ram: '28.2 / 64 GB',
  },
  {
    id: 'bash',
    label: 'quick-bash',
    mode: 'shell',
    node: 'vps-staging-01',
    prompt: 'deploy@vps-staging-01:~/srv$',
    command: 'tmux ls && systemctl is-active sda-agent',
    outputLines: [
      { text: 'staging-gemini: 1 windows [Gemini CLI] (attached)', tone: 'cyan' },
      { text: 'active  · Plain Bash persistent in user RAM (non-tmux)', tone: 'green' },
      { text: 'Uptime 47d 14h · Load 0.24 · Outbound TLS Connected', tone: 'dim' },
    ],
    cpu: '11%',
    ram: '2.3 / 8 GB',
  },
];

const FEATURE_CARDS = [
  {
    icon: Terminal,
    tone: 'blue',
    title: 'Dual-Mode: tmux & Plain Bash',
    desc: 'Gunakan tmux persisten di OS untuk AI Agent & proses panjang, atau Plain Bash biasa yang ringan di RAM tanpa mengotori daftar tmux.',
  },
  {
    icon: Bot,
    tone: 'purple',
    title: 'Auto-Detected AI Coding Agents',
    desc: 'Otomatis mendeteksi AI CLI terpasang di tiap PC (Claude Code, Gemini CLI, Codex, OpenCode, Aider, Ollama) sebagai launcher instan.',
  },
  {
    icon: Activity,
    tone: 'green',
    title: 'Multi-PC Fleet Monitoring',
    desc: 'Pantau seluruh PC & VPS Ubuntu terdaftar secara live: status Online/Offline, ring gauge CPU, RAM, Disk, tren grafik sparkline, & sesi aktif.',
  },
  {
    icon: Shield,
    tone: 'amber',
    title: 'RBAC & Delegasi Akses PC',
    desc: 'Superadmin mendaftarkan PC & kredensial aman; Admin & Developer cukup login akun SDA dan langsung memakai PC yang di-assign.',
  },
  {
    icon: Cpu,
    tone: 'cyan',
    title: 'Single-Binary Rust + SQLite',
    desc: 'Target footprint ~5–10 MB RAM dengan SQLite embedded & Rust FFI — tanpa beban PostgreSQL, Docker, atau Terraform.',
  },
  {
    icon: Lock,
    tone: 'rose',
    title: 'Mobile-Ready PWA & Security',
    desc: 'Installable PWA dengan Extra Keys Bar & visualViewport resize, Argon2id, enkripsi kredensial node, zeroize, serta CSP ketat tanpa CDN.',
  },
] as const;

const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: Server,
    title: 'Superadmin Daftarkan PC',
    desc: 'Tambahkan laptop/workstation/VPS via Agent Token atau kredensial SSH terenkripsi. AI CLI terpasang otomatis terdeteksi.',
  },
  {
    step: '02',
    icon: Users,
    title: 'Buat User & Assign PC',
    desc: 'Buat username & password SDA, tetapkan role (Admin, Developer, Viewer), lalu centang PC mana saja yang boleh diakses.',
  },
  {
    step: '03',
    icon: Zap,
    title: 'Buka tmux, Bash & AI CLI',
    desc: 'Tim tinggal login ke portal SDA dari desktop atau HP/PWA dan langsung bekerja di terminal tanpa pernah tahu password OS PC.',
  },
] as const;

export function LandingPage() {
  const user = useAppStore((s) => s.user);
  const themeId = useAppStore((s) => s.themeId);
  const navigate = useAppStore((s) => s.navigate);
  const setTheme = useAppStore((s) => s.setTheme);
  const { canInstall, promptInstall } = usePwaInstall();

  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [typedCount, setTypedCount] = useState(0);
  const [visibleLines, setVisibleLines] = useState(0);

  const isLightMode = TERMINAL_THEMES[themeId].uiMode === 'light';
  const scene = DEMO_SCENES[activeSceneIdx];

  // Typewriter animation for the interactive hero terminal
  useEffect(() => {
    setTypedCount(0);
    setVisibleLines(0);

    let charIdx = 0;
    let lineTimer: number | null = null;
    let autoAdvanceTimer: number | null = null;

    const typeTimer = window.setInterval(() => {
      charIdx += 2;
      if (charIdx >= scene.command.length) {
        setTypedCount(scene.command.length);
        window.clearInterval(typeTimer);

        let linesShown = 0;
        lineTimer = window.setInterval(() => {
          linesShown += 1;
          setVisibleLines(linesShown);
          if (linesShown >= scene.outputLines.length && lineTimer !== null) {
            window.clearInterval(lineTimer);
            autoAdvanceTimer = window.setTimeout(() => {
              setActiveSceneIdx((prev) => (prev + 1) % DEMO_SCENES.length);
            }, 3400);
          }
        }, 380);
      } else {
        setTypedCount(charIdx);
      }
    }, 34);

    return () => {
      window.clearInterval(typeTimer);
      if (lineTimer !== null) window.clearInterval(lineTimer);
      if (autoAdvanceTimer !== null) window.clearTimeout(autoAdvanceTimer);
    };
  }, [scene]);

  const primaryAction = () => navigate(user ? 'portal' : 'login');

  function handleToggleTheme() {
    setTheme(isLightMode ? 'github-dark' : 'github-light');
  }

  return (
    <div className="lp-root">
      {/* Ambient Animated Background */}
      <div className="lp-bg-decor" aria-hidden="true">
        <div className="lp-dot-grid" />
        <div className="lp-orb lp-orb-1" />
        <div className="lp-orb lp-orb-2" />
      </div>

      {/* Sticky Glass Navbar */}
      <header className="lp-nav">
        <div className="lp-container lp-nav-inner">
          <button
            type="button"
            className="lp-brand"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <img src="/logo.svg" alt="Logo SDA" className="lp-logo" />
            <div className="lp-brand-text">
              <span className="lp-brand-name">SDA</span>
              <span className="lp-brand-sub">Software Development AI</span>
            </div>
          </button>

          <nav className="lp-nav-links" aria-label="Navigasi landing page">
            <a href="#workflow">Cara Kerja</a>
            <a href="#features">Fitur</a>
            <a href="#architecture">Arsitektur</a>
            <a href="#rbac">RBAC</a>
          </nav>

          <div className="lp-nav-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={handleToggleTheme}
              title={isLightMode ? 'Ganti ke Dark Mode' : 'Ganti ke Light Mode'}
              aria-label={isLightMode ? 'Ganti ke Dark Mode' : 'Ganti ke Light Mode'}
            >
              {isLightMode ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            {canInstall && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => void promptInstall()}
              >
                <Download size={14} />
                <span className="lp-hide-xs">Install App</span>
              </button>
            )}

            <button
              type="button"
              className="btn btn-primary btn-sm lp-cta-glow"
              onClick={primaryAction}
            >
              <span>{user ? 'Buka Portal' : 'Masuk ke Portal'}</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </header>

      <main className="lp-main">
        {/* Centered Editorial Hero */}
        <section className="lp-hero">
          <div className="lp-container lp-hero-stack">
            <div className="lp-hero-copy lp-anim-up" style={{ animationDelay: '0ms' }}>
              <span className="lp-eyebrow">
                <span className="pulse-dot" aria-hidden="true" />
                <Sparkles size={13} aria-hidden="true" />
                <span>Multi-PC Web Terminal · AI Agent Hub · Single-Binary Rust</span>
              </span>

              <h1 className="lp-title">
                Satu Portal Ringan untuk{' '}
                <span className="lp-gradient-text">tmux, Plain Bash &amp; AI Coding Agents</span>{' '}
                di Seluruh PC Anda.
              </h1>

              <p className="lp-subtitle">
                <strong>SDA (Software Development AI)</strong> menyatukan monitoring multi-PC
                Ubuntu, sesi terminal <code>tmux</code> + <code>Plain Bash</code>, auto-detect AI
                CLI, serta kontrol akses berjenjang (RBAC) dalam antarmuka cepat berbasis React 19
                &amp; Rust.
              </p>

              <div className="lp-cta-group">
                <button
                  type="button"
                  className="btn btn-primary btn-lg lp-cta-glow"
                  onClick={primaryAction}
                >
                  <span>{user ? 'Buka Portal SDA' : 'Coba Portal Demo'}</span>
                  <ArrowRight size={16} />
                </button>
                <a href="#features" className="btn btn-secondary btn-lg">
                  Jelajahi Fitur
                </a>
              </div>

              <div className="lp-trust-row">
                <span>
                  <CheckCircle2 size={14} aria-hidden="true" /> 2 Mode: tmux &amp; Plain Bash
                </span>
                <span>
                  <CheckCircle2 size={14} aria-hidden="true" /> 6+ Auto-Detected AI CLI
                </span>
                <span>
                  <CheckCircle2 size={14} aria-hidden="true" /> 4 Role RBAC + Audit Log
                </span>
                <span>
                  <CheckCircle2 size={14} aria-hidden="true" /> Installable Mobile PWA
                </span>
              </div>
            </div>

            {/* Interactive Live-Typing Portal Preview */}
            <div
              className="lp-stage-wrap lp-anim-up"
              style={{ animationDelay: '140ms' }}
              aria-label="Preview interaktif portal SDA"
            >
              <div className="lp-stage-glow" aria-hidden="true" />
              <div className="lp-stage-window">
                <div className="lp-stage-chrome">
                  <div className="lp-window-dots" aria-hidden="true">
                    <span className="dot-red" />
                    <span className="dot-yellow" />
                    <span className="dot-green" />
                  </div>

                  <div className="lp-stage-tabs" role="tablist" aria-label="Demo sesi terminal">
                    {DEMO_SCENES.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === activeSceneIdx}
                        className={`lp-stage-tab ${idx === activeSceneIdx ? 'is-active' : ''}`}
                        onClick={() => setActiveSceneIdx(idx)}
                      >
                        {item.mode === 'shell' ? (
                          <SquareTerminal size={12} aria-hidden="true" />
                        ) : (
                          <Bot size={12} aria-hidden="true" />
                        )}
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="lp-stage-telemetry">
                    <span className="pulse-dot" aria-hidden="true" />
                    <span>CPU {scene.cpu}</span>
                    <span className="lp-hide-xs">· RAM {scene.ram}</span>
                  </div>
                </div>

                <div className="lp-stage-body">
                  <aside className="lp-stage-sidebar">
                    <div className="lp-stage-side-label">FLEET ONLINE (3/4)</div>
                    {DEMO_SCENES.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`lp-stage-node ${idx === activeSceneIdx ? 'is-active' : ''}`}
                        onClick={() => setActiveSceneIdx(idx)}
                      >
                        <span className="status-dot status-connected" aria-hidden="true" />
                        <div className="lp-stage-node-info">
                          <strong>{item.node}</strong>
                          <span>
                            {item.mode}: {item.label}
                          </span>
                        </div>
                      </button>
                    ))}
                  </aside>

                  <div className="lp-stage-terminal">
                    <div className="lp-term-header-line">
                      <span>
                        SDA Portal · Node: <strong>{scene.node}</strong>
                      </span>
                      <span className={`lp-term-mode mode-${scene.mode}`}>
                        {scene.mode === 'tmux' ? 'TMUX OS-PERSISTENT' : 'PLAIN BASH'}
                      </span>
                    </div>

                    <div className="lp-term-line">
                      <span className="lp-term-prompt">{scene.prompt}</span>{' '}
                      <span className="lp-term-cmd">
                        {scene.command.slice(0, typedCount)}
                      </span>
                      {typedCount < scene.command.length && (
                        <span className="lp-term-cursor" aria-hidden="true" />
                      )}
                    </div>

                    {scene.outputLines.slice(0, visibleLines).map((line, i) => (
                      <div
                        key={`${scene.id}-${i}`}
                        className={`lp-term-line lp-term-fade tone-${line.tone ?? 'dim'}`}
                      >
                        {line.text}
                      </div>
                    ))}

                    {visibleLines >= scene.outputLines.length && (
                      <div className="lp-term-line lp-term-fade">
                        <span className="lp-term-prompt">{scene.prompt}</span>{' '}
                        <span className="lp-term-cursor" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Step Workflow Section */}
        <section id="workflow" className="lp-section">
          <div className="lp-container">
            <div className="lp-section-head centered">
              <span className="lp-kicker">ALUR KERJA</span>
              <h2>Tiga Langkah Menuju Control Center Multi-PC</h2>
              <p>
                Atasan yang mengelola pendaftaran PC &amp; kredensial; tim di bawahnya langsung
                produktif tanpa repot konfigurasi SSH.
              </p>
            </div>

            <div className="lp-steps-grid">
              {WORKFLOW_STEPS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.step}
                    className="lp-step-card lp-anim-up"
                    style={{ animationDelay: `${idx * 90}ms` }}
                  >
                    <div className="lp-step-top">
                      <span className="lp-step-num">{item.step}</span>
                      <span className="lp-step-icon" aria-hidden="true">
                        <Icon size={18} />
                      </span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section id="features" className="lp-section lp-section-alt">
          <div className="lp-container">
            <div className="lp-section-head centered">
              <span className="lp-kicker">FITUR UNGGULAN</span>
              <h2>Ringan Seperti Native, Lengkap Seperti Platform</h2>
              <p>
                Dibangun khusus untuk developer yang menjalankan banyak sesi terminal &amp; AI
                coding agent di laptop, workstation GPU, maupun VPS.
              </p>
            </div>

            <div className="lp-bento-grid">
              {FEATURE_CARDS.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <article
                    key={card.title}
                    className={`lp-bento-card tone-${card.tone} lp-anim-up`}
                    style={{ animationDelay: `${idx * 70}ms` }}
                  >
                    <div className={`lp-bento-icon tone-${card.tone}`} aria-hidden="true">
                      <Icon size={20} />
                    </div>
                    <h3>{card.title}</h3>
                    <p>{card.desc}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Architecture & RBAC Split */}
        <section id="architecture" className="lp-section">
          <div className="lp-container lp-arch-grid">
            <div className="lp-arch-card">
              <span className="lp-kicker">
                <Layers size={12} aria-hidden="true" /> ARSITEKTUR MODERN
              </span>
              <h2>Feature-Based React + Single-Binary Rust</h2>
              <p className="lp-arch-desc">
                Frontend <strong>React 19 + TypeScript + Vite</strong> menampung pool{' '}
                <code>@xterm/xterm</code> v6 di luar state React (<strong>0 re-render</strong> saat output
                terminal deras). Hasil build statisnya akan di-embed langsung ke dalam 1 binary{' '}
                <strong>Rust</strong> (<code>sda server</code> + <code>sda agent</code> + SQLite
                embedded).
              </p>

              <div className="lp-flow-diagram" aria-label="Diagram arsitektur SDA">
                <div className="lp-flow-node">
                  <Terminal size={15} aria-hidden="true" />
                  <div>
                    <strong>Browser / PWA</strong>
                    <span>React 19 · xterm.js v6</span>
                  </div>
                </div>
                <div className="lp-flow-pipe" aria-hidden="true">
                  <span className="lp-flow-pulse" />
                </div>
                <div className="lp-flow-node highlight">
                  <Cpu size={15} aria-hidden="true" />
                  <div>
                    <strong>SDA Rust Hub</strong>
                    <span>Axum · SQLite · RBAC</span>
                  </div>
                </div>
                <div className="lp-flow-pipe" aria-hidden="true">
                  <span className="lp-flow-pulse delay" />
                </div>
                <div className="lp-flow-node">
                  <Server size={15} aria-hidden="true" />
                  <div>
                    <strong>Ubuntu PC Fleet</strong>
                    <span>tmux · Bash · AI CLIs</span>
                  </div>
                </div>
              </div>
            </div>

            <div id="rbac" className="lp-rbac-card">
              <span className="lp-kicker">
                <Shield size={12} aria-hidden="true" /> HAK AKSES BERJENJANG
              </span>
              <h3>Matriks Role &amp; Delegasi PC</h3>
              <div className="lp-rbac-list">
                <div className="lp-rbac-row">
                  <span className="role-badge role-superadmin">Superadmin</span>
                  <p>
                    Daftarkan PC &amp; kredensial terenkripsi, kelola seluruh user/role, kontrol
                    penuh semua sesi, dan lihat Audit Log global.
                  </p>
                </div>
                <div className="lp-rbac-row">
                  <span className="role-badge role-admin">Admin</span>
                  <p>
                    Kelola PC yang ditugaskan, kontrol semua sesi <code>tmux</code>/AI Agent di PC
                    tersebut, dan atur akses Developer/Viewer.
                  </p>
                </div>
                <div className="lp-rbac-row">
                  <span className="role-badge role-developer">Developer</span>
                  <p>
                    Tinggal login &amp; pakai PC yang di-assign (tmux, Plain Bash, AI CLI) tanpa
                    tahu password OS. Hanya bisa Kill sesi miliknya sendiri.
                  </p>
                </div>
                <div className="lp-rbac-row">
                  <span className="role-badge role-viewer">Viewer</span>
                  <p>
                    Memantau metrik PC (CPU/RAM/Disk) dan status sesi aktif di Dashboard secara
                    read-only tanpa akses mengetik di terminal.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA Card */}
        <section className="lp-cta-banner-section">
          <div className="lp-container">
            <div className="lp-cta-banner">
              <div>
                <h2>Siap Mencoba SDA Control Center?</h2>
                <p>
                  Masuk ke Portal Demo dengan 1-klik Quick Login untuk langsung menguji role
                  Superadmin, Admin, Developer, dan Viewer.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-lg lp-cta-glow"
                onClick={primaryAction}
              >
                <span>{user ? 'Masuk ke Portal' : 'Mulai Demo Sekarang'}</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-container lp-footer-inner">
          <div className="lp-footer-brand">
            <img src="/favicon.svg" alt="" width={18} height={18} aria-hidden="true" />
            <span>© 2026 SDA — Software Development AI · Created by Muhamad Syafii</span>
          </div>
          <button type="button" className="link-btn" onClick={primaryAction}>
            {user ? 'Buka Portal →' : 'Masuk ke Portal Demo →'}
          </button>
        </div>
      </footer>
    </div>
  );
}
