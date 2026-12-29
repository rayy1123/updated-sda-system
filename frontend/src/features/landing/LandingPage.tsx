/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useState } from 'react';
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
  Pause,
  Play,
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
import { useI18n, type TranslationKey } from '../../shared/i18n/languages';
import { usePwaInstall } from '../../shared/pwa/registerPwa';
import { useAppStore } from '../../shared/store/useAppStore';
import type { UserRole } from '../../shared/types';

interface SprintItem {
  id: string;
  code: string;
  titleKey: TranslationKey;
  done: boolean;
}

const INITIAL_SPRINT_ITEMS: SprintItem[] = [
  { id: 'sp-1', code: 'SDA-101', titleKey: 'lp.bento.itemSp1', done: true },
  { id: 'sp-2', code: 'SDA-102', titleKey: 'lp.bento.itemSp2', done: false },
  { id: 'sp-3', code: 'SDA-103', titleKey: 'lp.bento.itemSp3', done: true },
  { id: 'sp-4', code: 'PIPE-042', titleKey: 'lp.bento.itemSp4', done: false },
];

const INITIAL_CICD_ITEMS: SprintItem[] = [
  { id: 'ci-1', code: 'CI-01', titleKey: 'lp.bento.itemCi1', done: true },
  { id: 'ci-2', code: 'STG-02', titleKey: 'lp.bento.itemCi2', done: true },
  { id: 'ci-3', code: 'PRD-03', titleKey: 'lp.bento.itemCi3', done: false },
  { id: 'ci-4', code: 'BOT-04', titleKey: 'lp.bento.itemCi4', done: false },
];

const INITIAL_CHAT_ITEMS: SprintItem[] = [
  { id: 'ch-1', code: '#qa', titleKey: 'lp.bento.itemCh1', done: false },
  { id: 'ch-2', code: '#dev', titleKey: 'lp.bento.itemCh2', done: false },
  { id: 'ch-3', code: '#cicd', titleKey: 'lp.bento.itemCh3', done: true },
  { id: 'ch-4', code: '#gen', titleKey: 'lp.bento.itemCh4', done: true },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: Server,
    roleKey: 'role.superadmin' as TranslationKey,
    titleKey: 'lp.wf.s1Title' as TranslationKey,
    descKey: 'lp.wf.s1Desc' as TranslationKey,
    progress: 25,
  },
  {
    step: '02',
    icon: ListChecks,
    roleKey: 'role.project_manager' as TranslationKey,
    titleKey: 'lp.wf.s2Title' as TranslationKey,
    descKey: 'lp.wf.s2Desc' as TranslationKey,
    progress: 52,
  },
  {
    step: '03',
    icon: GitBranch,
    roleKey: 'nav.cicd' as TranslationKey,
    titleKey: 'lp.wf.s3Title' as TranslationKey,
    descKey: 'lp.wf.s3Desc' as TranslationKey,
    progress: 79,
  },
  {
    step: '04',
    icon: MessageSquare,
    roleKey: 'nav.chat' as TranslationKey,
    titleKey: 'lp.wf.s4Title' as TranslationKey,
    descKey: 'lp.wf.s4Desc' as TranslationKey,
    progress: 100,
  },
] as const;

const CHAT_PREVIEW_MAP = {
  general: {
    group: '#company-general',
    roleKey: 'role.project_manager' as TranslationKey,
    time: '14:55',
    msgKey: 'lp.feat.chatMsgGeneral' as TranslationKey,
  },
  qa: {
    group: '#qa-staging',
    roleKey: 'role.qa' as TranslationKey,
    time: '14:58',
    msgKey: 'lp.feat.chatMsgQa' as TranslationKey,
  },
  cicd: {
    group: '#ci-cd-releases',
    roleKey: 'role.superadmin' as TranslationKey,
    time: '15:02',
    msgKey: 'lp.feat.chatMsgCicd' as TranslationKey,
  },
} as const;

const ARCH_LAYERS = [
  {
    id: 'portal' as const,
    titleKey: 'lp.arch.l1Title' as TranslationKey,
    subKey: 'lp.arch.l1Sub' as TranslationKey,
    detailKey: 'lp.arch.l1Detail' as TranslationKey,
    metrics: [
      { k: 'PTY Re-renders', v: '0 / sec' },
      { k: 'Offline Ready', v: 'PWA + SW' },
    ],
  },
  {
    id: 'hub' as const,
    titleKey: 'lp.arch.l2Title' as TranslationKey,
    sub: 'Tasks · CI/CD · Chat',
    detailKey: 'lp.arch.l2Detail' as TranslationKey,
    metrics: [
      { k: 'Hub RAM Target', v: '~6.4 MB' },
      { k: 'Auth & Crypto', v: 'Argon2id' },
    ],
  },
  {
    id: 'pool' as const,
    titleKey: 'lp.arch.l3Title' as TranslationKey,
    sub: 'tmux-1..N · AI CLIs',
    detailKey: 'lp.arch.l3Detail' as TranslationKey,
    metrics: [
      { k: 'Persistence', v: 'tmux OS' },
      { k: 'CLI Auto-Scan', v: '6+ Agents' },
    ],
  },
] as const;

const ARCH_SCENARIOS = [
  {
    id: 'task' as const,
    labelKey: 'lp.arch.scTask' as TranslationKey,
    focusLayer: 'hub' as const,
    bridgeTop: 'POST /api/tasks · JWT + RBAC Guard',
    bridgeBottom: 'Bind PC-1:tmux-1 · WebSocket',
    trace: 'sari_pm (PM) → Rust Hub RBAC ✓ → bind SDA-101 → PC-1:tmux-1',
  },
  {
    id: 'pty' as const,
    labelKey: 'lp.arch.scPty' as TranslationKey,
    focusLayer: 'portal' as const,
    bridgeTop: 'WSS Binary Frames · 60 FPS xterm.js',
    bridgeBottom: 'Outbound TLS Tunnel → tmux OS Pipe',
    trace: '@xterm/xterm v6 (0 re-render) ⇄ Axum Relay ⇄ Claude Code @ PC-1',
  },
  {
    id: 'cicd' as const,
    labelKey: 'lp.arch.scCicd' as TranslationKey,
    focusLayer: 'pool' as const,
    bridgeTop: 'Approve Prod Deploy · dani_qa (QA)',
    bridgeBottom: 'CI PC-1 → Staging PC-3 → Prod Rollout',
    trace: 'PIPE-042 QA Staging ✓ → Prod Rollout ✓ → #ci-cd-releases',
  },
] as const;

const RBAC_EXPLORER: readonly {
  id: UserRole;
  badge: string;
  roleClass: string;
  summaryKey: TranslationKey;
  perms: readonly { labelKey: TranslationKey; endpoint: string; allowed: boolean }[];
}[] = [
  {
    id: 'superadmin',
    badge: 'SA',
    roleClass: 'role-superadmin',
    summaryKey: 'lp.rbac.saSum',
    perms: [
      { labelKey: 'lp.rbac.saP1', endpoint: 'POST /api/nodes & /tmux', allowed: true },
      { labelKey: 'lp.rbac.saP2', endpoint: 'POST /api/tasks', allowed: true },
      { labelKey: 'lp.rbac.saP3', endpoint: 'WSS /ws/pty/:any', allowed: true },
      { labelKey: 'lp.rbac.saP4', endpoint: 'POST /api/cicd/approve', allowed: true },
    ],
  },
  {
    id: 'project_manager',
    badge: 'PM',
    roleClass: 'role-project_manager',
    summaryKey: 'lp.rbac.pmSum',
    perms: [
      { labelKey: 'lp.rbac.pmP1', endpoint: 'POST /api/tasks → PC-1..N', allowed: true },
      { labelKey: 'lp.rbac.pmP2', endpoint: 'PATCH /api/users/matrix', allowed: true },
      { labelKey: 'lp.rbac.pmP3', endpoint: 'POST /api/cicd/approve', allowed: true },
      { labelKey: 'lp.rbac.pmP4', endpoint: 'DELETE /api/nodes/:id', allowed: false },
    ],
  },
  {
    id: 'frontend',
    badge: 'FE',
    roleClass: 'role-frontend',
    summaryKey: 'lp.rbac.engSum',
    perms: [
      { labelKey: 'lp.rbac.engP1', endpoint: 'WSS /ws/pty/own', allowed: true },
      { labelKey: 'lp.rbac.engP2', endpoint: 'EXEC tmux + AI CLI', allowed: true },
      { labelKey: 'lp.rbac.engP3', endpoint: 'POST /api/cicd/trigger', allowed: true },
      { labelKey: 'lp.rbac.engP4', endpoint: 'DELETE /api/sessions/:other', allowed: false },
    ],
  },
  {
    id: 'qa',
    badge: 'QA',
    roleClass: 'role-qa',
    summaryKey: 'lp.rbac.qaSum',
    perms: [
      { labelKey: 'lp.rbac.qaP1', endpoint: 'WSS /ws/pty/staging-pc3', allowed: true },
      { labelKey: 'lp.rbac.qaP2', endpoint: 'PATCH /api/tasks/:id/qa', allowed: true },
      { labelKey: 'lp.rbac.qaP3', endpoint: 'POST /api/cicd/approve', allowed: true },
      { labelKey: 'lp.rbac.qaP4', endpoint: 'PUT /api/nodes/network', allowed: false },
    ],
  },
];

function getTickColor(index: number, total: number, activeCount: number): string | undefined {
  if (index >= activeCount) return undefined;
  const ratio = index / (total - 1);
  if (ratio < 0.28) return '#e55c5c';
  if (ratio < 0.58) return '#e5a44c';
  return '#34c77b';
}

export function LandingPage() {
  const { t, tRole } = useI18n();
  const user = useAppStore((s) => s.user);
  const themeId = useAppStore((s) => s.themeId);
  const navigate = useAppStore((s) => s.navigate);
  const setTheme = useAppStore((s) => s.setTheme);
  const { canInstall, promptInstall } = usePwaInstall();

  const [sprintItems, setSprintItems] = useState<SprintItem[]>(INITIAL_SPRINT_ITEMS);
  const [cicdTileItems, setCicdTileItems] = useState<SprintItem[]>(INITIAL_CICD_ITEMS);
  const [chatTileItems, setChatTileItems] = useState<SprintItem[]>(INITIAL_CHAT_ITEMS);
  const [activeTile, setActiveTile] = useState<'cicd' | 'tmux' | 'chat'>('tmux');
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [demoDeployDone, setDemoDeployDone] = useState(false);
  const [termPreviewMode, setTermPreviewMode] = useState<'tmux' | 'shell'>('tmux');
  const [selectedCliId, setSelectedCliId] = useState(AI_CLI_CATALOG_LIST[0].id);
  const [cicdStageIdx, setCicdStageIdx] = useState<0 | 1 | 2>(1);
  const [chatChannel, setChatChannel] = useState<'general' | 'qa' | 'cicd'>('qa');
  const [activeArchId, setActiveArchId] = useState<'portal' | 'hub' | 'pool'>('hub');
  const [archScenarioId, setArchScenarioId] = useState<'task' | 'pty' | 'cicd'>('task');
  const [autoFlow, setAutoFlow] = useState(true);
  const [activeRbacId, setActiveRbacId] = useState<UserRole>('project_manager');
  const [selectedPermIdx, setSelectedPermIdx] = useState(0);

  const isLightMode = TERMINAL_THEMES[themeId].uiMode === 'light';
  const primaryAction = () => navigate(user ? 'portal' : 'login');

  useEffect(() => {
    if (!autoFlow) return;
    const timer = window.setInterval(() => {
      setArchScenarioId((prev) => {
        const order = ['task', 'pty', 'cicd'] as const;
        const nextId = order[(order.indexOf(prev) + 1) % order.length];
        const nextScenario = ARCH_SCENARIOS.find((s) => s.id === nextId);
        if (nextScenario) {
          setActiveArchId(nextScenario.focusLayer);
        }
        return nextId;
      });
    }, 2600);
    return () => window.clearInterval(timer);
  }, [autoFlow]);

  function openPortalWithRole(role: UserRole) {
    try {
      sessionStorage.setItem('sda.prefillRole', role);
    } catch {
      // Ignore storage error
    }
    navigate(user ? 'portal' : 'login');
  }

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
  const activePermProbe = activeRbac.perms[selectedPermIdx] ?? activeRbac.perms[0];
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
              <span className="lp-brand-sub">{t('lp.brandSub')}</span>
            </div>
          </button>

          <nav className="lp-nav-links" aria-label="Landing navigation">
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
              title={isLightMode ? t('lp.toggleDark') : t('lp.toggleLight')}
              aria-label={isLightMode ? t('lp.toggleDark') : t('lp.toggleLight')}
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
        {/* Hero + 3-Panel Studio Bento Showcase */}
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

                <p className="lp-subtitle">{t('lp.heroSubtitle')}</p>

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
                  alt="SDA multi-PC server architecture emblem"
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
              <article className="nx-tall-card" aria-label={t('lp.bento.titleTmux')}>
                <div className="nx-tall-top">
                  <button
                    type="button"
                    className="nx-icon-circle"
                    onClick={primaryAction}
                    aria-label={t('lp.enterPortal')}
                    title={t('lp.enterPortal')}
                  >
                    <ArrowLeft size={16} />
                  </button>

                  <button
                    type="button"
                    className="nx-icon-circle"
                    onClick={() => setActiveTile('chat')}
                    aria-label={t('nav.chat')}
                    title={t('nav.chat')}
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
                    title={t('nav.cicd')}
                    aria-label={t('nav.cicd')}
                  >
                    <img src="/emblems/cicd-3d.svg" alt="" className="nx-app-tile-img" />
                  </button>
                  <button
                    type="button"
                    className={`nx-app-tile ${activeTile === 'tmux' ? 'is-featured' : ''}`}
                    onClick={() => setActiveTile('tmux')}
                    title="PC-1 · tmux"
                    aria-label="tmux Workspace"
                  >
                    <img src="/sda-brand-logo.jpg" alt="" className="nx-app-tile-img" />
                  </button>
                  <button
                    type="button"
                    className={`nx-app-tile ${activeTile === 'chat' ? 'is-featured' : ''}`}
                    onClick={() => setActiveTile('chat')}
                    title={t('nav.chat')}
                    aria-label={t('nav.chat')}
                  >
                    <img src="/emblems/chat-3d.svg" alt="" className="nx-app-tile-img" />
                  </button>
                </div>

                <div>
                  <h2 className="nx-team-title">
                    {activeTile === 'cicd'
                      ? t('lp.bento.titleCicd')
                      : activeTile === 'chat'
                        ? t('lp.bento.titleChat')
                        : t('lp.bento.titleTmux')}
                  </h2>
                  <p className="nx-team-sub">
                    {activeTile === 'cicd'
                      ? t('lp.bento.subCicd')
                      : activeTile === 'chat'
                        ? t('lp.bento.subChat')
                        : t('lp.bento.subTmux')}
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
                        <span>{t(item.titleKey)}</span>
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
                        ? t('lp.bento.backCicd')
                        : activeTile === 'chat'
                          ? t('lp.bento.backChat')
                          : t('lp.bento.backTmux')}
                    </span>
                    <span>
                      {activeTile === 'chat' ? t('lp.bento.tagGroups') : t('lp.bento.tagQaGate')}
                    </span>
                  </div>
                  <button type="button" className="nx-folder-front" onClick={primaryAction}>
                    <div>
                      <strong>
                        {activeTile === 'cicd'
                          ? t('lp.bento.frontCicd')
                          : activeTile === 'chat'
                            ? t('lp.bento.frontChat')
                            : t('lp.bento.frontTmux')}
                      </strong>
                      <div>
                        <span>
                          {doneCount}/{activeHeroItems.length}{' '}
                          {activeTile === 'chat'
                            ? t('lp.bento.readLabel')
                            : t('lp.bento.stagesLabel')}{' '}
                          · PC-1:tmux-1 {t('common.online')}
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
                      aria-label={t('nav.taskBoard')}
                    >
                      <ListChecks size={15} />
                    </button>
                    <button
                      type="button"
                      className="nx-icon-circle"
                      onClick={primaryAction}
                      aria-label={t('nav.nodes')}
                    >
                      <Server size={15} />
                    </button>
                    <button
                      type="button"
                      className="nx-icon-circle"
                      onClick={primaryAction}
                      aria-label={t('nav.users')}
                    >
                      <Users size={15} />
                    </button>
                    <button
                      type="button"
                      className="nx-icon-circle"
                      onClick={primaryAction}
                      aria-label={t('nav.chat')}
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
                <article className="nx-perf-card" aria-label={t('lp.bento.perfTitle')}>
                  <div className="nx-perf-head">
                    <h3>{t('lp.bento.perfTitle')}</h3>
                    <p>{t('lp.bento.perfSub')}</p>
                  </div>

                  <div className="nx-score-row">
                    <div className="nx-hero-percent">{scorePercent},1%</div>
                    <div className="nx-score-caption">{t('lp.bento.perfCaption')}</div>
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
                    <span>{t('lp.bento.perfFoot')}</span>
                    <div>
                      {t('lp.bento.efficiency')} <strong>89%</strong>
                    </div>
                  </div>
                </article>

                <article className="nx-glass-card" aria-label={t('lp.bento.squadTitle')}>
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
                      <h3>{t('lp.bento.squadTitle')}</h3>
                      <button
                        type="button"
                        className="nx-icon-circle"
                        onClick={primaryAction}
                        aria-label={t('lp.openPortal')}
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <div className="nx-glass-metrics">
                      <div className="nx-glass-row">
                        <span>{t('lp.bento.squadPool')}</span>
                        <strong>3 / 4 PC</strong>
                      </div>
                      <div className="nx-glass-row">
                        <span>{t('lp.bento.squadSlots')}</span>
                        <strong>9 Slots</strong>
                      </div>
                      <div className="nx-glass-row">
                        <span>{t('lp.bento.squadVelocity')}</span>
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
              <span className="lp-kicker">{t('lp.wf.kicker')}</span>
              <h2>{t('lp.wf.title')}</h2>
              <p>{t('lp.wf.sub')}</p>
            </div>

            <div className="lp-wf-grid">
              <div className="lp-wf-steps" role="tablist" aria-label={t('lp.wf.title')}>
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
                          <span className="mini-tag">{t(item.roleKey)}</span>
                          <Icon size={15} aria-hidden="true" />
                        </div>
                        <h3>{t(item.titleKey)}</h3>
                        <p>{t(item.descKey)}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Interactive Preview Panel */}
              <div className="nx-tall-card lp-wf-stage" aria-live="polite">
                <div className="nx-tall-top">
                  <span className="lp-wf-pill">
                    {t('lp.wf.stagePrefix')} {activeStep.step} · {t(activeStep.roleKey)}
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
                      aria-label="Previous step"
                    >
                      <ArrowLeft size={15} />
                    </button>
                    <button
                      type="button"
                      className="nx-icon-circle"
                      onClick={() =>
                        setActiveStepIdx((prev) => (prev + 1) % WORKFLOW_STEPS.length)
                      }
                      aria-label="Next step"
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
                        <h3 className="nx-team-title">{t('lp.wf.p1Title')}</h3>
                        <p className="nx-team-sub">{t('lp.wf.p1Sub')}</p>
                      </div>
                    </div>

                    <div className="nx-checklist">
                      <div className="nx-check-row">
                        <span className="nx-check-left">
                          <span className="pc-code-tag">PC-1</span>
                          <span>pc-1-ubuntu · tmux-1 (rina_fe)</span>
                        </span>
                        <span className="status-badge status-connected">{t('common.online')}</span>
                      </div>
                      <div className="nx-check-row">
                        <span className="nx-check-left">
                          <span className="pc-code-tag">PC-2</span>
                          <span>pc-2-workstation · tmux-1 (budi)</span>
                        </span>
                        <span className="status-badge status-connected">{t('common.online')}</span>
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
                      <h3 className="nx-team-title">{t('lp.wf.p2Title')}</h3>
                      <p className="nx-team-sub">{t('lp.wf.p2Sub')}</p>
                    </div>
                    <div className="nx-glass-folder">
                      <div className="nx-glass-head">
                        <span className="task-code" style={{ color: '#c7d2fe' }}>
                          SDA-101 · HIGH
                        </span>
                        <span className="role-badge role-frontend">{tRole('frontend')}</span>
                      </div>
                      <strong style={{ fontSize: 15 }}>
                        Refactor Sidebar &amp; Responsive Task Board UI
                      </strong>
                      <div className="nx-glass-metrics">
                        <div className="nx-glass-row">
                          <span>{t('lp.wf.assignee')}</span>
                          <strong>rina_fe</strong>
                        </div>
                        <div className="nx-glass-row">
                          <span>{t('lp.wf.targetServer')}</span>
                          <strong>PC-1 · tmux-1</strong>
                        </div>
                        <div className="nx-glass-row">
                          <span>AI CLI</span>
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
                      <p className="nx-team-sub">{t('lp.wf.p3Sub')}</p>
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
                          {demoDeployDone ? 'Deployed!' : t('lp.wf.p3WaitQa')}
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
                            ? t('lp.wf.p3DeployedBtn')
                            : t('lp.wf.p3SimBtn')}
                        </strong>
                        <div>
                          <span>
                            {demoDeployDone ? t('lp.wf.p3Reset') : t('lp.wf.p3Gate')}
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
                      <h3 className="nx-team-title">Company Chat Bot</h3>
                      <p className="nx-team-sub">{t('lp.wf.p4Sub')}</p>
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
                          <span>Task Board</span>
                          <strong>SDA-101 → QA</strong>
                        </div>
                        <div className="nx-glass-row">
                          <span>Staging PC-3</span>
                          <strong>18/18 Passed</strong>
                        </div>
                        <div className="nx-glass-row">
                          <span>Deploy</span>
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

        {/* Interactive Asymmetric Capabilities Bento — 100% Localized */}
        <section id="features" className="lp-section lp-section-alt">
          <div className="lp-container">
            <div className="lp-section-head">
              <span className="lp-kicker">{t('lp.feat.kicker')}</span>
              <h2>{t('lp.feat.title')}</h2>
              <p>{t('lp.feat.sub')}</p>
            </div>

            <div className="lp-ix-bento">
              {/* Wide Card 1: Dual-Mode Terminal Switcher */}
              <article className="lp-ix-card lp-ix-span2">
                <div className="lp-ix-head">
                  <div>
                    <h3>{t('lp.feat.termTitle')}</h3>
                    <p>{t('lp.feat.termSub')}</p>
                  </div>
                  <div className="view-toggle" role="group" aria-label={t('lp.feat.termTitle')}>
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
                    <span>
                      {termPreviewMode === 'tmux'
                        ? t('lp.feat.termSurvives')
                        : t('lp.feat.termAutoClose')}
                    </span>
                  </div>
                  <div className="cicd-log-lines">
                    {termPreviewMode === 'tmux' ? (
                      <>
                        <div className="cicd-log-line">
                          rina_fe@pc-1-ubuntu:~/projects/sda-web$ tmux ls
                        </div>
                        <div className="cicd-log-line" style={{ color: '#56d364' }}>
                          {t('lp.feat.termTmuxMsg')}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="cicd-log-line">
                          rina_fe@pc-1-ubuntu:~/projects/sda-web$ systemctl is-active sda-agent
                        </div>
                        <div className="cicd-log-line" style={{ color: '#56d4dd' }}>
                          {t('lp.feat.termBashMsg')}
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
                    <h3>{t('lp.feat.cliTitle')}</h3>
                    <p>{t('lp.feat.cliSub')}</p>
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
                  <h3>{t('lp.feat.cicdTitle')}</h3>
                  <p>{t('lp.feat.cicdSub')}</p>
                </div>

                <div className="view-toggle" role="group" aria-label={t('lp.feat.cicdTitle')}>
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
                      ? t('lp.feat.cicdS1')
                      : cicdStageIdx === 1
                        ? t('lp.feat.cicdS2')
                        : t('lp.feat.cicdS3')}
                  </span>
                  <strong>{cicdStagePct}%</strong>
                </div>
              </article>

              {/* Card 4: Company Chat Live Group Preview */}
              <article className="lp-ix-card">
                <div className="lp-ix-head">
                  <div>
                    <h3>{t('lp.feat.chatTitle')}</h3>
                    <p>{t('lp.feat.chatSub')}</p>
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
                      <Bell size={10} aria-hidden="true" />{' '}
                      {t(CHAT_PREVIEW_MAP[chatChannel].roleKey)}
                    </span>
                    <span className="chat-time">{CHAT_PREVIEW_MAP[chatChannel].time}</span>
                  </div>
                  <p className="chat-event-body">{t(CHAT_PREVIEW_MAP[chatChannel].msgKey)}</p>
                </div>
              </article>

              {/* Card 5: Offline-First & Server Pool Summary */}
              <article className="lp-ix-card">
                <div className="lp-ix-head">
                  <div>
                    <h3>{t('lp.feat.poolTitle')}</h3>
                    <p>{t('lp.feat.poolSub')}</p>
                  </div>
                  <Lock size={18} aria-hidden="true" />
                </div>

                <div className="lp-pool-mini-list">
                  <div className="lp-pool-mini-row">
                    <span className="pc-code-tag">PC-1</span>
                    <span>Ubuntu Primary · 2/4 tmux</span>
                    <span className="status-badge status-connected">{t('common.online')}</span>
                  </div>
                  <div className="lp-pool-mini-row">
                    <span className="pc-code-tag">PC-2</span>
                    <span>Workstation GPU · 2/6 tmux</span>
                    <span className="status-badge status-connected">{t('common.online')}</span>
                  </div>
                  <div className="lp-pool-mini-row">
                    <span className="pc-code-tag">PC-3</span>
                    <span>Staging SG · QA E2E</span>
                    <span className="status-badge status-connected">{t('common.online')}</span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Interactive Architecture & RBAC Explorer — Dynamic & 10-Language */}
        <section id="architecture" className="lp-section">
          <div className="lp-container lp-arch-grid">
            <div className="lp-arch-card">
              <div className="lp-arch-card-top">
                <div>
                  <span className="lp-kicker">
                    <Layers size={12} aria-hidden="true" /> {t('lp.arch.kicker')}
                  </span>
                  <h2>{t('lp.arch.title')}</h2>
                </div>
                <div className="lp-arch-scenarios" role="group" aria-label={t('lp.arch.kicker')}>
                  {ARCH_SCENARIOS.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      className={`filter-pill ${archScenarioId === sc.id ? 'is-active' : ''}`}
                      onClick={() => {
                        setAutoFlow(false);
                        setArchScenarioId(sc.id);
                        setActiveArchId(sc.focusLayer);
                      }}
                    >
                      {t(sc.labelKey)}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`filter-pill lp-arch-play-btn ${autoFlow ? 'is-active' : ''}`}
                    onClick={() => setAutoFlow((prev) => !prev)}
                    aria-pressed={autoFlow}
                    title={t('lp.arch.autoPlay')}
                  >
                    {autoFlow ? <Pause size={11} /> : <Play size={11} />}
                    <span>{t('lp.arch.autoPlay')}</span>
                  </button>
                </div>
              </div>

              <p className="lp-arch-desc">{t('lp.arch.desc')}</p>

              <div className="lp-arch-stack" aria-label={t('lp.arch.kicker')}>
                {ARCH_LAYERS.map((layer, idx) => {
                  const isActive = activeArchId === layer.id;
                  const stepNum = `0${idx + 1}`;
                  return (
                    <div key={layer.id} className="lp-arch-stack-row">
                      <button
                        type="button"
                        className={`lp-arch-layer-btn ${isActive ? 'is-active' : ''}`}
                        onClick={() => {
                          setAutoFlow(false);
                          setActiveArchId(layer.id);
                        }}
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
                            <strong>{t(layer.titleKey)}</strong>
                          </div>
                          <span>{'subKey' in layer ? t(layer.subKey) : layer.sub}</span>
                        </div>

                        <span className="lp-arch-layer-chip">{layer.metrics[0].v}</span>
                      </button>

                      {idx < ARCH_LAYERS.length - 1 && (
                        <button
                          type="button"
                          className="lp-arch-bridge lp-arch-bridge-btn"
                          onClick={() => {
                            setAutoFlow(false);
                            const order = ['task', 'pty', 'cicd'] as const;
                            const next = order[(order.indexOf(archScenarioId) + 1) % order.length];
                            setArchScenarioId(next);
                            const nextScenario = ARCH_SCENARIOS.find((s) => s.id === next);
                            if (nextScenario) setActiveArchId(nextScenario.focusLayer);
                          }}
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
                      ? t('lp.arch.badgeClient')
                      : activeArch.id === 'hub'
                        ? t('lp.arch.badgeHub')
                        : t('lp.arch.badgeCompute')}
                  </span>
                  <code className="lp-arch-trace-line">{activeScenario.trace}</code>
                </div>
                <p>{t(activeArch.detailKey)}</p>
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
                <Shield size={12} aria-hidden="true" /> {t('lp.rbac.kicker')}
              </span>
              <h3>{t('lp.rbac.title')}</h3>

              <div className="lp-rbac-tabs" role="tablist" aria-label={t('lp.rbac.kicker')}>
                {RBAC_EXPLORER.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={activeRbacId === item.id}
                    className={`filter-pill lp-rbac-tab-btn ${activeRbacId === item.id ? 'is-active' : ''}`}
                    onClick={() => {
                      setActiveRbacId(item.id);
                      setSelectedPermIdx(0);
                    }}
                  >
                    <img
                      src={ROLE_LOGO_PATHS[item.id]}
                      alt=""
                      className="role-logo-xs"
                      aria-hidden="true"
                    />
                    <span>{tRole(item.id)}</span>
                  </button>
                ))}
              </div>

              <div className="lp-rbac-active-panel">
                <div className="lp-rbac-active-head">
                  <img
                    src={ROLE_LOGO_PATHS[activeRbac.id]}
                    alt=""
                    className="role-logo-md"
                    aria-hidden="true"
                  />
                  <div>
                    <span className={`role-badge ${activeRbac.roleClass}`}>
                      {tRole(activeRbac.id)}
                    </span>
                    <p>{t(activeRbac.summaryKey)}</p>
                  </div>
                </div>

                <p className="lp-rbac-sim-hint">{t('lp.rbac.simHint')}</p>

                <div className="lp-rbac-perms">
                  {activeRbac.perms.map((p, idx) => (
                    <button
                      key={p.labelKey}
                      type="button"
                      className={`lp-rbac-perm-row is-clickable ${selectedPermIdx === idx ? 'is-probed' : ''}`}
                      onClick={() => setSelectedPermIdx(idx)}
                    >
                      <span>{t(p.labelKey)}</span>
                      <span
                        className={`status-badge ${p.allowed ? 'status-connected' : 'status-disconnected'}`}
                      >
                        {p.allowed ? t('lp.rbac.allowed') : t('lp.rbac.restricted')}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="lp-rbac-probe-box" aria-live="polite">
                  <code>{activePermProbe.endpoint}</code>
                  <span
                    className={`status-badge ${activePermProbe.allowed ? 'status-connected' : 'status-disconnected'}`}
                  >
                    {activePermProbe.allowed ? 'HTTP 200 OK' : 'HTTP 403 RBAC_DENIED'}
                  </span>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => openPortalWithRole(activeRbac.id)}
                >
                  <span>
                    {t('lp.rbac.testPrefix')} {tRole(activeRbac.id)} {t('lp.rbac.testSuffix')}
                  </span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA Card — Balanced Layout & 10-Language */}
        <section className="lp-cta-banner-section">
          <div className="lp-container">
            <div className="lp-cta-banner">
              <div className="lp-cta-banner-copy">
                <h2>{t('lp.ctaBanner.title')}</h2>
                <p>{t('lp.ctaBanner.sub')}</p>
              </div>
              <button type="button" className="btn btn-primary btn-lg" onClick={primaryAction}>
                <span>{user ? t('lp.openPortal') : t('lp.ctaBanner.start')}</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-container lp-footer-inner">
          <div className="lp-footer-brand">
            <img
              src="/sda-brand-logo.jpg"
              alt=""
              width={22}
              height={22}
              className="brand-logo-xs"
              aria-hidden="true"
            />
            <span>© 2026 SDA — Software Development AI · Created by Muhamad Syafii</span>
          </div>
          <button type="button" className="link-btn" onClick={primaryAction}>
            {user ? t('lp.footer.portalOpen') : t('lp.footer.portalDemo')}
          </button>
        </div>
      </footer>
    </div>
  );
}
