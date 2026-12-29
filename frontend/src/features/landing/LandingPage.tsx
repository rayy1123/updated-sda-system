/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Bot,
  Check,
  Download,
  GitBranch,
  Layers,
  ListChecks,
  Lock,
  MessageSquare,
  Moon,
  Plus,
  Rocket,
  Server,
  Shield,
  SquareTerminal,
  Sun,
  Terminal,
  Users,
} from 'lucide-react';
import {
  AI_CLI_CATALOG_LIST,
  ROLE_LOGO_PATHS,
  TERMINAL_THEMES,
} from '../../shared/config/constants';
import { LanguageSwitcher } from '../../shared/components/LanguageSwitcher';
import { useI18n } from '../../shared/i18n/languages';
import { usePwaInstall } from '../../shared/pwa/registerPwa';
import { useAppStore } from '../../shared/store/useAppStore';

interface SprintItem {
  id: string;
  code: string;
  title: string;
  env: string;
  done: boolean;
}

const INITIAL_SPRINT_ITEMS: SprintItem[] = [
  {
    id: 'sp-1',
    code: 'SDA-101',
    title: 'Setup PC-1 & tmux-1 Frontend Workspace',
    env: 'PC-1 · tmux-1',
    done: true,
  },
  {
    id: 'sp-2',
    code: 'SDA-102',
    title: 'WebSocket PTY & Role RBAC Guard',
    env: 'PC-2 · tmux-1',
    done: false,
  },
  {
    id: 'sp-3',
    code: 'SDA-103',
    title: 'Verifikasi E2E Staging & Rate Limit',
    env: 'PC-3 · tmux-qa-1',
    done: true,
  },
  {
    id: 'sp-4',
    code: 'PIPE-042',
    title: 'CI → Staging → Production Deploy Gate',
    env: 'CI/CD · QA Sign-off',
    done: false,
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: Server,
    role: 'Superadmin',
    title: 'Setup PC-1..N & Slot tmux-1..N',
    desc: 'Daftarkan server PC ke Server Pool dan siapkan slot tmux lengkap dengan auto-scan AI CLI.',
    progress: 25,
  },
  {
    step: '02',
    icon: ListChecks,
    role: 'Project Manager',
    title: 'Assign Task ke PC yang Tersedia',
    desc: 'PM membuat task untuk Frontend, Backend, atau QA lalu mengikatnya ke server PC & slot tmux.',
    progress: 52,
  },
  {
    step: '03',
    icon: GitBranch,
    role: 'CI/CD Pipeline',
    title: 'CI → Staging → Production Deploy',
    desc: 'Continuous Integration di server build, deploy ke Staging PC-3, dan approval Deploy Production.',
    progress: 79,
  },
  {
    step: '04',
    icon: MessageSquare,
    role: 'Company Chat',
    title: 'Notifikasi Progress Otomatis ke Grup',
    desc: 'Setiap progres task, hasil QA staging, hingga status deploy langsung masuk ke grup Company Chat.',
    progress: 100,
  },
] as const;

const CHAT_PREVIEW_MAP = {
  general: {
    group: '#company-general',
    actor: 'sari_pm',
    role: 'Project Manager',
    time: '14:55',
    msg: 'Task SDA-101 selesai di PC-1:tmux-1 dan sudah diteruskan ke antrean QA Staging.',
  },
  qa: {
    group: '#qa-staging',
    actor: 'dani_qa',
    role: 'QA Engineer',
    time: '14:58',
    msg: 'Smoke test Playwright pada PC-3:tmux-qa-1 lolos 18/18. PIPE-042 siap Approve Deploy.',
  },
  cicd: {
    group: '#ci-cd-releases',
    actor: 'superadmin',
    role: 'Superadmin',
    time: '15:02',
    msg: 'RELEASE: PIPE-042 (feat/task-board-ui) resmi DEPLOYED ke prod-web-01.',
  },
} as const;

const ARCH_LAYERS = [
  {
    id: 'portal',
    title: 'Team Portal (Browser / PWA)',
    sub: 'PM · FE · BE · QA',
    detail:
      'Antarmuka React 19 + TypeScript dengan pool terminal @xterm/xterm v6 di luar state React — 0 re-render saat streaming output terminal deras.',
    metrics: [
      { k: 'PTY Re-renders', v: '0 / sec' },
      { k: 'Offline Ready', v: 'PWA + SW' },
    ],
  },
  {
    id: 'hub',
    title: 'SDA Rust Hub',
    sub: 'Tasks · CI/CD · Chat',
    detail:
      'Single-binary server Rust (Axum + SQLite embedded) yang mengatur Argon2id auth, RBAC tim, enkripsi kredensial AES-256-GCM, CI/CD, dan feed Company Chat.',
    metrics: [
      { k: 'Hub RAM Target', v: '~6.4 MB' },
      { k: 'Auth & Crypto', v: 'Argon2id' },
    ],
  },
  {
    id: 'pool',
    title: 'PC Pool (PC-1..N)',
    sub: 'tmux-1..N · AI CLIs',
    detail:
      'Node daemon ringan di tiap Ubuntu PC/VPS: outbound TLS ke Hub, telemetri CPU/RAM live, auto-scan PATH AI CLI, serta runner tmux + Plain Bash.',
    metrics: [
      { k: 'Persistence', v: 'tmux OS' },
      { k: 'CLI Auto-Scan', v: '6+ Agents' },
    ],
  },
] as const;

const RBAC_EXPLORER = [
  {
    id: 'superadmin',
    badge: 'SA',
    label: 'Superadmin',
    roleClass: 'role-superadmin',
    summary: 'Kontrol penuh infrastruktur PC Pool, provisioning slot tmux, manajemen role tim, CI/CD, Company Chat, dan Audit Log global.',
    perms: [
      { label: 'Setup PC-1..N & Slot tmux-1..N', allowed: true },
      { label: 'Buat & Assign Task Tim', allowed: true },
      { label: 'Akses Semua Terminal (tmux & Bash)', allowed: true },
      { label: 'Approve Deploy Production & Grup Chat', allowed: true },
    ],
  },
  {
    id: 'project_manager',
    badge: 'PM',
    label: 'Project Manager',
    roleClass: 'role-project_manager',
    summary: 'Mengelola ritme sprint tim: membagi task terikat server PC tersedia, memantau progres Board, CI/CD, dan koordinasi grup Company Chat.',
    perms: [
      { label: 'Buat & Assign Task ke Server PC', allowed: true },
      { label: 'Kelola Akun FE / BE / QA', allowed: true },
      { label: 'Approve Deploy & Buat Grup Chat', allowed: true },
      { label: 'Hapus / Register Node Baru', allowed: false },
    ],
  },
  {
    id: 'frontend',
    badge: 'FE',
    label: 'Frontend / Backend',
    roleClass: 'role-frontend',
    summary: 'Langsung bekerja di PC & slot tmux yang dialokasikan tanpa tahu password SSH OS, menjalankan AI CLI, serta memicu build CI/CD.',
    perms: [
      { label: 'Buka PC & tmux Task Terkait', allowed: true },
      { label: 'Jalankan AI Coding Agent & Plain Bash', allowed: true },
      { label: 'Trigger CI Build & Kirim ke QA', allowed: true },
      { label: 'Kill Sesi Milik Rekan Lain', allowed: false },
    ],
  },
  {
    id: 'qa',
    badge: 'QA',
    label: 'QA Engineer',
    roleClass: 'role-qa',
    summary: 'Memverifikasi task In Review pada server Staging PC-3 (tmux / Plain Bash), menulis catatan QA, dan menyetujui Production Deploy.',
    perms: [
      { label: 'Akses Server Staging & Logs', allowed: true },
      { label: 'Approve Task ke Done / Revisi', allowed: true },
      { label: 'Approve Production Deploy (CI/CD)', allowed: true },
      { label: 'Ubah Konfigurasi Infrastruktur PC', allowed: false },
    ],
  },
] as const;

const ARCH_SCENARIOS = [
  {
    id: 'task' as const,
    label: 'Assign Task',
    focusLayer: 'hub' as const,
    bridgeTop: 'POST /api/tasks · JWT + Role Guard',
    bridgeBottom: 'Provision slot PC-1:tmux-1 · WebSocket',
    trace: 'sari_pm (PM) → Rust Hub RBAC ✓ → bind SDA-101 ke PC-1:tmux-1',
  },
  {
    id: 'pty' as const,
    label: 'Stream PTY',
    focusLayer: 'portal' as const,
    bridgeTop: 'WSS Binary Frames · 60 FPS xterm.js',
    bridgeBottom: 'Outbound mTLS Tunnel → tmux OS Pipe',
    trace: '@xterm/xterm v6 (0 re-render) ⇄ Axum Relay ⇄ Claude Code @ PC-1',
  },
  {
    id: 'cicd' as const,
    label: 'Deploy CI/CD',
    focusLayer: 'pool' as const,
    bridgeTop: 'Approve Prod Deploy · dani_qa (QA)',
    bridgeBottom: 'CI PC-1 → Staging PC-3 → Prod Rollout',
    trace: 'PIPE-042 Lolos QA Staging → Prod Rollout ✓ → Broadcast Chat',
  },
] as const;

function getTickColor(index: number, total: number, activeCount: number): string | undefined {
  if (index >= activeCount) return undefined;
  const ratio = index / (total - 1);
  if (ratio < 0.28) return '#e55c5c';
  if (ratio < 0.58) return '#e5a44c';
  return '#34c77b';
}

export function LandingPage() {
  const { t } = useI18n();
  const user = useAppStore((s) => s.user);
  const themeId = useAppStore((s) => s.themeId);
  const navigate = useAppStore((s) => s.navigate);
  const setTheme = useAppStore((s) => s.setTheme);
  const { canInstall, promptInstall } = usePwaInstall();

  const [sprintItems, setSprintItems] = useState<SprintItem[]>(INITIAL_SPRINT_ITEMS);
  const [cicdTileItems, setCicdTileItems] = useState<SprintItem[]>([
    { id: 'ci-1', code: 'CI-01', title: 'Rust Cargo Check & Vite Build @ PC-1', env: 'Passed · 24s', done: true },
    { id: 'ci-2', code: 'STG-02', title: 'E2E RBAC & Staging Verify @ PC-3', env: 'Passed · 18s', done: true },
    { id: 'ci-3', code: 'PRD-03', title: 'Production Rollout Approval Gate', env: 'QA Sign-off', done: false },
    { id: 'ci-4', code: 'BOT-04', title: 'Broadcast Release Note → #ci-cd-releases', env: 'Auto Hook', done: false },
  ]);
  const [chatTileItems, setChatTileItems] = useState<SprintItem[]>([
    { id: 'ch-1', code: '#qa', title: 'dani_qa: Smoke test PIPE-042 lolos di PC-3', env: '2m lalu', done: false },
    { id: 'ch-2', code: '#dev', title: 'rina_fe: Task Board & tmux-1 siap di-review', env: '8m lalu', done: false },
    { id: 'ch-3', code: '#cicd', title: 'Bot: CI Build a4f9c21 sukses di PC-1', env: '14m lalu', done: true },
    { id: 'ch-4', code: '#gen', title: 'sari_pm: Alokasi PC-1..PC-3 sprint aktif', env: '1j lalu', done: true },
  ]);
  const [activeTile, setActiveTile] = useState<'cicd' | 'tmux' | 'chat'>('tmux');
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [demoDeployDone, setDemoDeployDone] = useState(false);
  const [termPreviewMode, setTermPreviewMode] = useState<'tmux' | 'shell'>('tmux');
  const [selectedCliId, setSelectedCliId] = useState(AI_CLI_CATALOG_LIST[0].id);
  const [cicdStageIdx, setCicdStageIdx] = useState<0 | 1 | 2>(1);
  const [chatChannel, setChatChannel] = useState<'general' | 'qa' | 'cicd'>('qa');
  const [activeArchId, setActiveArchId] = useState<'portal' | 'hub' | 'pool'>('hub');
  const [archScenarioId, setArchScenarioId] = useState<'task' | 'pty' | 'cicd'>('task');
  const [activeRbacId, setActiveRbacId] = useState<
    'superadmin' | 'project_manager' | 'frontend' | 'qa'
  >('project_manager');

  const isLightMode = TERMINAL_THEMES[themeId].uiMode === 'light';
  const primaryAction = () => navigate(user ? 'portal' : 'login');

  function toggleSprintItem(id: string) {
    if (activeTile === 'cicd') {
      setCicdTileItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
      );
      return;
    }
    if (activeTile === 'chat') {
      setChatTileItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
      );
      return;
    }
    setSprintItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  }

  function handleToggleTheme() {
    setTheme(isLightMode ? 'github-dark' : 'github-light');
  }

  const activeHeroItems =
    activeTile === 'cicd'
      ? cicdTileItems
      : activeTile === 'chat'
        ? chatTileItems
        : sprintItems;
  const doneCount = activeHeroItems.filter((i) => i.done).length;
  const unreadAlertsCount = chatTileItems.filter((i) => !i.done).length + 3;
  const scorePercent = 65 + Math.round((doneCount / activeHeroItems.length) * 25);
  const tickTotal = 40;
  const activeTicks = Math.round((scorePercent / 100) * tickTotal);

  const activeStep = WORKFLOW_STEPS[activeStepIdx];
  const selectedCli =
    AI_CLI_CATALOG_LIST.find((c) => c.id === selectedCliId) ?? AI_CLI_CATALOG_LIST[0];
  const activeArch =
    ARCH_LAYERS.find((l) => l.id === activeArchId) ?? ARCH_LAYERS[1];
  const activeScenario =
    ARCH_SCENARIOS.find((s) => s.id === archScenarioId) ?? ARCH_SCENARIOS[0];
  const activeRbac =
    RBAC_EXPLORER.find((r) => r.id === activeRbacId) ?? RBAC_EXPLORER[1];
  const cicdStagePct = cicdStageIdx === 0 ? 35 : cicdStageIdx === 1 ? 68 : 100;
  const cicdActiveTicks = Math.round((cicdStagePct / 100) * 28);

  return (
    <div className="lp-root">
      <div className="lp-bg-decor" aria-hidden="true">
        <div className="lp-dot-grid" />
      </div>

      {/* Navbar */}
      <header className="lp-nav">
        <div className="lp-container lp-nav-inner">
          <button
            type="button"
            className="lp-brand"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <img src="/sda-brand-logo.jpg" alt="Logo SDA" className="lp-logo" />
            <div className="lp-brand-text">
              <span className="lp-brand-name">SDA</span>
              <span className="lp-brand-sub">Team Dev Workspace</span>
            </div>
          </button>

          <nav className="lp-nav-links" aria-label="Navigasi landing page">
            <a href="#workflow">{t('lp.navWorkflow')}</a>
            <a href="#features">{t('lp.navCapabilities')}</a>
            <a href="#architecture">{t('lp.navArchitecture')}</a>
            <a href="#rbac">{t('lp.navRbac')}</a>
          </nav>

          <div className="lp-nav-actions">
            <LanguageSwitcher align="right" />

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
                <span className="lp-hide-xs">{t('nav.installApp')}</span>
              </button>
            )}

            <button type="button" className="btn btn-primary btn-sm" onClick={primaryAction}>
              <span>{user ? t('lp.openPortal') : t('lp.enterPortal')}</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </header>

      <main className="lp-main">
        {/* Hero + Nixtio-Style 3-Panel Studio Bento Showcase */}
        <section className="lp-hero">
          <div className="lp-container lp-hero-stack">
            <div className="lp-hero-split lp-anim-up" style={{ animationDelay: '0ms' }}>
              <div className="lp-hero-copy lp-hero-copy-left">
                <span className="lp-eyebrow">
                  <span className="pulse-dot" aria-hidden="true" />
                  <span>{t('lp.heroEyebrow')}</span>
                </span>

                <h1 className="lp-title">
                  {t('lp.heroTitleLead')}{' '}
                  <span className="lp-accent-underline">tmux</span>, {t('lp.heroTitleTail')}
                </h1>

                <p className="lp-subtitle">
                  {t('lp.heroSubtitle')}
                </p>

                <div className="lp-cta-group lp-cta-left">
                  <button
                    type="button"
                    className="btn btn-primary btn-lg"
                    onClick={primaryAction}
                  >
                    <span>{user ? t('lp.openPortal') : t('lp.ctaDemo')}</span>
                    <ArrowRight size={16} />
                  </button>
                  <a href="#workflow" className="btn btn-secondary btn-lg">
                    {t('lp.ctaWorkflow')}
                  </a>
                </div>
              </div>

              <div className="lp-hero-emblem-frame">
                <img
                  src="/sda-hero-emblem.jpg"
                  alt="Emblem arsitektur server multi-PC SDA"
                  className="lp-hero-emblem-img"
                />
                <div className="lp-hero-emblem-caption">
                  <span className="task-code">SDA CORE</span>
                  <span>Multi-PC · tmux · AI CLI · CI/CD</span>
                </div>
              </div>
            </div>

            {/* 3-Panel Bento Showcase */}
            <div className="nx-bento-grid lp-anim-up" style={{ animationDelay: '90ms' }}>
              {/* Left Tall Indigo Workspace Card */}
              <article className="nx-tall-card" aria-label="Preview Sprint & Workspace Card">
                <div className="nx-tall-top">
                  <button
                    type="button"
                    className="nx-icon-circle"
                    onClick={primaryAction}
                    aria-label="Masuk ke Portal"
                    title="Masuk ke Portal SDA"
                  >
                    <ArrowLeft size={16} />
                  </button>

                  <button
                    type="button"
                    className="nx-icon-circle"
                    onClick={() => setActiveTile('chat')}
                    aria-label="Notifikasi Company Chat"
                    title="Klik untuk melihat feed notifikasi Company Chat"
                  >
                    <Bell size={16} />
                    <span className="nx-badge-dot">{unreadAlertsCount}</span>
                  </button>
                </div>

                {/* 3 Featured Hub Tiles */}
                <div className="nx-app-tiles">
                  <button
                    type="button"
                    className={`nx-app-tile ${activeTile === 'cicd' ? 'is-featured' : ''}`}
                    onClick={() => setActiveTile('cicd')}
                    title="CI/CD Pipeline"
                    aria-label="CI/CD Pipeline"
                  >
                    <img
                      src="/emblems/cicd-3d.svg"
                      alt="CI/CD Pipeline"
                      className="nx-app-tile-img"
                    />
                  </button>
                  <button
                    type="button"
                    className={`nx-app-tile ${activeTile === 'tmux' ? 'is-featured' : ''}`}
                    onClick={() => setActiveTile('tmux')}
                    title="PC-1 · tmux Workspace"
                    aria-label="tmux Workspace"
                  >
                    <img
                      src="/sda-brand-logo.jpg"
                      alt="SDA Terminal Core"
                      className="nx-app-tile-img"
                    />
                  </button>
                  <button
                    type="button"
                    className={`nx-app-tile ${activeTile === 'chat' ? 'is-featured' : ''}`}
                    onClick={() => setActiveTile('chat')}
                    title="Company Chat"
                    aria-label="Company Chat"
                  >
                    <img
                      src="/emblems/chat-3d.svg"
                      alt="Company Chat"
                      className="nx-app-tile-img"
                    />
                  </button>
                </div>

                <div>
                  <h2 className="nx-team-title">
                    {activeTile === 'cicd'
                      ? 'Release Pipeline Team'
                      : activeTile === 'chat'
                        ? 'Company Progress Feed'
                        : 'Engineering Team'}
                  </h2>
                  <p className="nx-team-sub">
                    {activeTile === 'cicd'
                      ? 'Continuous Integration → Staging → Production Deploy'
                      : activeTile === 'chat'
                        ? '4 Grup Aktif · Notifikasi Task & CI/CD Otomatis'
                        : 'Current Sprint Tasks · Klik untuk simulasi progres'}
                  </p>
                </div>

                <div className="nx-checklist">
                  {activeHeroItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="nx-check-row"
                      onClick={() => toggleSprintItem(item.id)}
                    >
                      <span className="nx-check-left">
                        <span className="task-code" style={{ color: '#a5b4fc' }}>
                          {item.code}
                        </span>
                        <span>{item.title}</span>
                      </span>
                      <span className={`nx-check-box ${item.done ? 'is-done' : ''}`}>
                        {item.done && <Check size={11} />}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="nx-folder-stack">
                  <div className="nx-folder-back">
                    <span>
                      {activeTile === 'cicd'
                        ? 'CI Passed · Staging PC-3 Ready'
                        : activeTile === 'chat'
                          ? 'Progress Feed Tersinkron'
                          : 'Staging PC-3 · PIPE-042 Ready'}
                    </span>
                    <span>{activeTile === 'chat' ? '4 Grup' : 'QA Gate'}</span>
                  </div>
                  <button
                    type="button"
                    className="nx-folder-front"
                    onClick={primaryAction}
                  >
                    <div>
                      <strong>
                        {activeTile === 'cicd'
                          ? 'Approval Deploy Production'
                          : activeTile === 'chat'
                            ? 'Buka Company Chat Tim'
                            : 'Completed & Active tmux'}
                      </strong>
                      <div>
                        <span>
                          {doneCount}/{activeHeroItems.length}{' '}
                          {activeTile === 'chat' ? 'Terbaca' : 'Stages/Tasks'} · PC-1:tmux-1 Online
                        </span>
                      </div>
                    </div>
                    <Plus size={18} />
                  </button>
                </div>

                <div className="nx-dock-row">
                  <div className="nx-dock-pills">
                    <button
                      type="button"
                      className="nx-icon-circle"
                      onClick={primaryAction}
                      aria-label="Task Board"
                    >
                      <ListChecks size={15} />
                    </button>
                    <button
                      type="button"
                      className="nx-icon-circle"
                      onClick={primaryAction}
                      aria-label="Server Pool"
                    >
                      <Server size={15} />
                    </button>
                    <button
                      type="button"
                      className="nx-icon-circle"
                      onClick={primaryAction}
                      aria-label="Tim"
                    >
                      <Users size={15} />
                    </button>
                    <button
                      type="button"
                      className="nx-icon-circle"
                      onClick={primaryAction}
                      aria-label="Company Chat"
                    >
                      <MessageSquare size={15} />
                    </button>
                  </div>

                  <span className="task-code" style={{ color: '#c7d2fe' }}>
                    SDA v1.4
                  </span>
                </div>
              </article>

              {/* Right Column: Performance Overview + Frosted Glass Folder */}
              <div className="nx-right-stack">
                <article
                  className="nx-perf-card"
                  aria-label="Operations Team Performance Overview"
                >
                  <div className="nx-perf-head">
                    <h3>Operations &amp; Engineering</h3>
                    <p>Performance &amp; Pipeline Overview</p>
                  </div>

                  <div className="nx-score-row">
                    <div className="nx-hero-percent">{scorePercent},1%</div>
                    <div className="nx-score-caption">
                      Team Performance &amp; CI Score
                    </div>
                  </div>

                  <div className="nx-tick-meter" aria-hidden="true">
                    {Array.from({ length: tickTotal }).map((_, idx) => {
                      const bg = getTickColor(idx, tickTotal, activeTicks);
                      return (
                        <span
                          key={idx}
                          className={`nx-tick ${bg ? '' : 'is-inactive'}`}
                          style={bg ? { backgroundColor: bg } : undefined}
                        />
                      );
                    })}
                  </div>

                  <div className="nx-perf-foot">
                    <span>PC Pool &amp; tmux Tracking</span>
                    <div>
                      Efficiency: <strong>89%</strong>
                    </div>
                  </div>
                </article>

                <article
                  className="nx-glass-card"
                  aria-label="Squad & Server Pool Folder"
                >
                  <div className="nx-avatar-orbit" aria-hidden="true">
                    <div className="nx-avatar-bubble sm">
                      <img src={ROLE_LOGO_PATHS.backend} alt="" className="nx-avatar-img" />
                    </div>
                    <div className="nx-avatar-bubble md pm">
                      <img src={ROLE_LOGO_PATHS.project_manager} alt="" className="nx-avatar-img" />
                    </div>
                    <div className="nx-avatar-bubble lg">
                      <img src={ROLE_LOGO_PATHS.superadmin} alt="" className="nx-avatar-img" />
                    </div>
                    <div className="nx-avatar-bubble md qa">
                      <img src={ROLE_LOGO_PATHS.qa} alt="" className="nx-avatar-img" />
                    </div>
                    <div className="nx-avatar-bubble sm">
                      <img src={ROLE_LOGO_PATHS.frontend} alt="" className="nx-avatar-img" />
                    </div>
                  </div>

                  <div className="nx-glass-folder">
                    <div className="nx-glass-head">
                      <h3>Engineering Squad &amp; Pool</h3>
                      <button
                        type="button"
                        className="nx-icon-circle"
                        onClick={primaryAction}
                        aria-label="Buka Portal Tim"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <div className="nx-glass-metrics">
                      <div className="nx-glass-row">
                        <span>Server PC Pool Online</span>
                        <strong>3 / 4 PC</strong>
                      </div>
                      <div className="nx-glass-row">
                        <span>tmux &amp; Bash Active</span>
                        <strong>9 Slots</strong>
                      </div>
                      <div className="nx-glass-row">
                        <span>CI/CD &amp; QA Velocity</span>
                        <strong>9.1</strong>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive 4-Step Team Journey */}
        <section id="workflow" className="lp-section">
          <div className="lp-container">
            <div className="lp-section-head">
              <span className="lp-kicker">ALUR KERJA INTERAKTIF</span>
              <h2>Klik Tahap untuk Simulasi Alur Kerja Tim</h2>
              <p>
                Lihat bagaimana Superadmin, Project Manager, Developer, dan QA berkolaborasi di satu
                ekosistem server PC tanpa konfigurasi SSH berulang.
              </p>
            </div>

            <div className="lp-wf-grid">
              <div className="lp-wf-steps" role="tablist" aria-label="Tahap alur kerja SDA">
                {WORKFLOW_STEPS.map((item, idx) => {
                  const Icon = item.icon;
                  const isActive = idx === activeStepIdx;
                  return (
                    <button
                      key={item.step}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`lp-wf-step-btn ${isActive ? 'is-active' : ''}`}
                      onClick={() => setActiveStepIdx(idx)}
                    >
                      <div className="lp-wf-step-num">{item.step}</div>
                      <div className="lp-wf-step-copy">
                        <div className="lp-wf-step-top">
                          <span className="mini-tag">{item.role}</span>
                          <Icon size={15} aria-hidden="true" />
                        </div>
                        <h3>{item.title}</h3>
                        <p>{item.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Interactive Nixtio Preview Panel */}
              <div className="nx-tall-card lp-wf-stage" aria-live="polite">
                <div className="nx-tall-top">
                  <span className="lp-wf-pill">
                    Tahap {activeStep.step} · {activeStep.role}
                  </span>
                  <div className="nx-dock-pills">
                    <button
                      type="button"
                      className="nx-icon-circle"
                      onClick={() =>
                        setActiveStepIdx((prev) =>
                          prev === 0 ? WORKFLOW_STEPS.length - 1 : prev - 1
                        )
                      }
                      aria-label="Tahap sebelumnya"
                    >
                      <ArrowLeft size={15} />
                    </button>
                    <button
                      type="button"
                      className="nx-icon-circle"
                      onClick={() =>
                        setActiveStepIdx((prev) => (prev + 1) % WORKFLOW_STEPS.length)
                      }
                      aria-label="Tahap berikutnya"
                    >
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>

                {activeStepIdx === 0 && (
                  <div className="lp-wf-preview-body">
                    <div className="lp-wf-preview-head">
                      <img
                        src="/sda-brand-logo.jpg"
                        alt=""
                        className="brand-logo-img brand-logo-sm"
                      />
                      <div>
                        <h3 className="nx-team-title">Server Pool &amp; tmux Setup</h3>
                        <p className="nx-team-sub">
                          Superadmin mendaftarkan PC &amp; slot tmux siap pakai
                        </p>
                      </div>
                    </div>

                    <div className="nx-checklist">
                      <div className="nx-check-row">
                        <span className="nx-check-left">
                          <span className="pc-code-tag">PC-1</span>
                          <span>pc-1-ubuntu · tmux-1 (rina_fe)</span>
                        </span>
                        <span className="status-badge status-connected">Online</span>
                      </div>
                      <div className="nx-check-row">
                        <span className="nx-check-left">
                          <span className="pc-code-tag">PC-2</span>
                          <span>pc-2-workstation · tmux-1 (budi)</span>
                        </span>
                        <span className="status-badge status-connected">Online</span>
                      </div>
                      <div className="nx-check-row">
                        <span className="nx-check-left">
                          <span className="pc-code-tag">PC-3</span>
                          <span>pc-3-staging · tmux-qa-1 (dani_qa)</span>
                        </span>
                        <span className="status-badge status-connected">Staging</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeStepIdx === 1 && (
                  <div className="lp-wf-preview-body">
                    <div>
                      <h3 className="nx-team-title">Task Binding ke Server PC</h3>
                      <p className="nx-team-sub">
                        PM memilih role &amp; mengambil PC online dari Server Pool
                      </p>
                    </div>
                    <div className="nx-glass-folder">
                      <div className="nx-glass-head">
                        <span className="task-code" style={{ color: '#c7d2fe' }}>
                          SDA-101 · HIGH
                        </span>
                        <span className="role-badge role-frontend">Frontend</span>
                      </div>
                      <strong style={{ fontSize: 15 }}>
                        Refactor Sidebar &amp; Responsive Task Board UI
                      </strong>
                      <div className="nx-glass-metrics">
                        <div className="nx-glass-row">
                          <span>Assignee</span>
                          <strong>rina_fe</strong>
                        </div>
                        <div className="nx-glass-row">
                          <span>Target Server</span>
                          <strong>PC-1 · tmux-1</strong>
                        </div>
                        <div className="nx-glass-row">
                          <span>AI Launcher</span>
                          <strong>Claude Code</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeStepIdx === 2 && (
                  <div className="lp-wf-preview-body">
                    <div>
                      <h3 className="nx-team-title">CI → Staging → Production</h3>
                      <p className="nx-team-sub">
                        Klik tombol simulasi approval di bawah untuk melihat transisi deploy
                      </p>
                    </div>

                    <div className="nx-checklist">
                      <div className="nx-check-row">
                        <span className="nx-check-left">
                          <span className="task-code" style={{ color: '#a5b4fc' }}>01</span>
                          <span>Continuous Integration (PC-1)</span>
                        </span>
                        <span className="status-badge status-connected">Passed · 24s</span>
                      </div>
                      <div className="nx-check-row">
                        <span className="nx-check-left">
                          <span className="task-code" style={{ color: '#a5b4fc' }}>02</span>
                          <span>Staging Verification (PC-3)</span>
                        </span>
                        <span className="status-badge status-connected">Passed · 18s</span>
                      </div>
                      <div className="nx-check-row">
                        <span className="nx-check-left">
                          <span className="task-code" style={{ color: '#a5b4fc' }}>03</span>
                          <span>Production Rollout (prod-web-01)</span>
                        </span>
                        <span
                          className={`status-badge ${demoDeployDone ? 'status-connected' : 'status-connecting'}`}
                        >
                          {demoDeployDone ? 'Deployed!' : 'Menunggu QA'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="nx-folder-front"
                      onClick={() => setDemoDeployDone((prev) => !prev)}
                    >
                      <div>
                        <strong>
                          {demoDeployDone
                            ? 'PIPE-042 Deployed to Production'
                            : 'Simulasikan Approve & Deploy Prod'}
                        </strong>
                        <div>
                          <span>
                            {demoDeployDone
                              ? 'Klik lagi untuk reset simulasi'
                              : 'QA / PM Sign-off Gate'}
                          </span>
                        </div>
                      </div>
                      <Rocket size={18} />
                    </button>
                  </div>
                )}

                {activeStepIdx === 3 && (
                  <div className="lp-wf-preview-body">
                    <div>
                      <h3 className="nx-team-title">Company Chat Progress Bot</h3>
                      <p className="nx-team-sub">
                        Pemberitahuan otomatis ke grup sesuai kategori event
                      </p>
                    </div>
                    <div className="nx-glass-folder">
                      <div className="nx-glass-head">
                        <strong>#ci-cd-releases</strong>
                        <span className="nx-badge-dot" style={{ position: 'static' }}>
                          LIVE
                        </span>
                      </div>
                      <div className="nx-glass-metrics">
                        <div className="nx-glass-row">
                          <span>Task Update</span>
                          <strong>SDA-101 → QA</strong>
                        </div>
                        <div className="nx-glass-row">
                          <span>Staging PC-3</span>
                          <strong>18/18 Passed</strong>
                        </div>
                        <div className="nx-glass-row">
                          <span>Deploy Status</span>
                          <strong>prod-web-01 OK</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="nx-tick-meter" aria-hidden="true">
                  {Array.from({ length: 32 }).map((_, idx) => {
                    const activeCount = Math.round((activeStep.progress / 100) * 32);
                    const bg = getTickColor(idx, 32, activeCount);
                    return (
                      <span
                        key={idx}
                        className={`nx-tick ${bg ? '' : 'is-inactive'}`}
                        style={bg ? { backgroundColor: bg } : undefined}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Asymmetric Capabilities Bento */}
        <section id="features" className="lp-section lp-section-alt">
          <div className="lp-container">
            <div className="lp-section-head">
              <span className="lp-kicker">KAPABILITAS INTERAKTIF</span>
              <h2>Eksplorasi Fitur Langsung dari Halaman Ini</h2>
              <p>
                Setiap kartu di bawah dapat dicoba langsung—ganti mode terminal, cek AI CLI tiap PC,
                pantau meter CI/CD, hingga filter channel Company Chat.
              </p>
            </div>

            <div className="lp-ix-bento">
              {/* Wide Card 1: Dual-Mode Terminal Switcher */}
              <article className="lp-ix-card lp-ix-span2">
                <div className="lp-ix-head">
                  <div>
                    <h3>Dual-Mode Terminal: tmux &amp; Plain Bash</h3>
                    <p>
                      Pilih mode untuk melihat perbedaan sesi persisten OS vs shell ringan instan.
                    </p>
                  </div>
                  <div className="view-toggle" role="group" aria-label="Pilih mode terminal">
                    <button
                      type="button"
                      className={`view-toggle-btn ${termPreviewMode === 'tmux' ? 'is-active' : ''}`}
                      onClick={() => setTermPreviewMode('tmux')}
                    >
                      <Terminal size={13} />
                      <span>tmux</span>
                    </button>
                    <button
                      type="button"
                      className={`view-toggle-btn ${termPreviewMode === 'shell' ? 'is-active' : ''}`}
                      onClick={() => setTermPreviewMode('shell')}
                    >
                      <SquareTerminal size={13} />
                      <span>Plain Bash</span>
                    </button>
                  </div>
                </div>

                <div className="cicd-log-box">
                  <div className="cicd-log-head">
                    <span>
                      {termPreviewMode === 'tmux'
                        ? 'PC-1 · tmux attach -t tmux-1 (OS-Persistent)'
                        : 'PC-1 · bash -l (User-Scoped RAM)'}
                    </span>
                    <span>{termPreviewMode === 'tmux' ? 'Survives Logout' : 'Auto-Close on exit'}</span>
                  </div>
                  <div className="cicd-log-lines">
                    {termPreviewMode === 'tmux' ? (
                      <>
                        <div className="cicd-log-line">
                          rina_fe@pc-1-ubuntu:~/projects/sda-web$ tmux ls
                        </div>
                        <div className="cicd-log-line" style={{ color: '#56d364' }}>
                          tmux-1: 2 windows [Claude Code] · tetap hidup walau tab ditutup
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="cicd-log-line">
                          rina_fe@pc-1-ubuntu:~/projects/sda-web$ systemctl is-active sda-agent
                        </div>
                        <div className="cicd-log-line" style={{ color: '#56d4dd' }}>
                          active · cepat tanpa mengotori daftar tmux (ketik exit untuk tutup)
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </article>

              {/* Card 2: Auto-Detected AI CLIs */}
              <article className="lp-ix-card lp-ix-indigo">
                <div className="lp-ix-head">
                  <div>
                    <h3>Auto-Detected AI CLIs</h3>
                    <p>Klik agent untuk cek binary hasil scan PATH PC.</p>
                  </div>
                  <Bot size={18} aria-hidden="true" />
                </div>

                <div className="cli-chip-list">
                  {AI_CLI_CATALOG_LIST.map((cli) => (
                    <button
                      key={cli.id}
                      type="button"
                      className={`cli-preset-chip ${selectedCli.id === cli.id ? 'is-selected' : ''}`}
                      onClick={() => setSelectedCliId(cli.id)}
                    >
                      <span>{cli.name}</span>
                    </button>
                  ))}
                </div>

                <div className="lp-ix-readout">
                  <code>{selectedCli.binaryPath}</code>
                  <span>{selectedCli.version}</span>
                </div>
              </article>

              {/* Card 3: CI/CD Segmented Meter */}
              <article className="lp-ix-card nx-perf-card" style={{ borderRadius: 18 }}>
                <div className="nx-perf-head">
                  <h3>CI/CD Pipeline Governance</h3>
                  <p>Klik stage untuk simulasi progres rilis</p>
                </div>

                <div className="view-toggle" role="group" aria-label="Stage CI/CD">
                  <button
                    type="button"
                    className={`view-toggle-btn ${cicdStageIdx === 0 ? 'is-active' : ''}`}
                    onClick={() => setCicdStageIdx(0)}
                  >
                    CI
                  </button>
                  <button
                    type="button"
                    className={`view-toggle-btn ${cicdStageIdx === 1 ? 'is-active' : ''}`}
                    onClick={() => setCicdStageIdx(1)}
                  >
                    Staging
                  </button>
                  <button
                    type="button"
                    className={`view-toggle-btn ${cicdStageIdx === 2 ? 'is-active' : ''}`}
                    onClick={() => setCicdStageIdx(2)}
                  >
                    Deploy
                  </button>
                </div>

                <div className="nx-tick-meter" style={{ gridTemplateColumns: 'repeat(28, 1fr)' }}>
                  {Array.from({ length: 28 }).map((_, idx) => {
                    const bg = getTickColor(idx, 28, cicdActiveTicks);
                    return (
                      <span
                        key={idx}
                        className={`nx-tick ${bg ? '' : 'is-inactive'}`}
                        style={bg ? { backgroundColor: bg } : undefined}
                      />
                    );
                  })}
                </div>

                <div className="nx-perf-foot">
                  <span>
                    {cicdStageIdx === 0
                      ? 'Building @ PC-1'
                      : cicdStageIdx === 1
                        ? 'QA Staging @ PC-3'
                        : 'Production Healthy'}
                  </span>
                  <strong>{cicdStagePct}%</strong>
                </div>
              </article>

              {/* Card 4: Company Chat Live Group Preview */}
              <article className="lp-ix-card">
                <div className="lp-ix-head">
                  <div>
                    <h3>Company Chat &amp; Alerts</h3>
                    <p>Pilih grup untuk melihat feed notifikasi otomatis.</p>
                  </div>
                  <MessageSquare size={18} aria-hidden="true" />
                </div>

                <div className="cli-chip-list">
                  {(['general', 'qa', 'cicd'] as const).map((key) => (
                    <button
                      key={key}
                      type="button"
                      className={`filter-chip ${chatChannel === key ? 'is-active' : ''}`}
                      onClick={() => setChatChannel(key)}
                    >
                      {CHAT_PREVIEW_MAP[key].group}
                    </button>
                  ))}
                </div>

                <div className="chat-event-card" style={{ marginTop: 'auto' }}>
                  <div className="chat-event-head">
                    <span className="chat-bot-pill">
                      <Bell size={10} aria-hidden="true" /> {CHAT_PREVIEW_MAP[chatChannel].role}
                    </span>
                    <span className="chat-time">{CHAT_PREVIEW_MAP[chatChannel].time}</span>
                  </div>
                  <p className="chat-event-body">{CHAT_PREVIEW_MAP[chatChannel].msg}</p>
                </div>
              </article>

              {/* Card 5: Offline-First & Server Pool Summary */}
              <article className="lp-ix-card">
                <div className="lp-ix-head">
                  <div>
                    <h3>Offline-First &amp; Server Pool</h3>
                    <p>Siap jalan di LAN lokal tanpa CDN eksternal.</p>
                  </div>
                  <Lock size={18} aria-hidden="true" />
                </div>

                <div className="lp-pool-mini-list">
                  <div className="lp-pool-mini-row">
                    <span className="pc-code-tag">PC-1</span>
                    <span>Ubuntu Primary · 2/4 tmux</span>
                    <span className="status-badge status-connected">Online</span>
                  </div>
                  <div className="lp-pool-mini-row">
                    <span className="pc-code-tag">PC-2</span>
                    <span>Workstation GPU · 2/6 tmux</span>
                    <span className="status-badge status-connected">Online</span>
                  </div>
                  <div className="lp-pool-mini-row">
                    <span className="pc-code-tag">PC-3</span>
                    <span>Staging SG · QA E2E</span>
                    <span className="status-badge status-connected">Online</span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Interactive Architecture & RBAC Split */}
        <section id="architecture" className="lp-section">
          <div className="lp-container lp-arch-grid">
            <div className="lp-arch-card">
              <div className="lp-arch-card-top">
                <div>
                  <span className="lp-kicker">
                    <Layers size={12} aria-hidden="true" /> ARSITEKTUR INTERAKTIF
                  </span>
                  <h2>React 19 + Single-Binary Rust Hub</h2>
                </div>
                <div className="lp-arch-scenarios" role="group" aria-label="Simulasi alur data">
                  {ARCH_SCENARIOS.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      className={`filter-pill ${archScenarioId === sc.id ? 'is-active' : ''}`}
                      onClick={() => {
                        setArchScenarioId(sc.id);
                        setActiveArchId(sc.focusLayer);
                      }}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
              </div>

              <p className="lp-arch-desc">
                Pilih layer di bawah atau jalankan simulasi alur untuk melihat tanggung jawab
                arsitektur dan jalur paketnya secara real-time.
              </p>

              <div className="lp-arch-stack" aria-label="Diagram arsitektur SDA">
                {ARCH_LAYERS.map((layer, idx) => {
                  const isActive = activeArchId === layer.id;
                  const stepNum = `0${idx + 1}`;
                  return (
                    <div key={layer.id} className="lp-arch-stack-row">
                      <button
                        type="button"
                        className={`lp-arch-layer-btn ${isActive ? 'is-active' : ''}`}
                        onClick={() => setActiveArchId(layer.id)}
                        aria-pressed={isActive}
                      >
                        <span className="lp-arch-layer-icon" aria-hidden="true">
                          <img
                            src={
                              layer.id === 'portal'
                                ? '/sda-brand-logo.jpg'
                                : layer.id === 'hub'
                                  ? '/emblems/rusthub-3d.svg'
                                  : '/emblems/pcpool-3d.svg'
                            }
                            alt=""
                            className="lp-arch-emblem-img"
                          />
                        </span>

                        <div className="lp-arch-layer-copy">
                          <div className="lp-arch-layer-title-line">
                            <span className="lp-arch-step-badge">{stepNum}</span>
                            <strong>{layer.title}</strong>
                          </div>
                          <span>{layer.sub}</span>
                        </div>

                        <span className="lp-arch-layer-chip">{layer.metrics[0].v}</span>
                      </button>

                      {idx < ARCH_LAYERS.length - 1 && (
                        <button
                          type="button"
                          className="lp-arch-bridge lp-arch-bridge-btn"
                          onClick={() => {
                            const order = ['task', 'pty', 'cicd'] as const;
                            const next = order[(order.indexOf(archScenarioId) + 1) % order.length];
                            setArchScenarioId(next);
                          }}
                          title="Klik untuk mengganti simulasi protokol antar-layer"
                        >
                          <span className="lp-arch-bridge-line" aria-hidden="true">
                            <span className="lp-flow-pulse" />
                          </span>
                          <span className="lp-arch-bridge-tag">
                            {idx === 0 ? activeScenario.bridgeTop : activeScenario.bridgeBottom}
                          </span>
                          <ArrowRight size={12} className="lp-bridge-arrow" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="lp-arch-detail-box">
                <div className="lp-arch-detail-head">
                  <span className="lp-arch-detail-badge">
                    {activeArch.id === 'portal'
                      ? 'LAYER 01 · CLIENT'
                      : activeArch.id === 'hub'
                        ? 'LAYER 02 · CORE SERVER'
                        : 'LAYER 03 · COMPUTE'}
                  </span>
                  <code className="lp-arch-trace-line">{activeScenario.trace}</code>
                </div>
                <p>{activeArch.detail}</p>
                <div className="lp-arch-metrics">
                  {activeArch.metrics.map((m) => (
                    <div key={m.k} className="lp-arch-metric-pill">
                      <span>{m.k}</span>
                      <strong>{m.v}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div id="rbac" className="lp-rbac-card">
              <span className="lp-kicker">
                <Shield size={12} aria-hidden="true" /> EXPLORER ROLE &amp; HAK AKSES
              </span>
              <h3>Simulasi Hak Akses Tiap Anggota Tim</h3>

              <div className="lp-rbac-tabs" role="tablist" aria-label="Pilih role tim">
                {RBAC_EXPLORER.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={activeRbacId === item.id}
                    className={`filter-pill lp-rbac-tab-btn ${activeRbacId === item.id ? 'is-active' : ''}`}
                    onClick={() => setActiveRbacId(item.id)}
                  >
                    <img
                      src={ROLE_LOGO_PATHS[item.id]}
                      alt=""
                      className="role-logo-xs"
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="lp-rbac-active-panel">
                <div className="lp-rbac-active-head">
                  <img
                    src={ROLE_LOGO_PATHS[activeRbac.id]}
                    alt={`Logo ${activeRbac.label}`}
                    className="role-logo-md"
                  />
                  <div>
                    <span className={`role-badge ${activeRbac.roleClass}`}>
                      {activeRbac.label}
                    </span>
                    <p>{activeRbac.summary}</p>
                  </div>
                </div>

                <div className="lp-rbac-perms">
                  {activeRbac.perms.map((p) => (
                    <div key={p.label} className="lp-rbac-perm-row">
                      <span>{p.label}</span>
                      <span
                        className={`status-badge ${p.allowed ? 'status-connected' : 'status-disconnected'}`}
                      >
                        {p.allowed ? 'Diizinkan' : 'Dibatasi'}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={primaryAction}
                >
                  <span>Uji Akun {activeRbac.label} di Portal</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA Card */}
        <section className="lp-cta-banner-section">
          <div className="lp-container">
            <div className="lp-cta-banner">
              <div>
                <h2>Uji Alur Kerja Tim di Portal Demo SDA</h2>
                <p>
                  Gunakan Quick Login untuk berpindah peran antara Superadmin, Project Manager,
                  Frontend, Backend, dan QA dalam satu sesi browser.
                </p>
              </div>
              <button type="button" className="btn btn-primary btn-lg" onClick={primaryAction}>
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
            <img src="/sda-brand-logo.jpg" alt="" width={22} height={22} className="brand-logo-xs" aria-hidden="true" />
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
