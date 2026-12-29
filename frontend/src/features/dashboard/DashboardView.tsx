/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  Clock,
  Cpu,
  GitBranch,
  GitMerge,
  HardDrive,
  ListChecks,
  MessageSquare,
  Monitor,
  Pause,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Server,
  Sparkles,
  SquareTerminal,
  Terminal,
} from 'lucide-react';
import {
  canAccessTerminal,
  CLI_LOGO_PATHS,
  isManagerRole,
  ROLE_LOGO_PATHS,
} from '../../shared/config/constants';
import { useI18n, type TranslationKey } from '../../shared/i18n/languages';
import { useAppStore } from '../../shared/store/useAppStore';
import type { InstalledAiCliId, PcNode, TaskStatus, UserRole } from '../../shared/types';

const ORBIT_ROLE_ORDER: readonly UserRole[] = [
  'superadmin',
  'project_manager',
  'frontend',
  'backend',
  'qa',
  'admin',
  'developer',
  'viewer',
];

function getRoleOrbitVariant(role: UserRole): string {
  if (role === 'project_manager') return 'pm';
  if (role === 'qa') return 'qa';
  if (role === 'backend' || role === 'developer') return 'be';
  if (role === 'frontend') return 'fe';
  if (role === 'viewer') return 'vw';
  return 'sa';
}

function buildRoleOrbit(currentRole: UserRole) {
  const peers = ORBIT_ROLE_ORDER.filter((r) => r !== currentRole).slice(0, 4);
  return [
    { role: peers[0], size: 'sm' as const, active: false },
    { role: peers[1], size: 'md' as const, active: false },
    { role: currentRole, size: 'lg' as const, active: true },
    { role: peers[2], size: 'md' as const, active: false },
    { role: peers[3], size: 'sm' as const, active: false },
  ];
}

const TASK_STATUS_KEYS: Record<TaskStatus, TranslationKey> = {
  todo: 'taskStatus.todo',
  in_progress: 'taskStatus.in_progress',
  in_review: 'taskStatus.in_review',
  done: 'taskStatus.done',
};

function getUsageTone(percent: number): 'ok' | 'warn' | 'high' {
  if (percent >= 80) return 'high';
  if (percent >= 60) return 'warn';
  return 'ok';
}

function getToneColor(percent: number): string {
  if (percent >= 80) return 'var(--status-red)';
  if (percent >= 60) return 'var(--status-yellow)';
  return 'var(--status-green)';
}

function seedHistory(current: number, online: boolean): number[] {
  if (!online) return Array.from({ length: 14 }, () => 0);
  const points: number[] = [];
  let val = Math.max(4, Math.min(92, current - 4));
  for (let i = 0; i < 13; i += 1) {
    const wave = Math.round(Math.sin(i * 0.9) * 4 + ((i * 7) % 5) - 2);
    val = Math.max(4, Math.min(94, val + wave));
    points.push(val);
  }
  points.push(current);
  return points;
}

interface SparklineProps {
  values: number[];
  color: string;
  height?: number;
  width?: number;
  idSuffix: string;
  liveDot?: boolean;
}

function MiniSparkline({
  values,
  color,
  height = 34,
  width = 128,
  idSuffix,
  liveDot = true,
}: SparklineProps) {
  const safeValues = values.length >= 2 ? values : [0, 0];
  const max = 100;
  const stepX = (width - 6) / (safeValues.length - 1);

  const coords = safeValues.map((v, i) => {
    const x = Number((i * stepX + 2).toFixed(1));
    const y = Number(
      (height - (Math.max(0, Math.min(max, v)) / max) * (height - 8) - 4).toFixed(1)
    );
    return { x, y };
  });

  const linePath = coords
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');
  const last = coords[coords.length - 1];
  const first = coords[0];
  const areaPath = `${linePath} L ${last.x} ${height} L ${first.x} ${height} Z`;
  const gradId = `spark-grad-${idSuffix}`;

  return (
    <svg
      className="sparkline-svg"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {liveDot && last && (
        <>
          <circle cx={last.x} cy={last.y} r="5" fill={color} opacity="0.25" className="spark-dot-halo" />
          <circle cx={last.x} cy={last.y} r="2.6" fill={color} />
        </>
      )}
    </svg>
  );
}

interface RingGaugeProps {
  percent: number;
  label: string;
  size?: number;
}

function CpuRingGauge({ percent, label, size = 60 }: RingGaugeProps) {
  const stroke = 5.5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circumference - (clamped / 100) * circumference;
  const color = getToneColor(clamped);

  return (
    <div className="ring-gauge" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--ring-track)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="ring-progress"
        />
      </svg>
      <div className="ring-center">
        <strong>{clamped}%</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

export function DashboardView() {
  const { t, tRole, locale } = useI18n();
  const user = useAppStore((s) => s.user);
  const nodes = useAppStore((s) => s.nodes);
  const sessions = useAppStore((s) => s.sessions);
  const tasks = useAppStore((s) => s.tasks);
  const pipelines = useAppStore((s) => s.pipelines);
  const chatGroups = useAppStore((s) => s.chatGroups);
  const githubPullRequests = useAppStore((s) => s.githubPullRequests);
  const nodesLoading = useAppStore((s) => s.nodesLoading);

  const refreshAllData = useAppStore((s) => s.refreshAllData);
  const tickLiveMetrics = useAppStore((s) => s.tickLiveMetrics);
  const openNodeTerminal = useAppStore((s) => s.openNodeTerminal);
  const openTaskWorkspace = useAppStore((s) => s.openTaskWorkspace);
  const selectSession = useAppStore((s) => s.selectSession);
  const setActiveView = useAppStore((s) => s.setActiveView);

  const [liveEnabled, setLiveEnabled] = useState(true);
  const [lastSync, setLastSync] = useState(() => new Date().toLocaleTimeString(locale));
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'online' | 'offline'>('all');
  const [cliFilter, setCliFilter] = useState<InstalledAiCliId | 'all'>('all');
  const [cpuHistories, setCpuHistories] = useState<Record<string, number[]>>({});
  const [heroDrawer, setHeroDrawer] = useState<'none' | 'pool' | 'role'>('none');

  useEffect(() => {
    if (!liveEnabled) return;
    const id = window.setInterval(() => {
      tickLiveMetrics();
      setLastSync(new Date().toLocaleTimeString(locale));
    }, 3000);
    return () => window.clearInterval(id);
  }, [liveEnabled, locale, tickLiveMetrics]);

  useEffect(() => {
    setCpuHistories((prev) => {
      const next: Record<string, number[]> = { ...prev };
      for (const node of nodes) {
        const existing = next[node.id];
        if (!existing) {
          next[node.id] = seedHistory(node.metrics.cpuPercent, node.status === 'online');
        } else {
          next[node.id] = [...existing.slice(-13), node.metrics.cpuPercent];
        }
      }
      return next;
    });
  }, [nodes]);

  const onlineNodes = useMemo(
    () => nodes.filter((n) => n.status === 'online'),
    [nodes]
  );
  const offlineNodes = useMemo(
    () => nodes.filter((n) => n.status === 'offline'),
    [nodes]
  );
  const tmuxSessions = useMemo(
    () => sessions.filter((s) => s.mode === 'tmux'),
    [sessions]
  );
  const plainShells = useMemo(
    () => sessions.filter((s) => s.mode === 'shell'),
    [sessions]
  );
  const openTasks = useMemo(
    () => tasks.filter((t) => t.status !== 'done'),
    [tasks]
  );
  const inReviewTasks = useMemo(
    () => tasks.filter((t) => t.status === 'in_review'),
    [tasks]
  );
  const myTasks = useMemo(
    () => openTasks.filter((t) => t.assigneeUsername === user?.username),
    [openTasks, user?.username]
  );

  const avgCpu =
    onlineNodes.length > 0
      ? Math.round(
          onlineNodes.reduce((sum, n) => sum + n.metrics.cpuPercent, 0) /
            onlineNodes.length
        )
      : 0;

  const totalRamUsed = Number(
    onlineNodes.reduce((sum, n) => sum + n.metrics.ramUsedGb, 0).toFixed(1)
  );
  const totalRamCap = onlineNodes.reduce((sum, n) => sum + n.metrics.ramTotalGb, 0);

  const fleetCpuSparkline = useMemo(() => {
    if (onlineNodes.length === 0) return [0, 0, 0, 0, 0, 0];
    const len = 14;
    const avgPoints: number[] = [];
    for (let i = 0; i < len; i += 1) {
      let sum = 0;
      for (const node of onlineNodes) {
        const hist = cpuHistories[node.id];
        sum += hist?.[i] ?? node.metrics.cpuPercent;
      }
      avgPoints.push(Math.round(sum / onlineNodes.length));
    }
    return avgPoints;
  }, [onlineNodes, cpuHistories]);

  const cliInventory = useMemo(() => {
    const map = new Map<
      InstalledAiCliId,
      { id: InstalledAiCliId; name: string; count: number }
    >();
    for (const node of nodes) {
      for (const cli of node.installedClis) {
        const existing = map.get(cli.id);
        if (existing) {
          existing.count += 1;
        } else {
          map.set(cli.id, { id: cli.id, name: cli.name, count: 1 });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [nodes]);

  const filteredNodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return nodes.filter((node: PcNode) => {
      if (statusFilter !== 'all' && node.status !== statusFilter) return false;
      if (
        cliFilter !== 'all' &&
        !node.installedClis.some((cli) => cli.id === cliFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        node.name.toLowerCase().includes(q) ||
        node.hostname.toLowerCase().includes(q) ||
        node.ipAddress.toLowerCase().includes(q) ||
        node.region.toLowerCase().includes(q) ||
        node.installedClis.some((cli) => cli.name.toLowerCase().includes(q))
      );
    });
  }, [nodes, searchQuery, statusFilter, cliFilter]);

  const isViewer = !canAccessTerminal(user?.role);
  const totalSessions = tmuxSessions.length + plainShells.length;
  const tmuxRatioPct =
    totalSessions > 0 ? Math.round((tmuxSessions.length / totalSessions) * 100) : 50;
  const unreadChatCount = chatGroups.reduce((sum, g) => sum + g.unreadCount, 0);
  const doneTasksCount = tasks.filter((t) => t.status === 'done').length;
  const sprintCompletionPct =
    tasks.length > 0
      ? Math.round(
          ((doneTasksCount + inReviewTasks.length * 0.6) / tasks.length) * 100
        )
      : 79;
  const fleetEfficiencyPct =
    nodes.length > 0
      ? Math.round((onlineNodes.length / nodes.length) * 100)
      : 89;
  const tickTotal = 40;
  const activeTicks = Math.round((sprintCompletionPct / 100) * tickTotal);

  function getTickColor(index: number): string | undefined {
    if (index >= activeTicks) return undefined;
    const ratio = index / (tickTotal - 1);
    if (ratio < 0.28) return '#e55c5c';
    if (ratio < 0.58) return '#e5a44c';
    return '#34c77b';
  }

  const awaitingApprovalCount = pipelines.filter(
    (p) => p.overallStatus === 'awaiting_approval'
  ).length;
  const openPrCount = githubPullRequests.filter(
    (pr) => pr.status !== 'merged' && pr.status !== 'closed'
  ).length;

  return (
    <div className="page-scroll dash-canvas">
      <div className="page-container dash-container">
        {/* Crisp Split Command Hero with Visual Priority Spotlight */}
        <section className="dash-hero anim-rise" style={{ animationDelay: '0ms' }}>
          <div className="dash-hero-copy">
            <div className="dash-hero-badges">
              <button
                type="button"
                className={`dash-flag-btn is-pool ${heroDrawer === 'pool' ? 'is-open' : ''}`}
                onClick={() => setHeroDrawer((d) => (d === 'pool' ? 'none' : 'pool'))}
                aria-expanded={heroDrawer === 'pool'}
                title="Klik untuk melihat status cepat server PC"
              >
                <span className="pulse-dot" aria-hidden="true" />
                <span className="flag-icon-chip is-emerald" aria-hidden="true">
                  <Server size={12} />
                </span>
                <span>
                  {onlineNodes.length}/{nodes.length} PC Pool Online
                </span>
                <ChevronDown
                  size={13}
                  className={`flag-chevron ${heroDrawer === 'pool' ? 'is-open' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {user && (
                <button
                  type="button"
                  className={`dash-flag-btn is-role role-${user.role} ${heroDrawer === 'role' ? 'is-open' : ''}`}
                  onClick={() => setHeroDrawer((d) => (d === 'role' ? 'none' : 'role'))}
                  aria-expanded={heroDrawer === 'role'}
                  title="Klik untuk melihat identitas role & cakupan akses"
                >
                  <img
                    src={ROLE_LOGO_PATHS[user.role]}
                    alt=""
                    className="flag-role-logo"
                    aria-hidden="true"
                  />
                  <span>{tRole(user.role)}</span>
                  <span className="flag-sub-tag">@{user.username}</span>
                  <ChevronDown
                    size={13}
                    className={`flag-chevron ${heroDrawer === 'role' ? 'is-open' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              )}

              <button
                type="button"
                className={`dash-flag-btn is-live-pill ${liveEnabled ? 'is-active' : 'is-paused'}`}
                onClick={() => setLiveEnabled((prev) => !prev)}
                title={liveEnabled ? t('dash.live3s') : t('dash.paused')}
              >
                {liveEnabled ? <Pause size={11} /> : <Play size={11} />}
                <span>{liveEnabled ? t('dash.live3s') : t('dash.paused')}</span>
              </button>
            </div>

            {heroDrawer === 'pool' && (
              <div className="dash-flag-drawer" role="region" aria-label="Quick Server Pool Status">
                {nodes.map((node) => (
                  <button
                    key={node.id}
                    type="button"
                    className={`dash-drawer-chip ${node.status === 'online' ? 'is-online' : 'is-offline'}`}
                    disabled={node.status !== 'online' || isViewer}
                    onClick={() => void openNodeTerminal(node.id)}
                  >
                    <span
                      className={`status-dot ${node.status === 'online' ? 'status-connected' : 'status-disconnected'}`}
                      aria-hidden="true"
                    />
                    <strong>{node.code}</strong>
                    <span className="muted-mono">{node.hostname}</span>
                    <span>
                      {node.status === 'online'
                        ? `CPU ${node.metrics.cpuPercent}%`
                        : 'Offline'}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {heroDrawer === 'role' && user && (
              <div className="dash-flag-drawer is-role-drawer" role="region" aria-label="Detail Akses Role">
                <img
                  src={ROLE_LOGO_PATHS[user.role]}
                  alt=""
                  className="role-logo-md"
                  aria-hidden="true"
                />
                <div className="dash-role-drawer-copy">
                  <strong>
                    {user.displayName} · {tRole(user.role)}
                  </strong>
                  <span>
                    {user.role === 'superadmin'
                      ? t('dash.roleSuperadmin')
                      : isManagerRole(user.role)
                        ? t('dash.roleManager')
                        : isViewer
                          ? t('dash.roleViewer')
                          : t('dash.roleEngineer')}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-xs"
                  onClick={() => setActiveView(isManagerRole(user.role) ? 'users' : 'tasks')}
                >
                  {isManagerRole(user.role) ? t('nav.users') : t('nav.taskBoard')}
                </button>
              </div>
            )}

            <h1 className="dash-hero-title">{t('dash.heroTitle')}</h1>
            <p className="dash-hero-subtitle">
              {t('dash.heroSubtitle', { user: user?.displayName ?? user?.username ?? 'User' })}
            </p>

            <div className="dash-hero-cta-row">
              {user?.role === 'superadmin' ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm dash-primary-cta"
                  onClick={() => setActiveView('nodes')}
                >
                  <Plus size={14} />
                  <span>{t('dash.setupPc')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-sm dash-primary-cta"
                  onClick={() => setActiveView('tasks')}
                >
                  <ListChecks size={14} />
                  <span>{t('dash.taskBoard')} ({openTasks.length})</span>
                </button>
              )}

              {!isViewer && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setActiveView('terminal')}
                >
                  <Terminal size={13} />
                  <span>{t('nav.terminal')} ({totalSessions})</span>
                </button>
              )}

              <button
                type="button"
                className="btn btn-secondary btn-sm dash-sync-btn"
                onClick={() => {
                  setLastSync(new Date().toLocaleTimeString(locale));
                  void refreshAllData();
                }}
                disabled={nodesLoading}
                title={t('dash.sync')}
              >
                <RefreshCw size={13} className={nodesLoading ? 'spin' : ''} />
                <span>{t('dash.sync')}</span>
                <span className="dash-sync-time">{lastSync}</span>
              </button>
            </div>
          </div>

          <aside className="dash-hero-spotlight" aria-label={t('dash.priorityHub')}>
            <div className="dash-spotlight-head">
              <span className="dash-spotlight-label">{t('dash.priorityHub')}</span>
              <span className="dash-spotlight-sync">
                <Clock size={11} aria-hidden="true" />
                {lastSync}
              </span>
            </div>

            <div className="dash-priority-grid">
              <button
                type="button"
                className="dash-priority-tile is-tasks"
                onClick={() => setActiveView('tasks')}
              >
                <div className="dash-tile-top">
                  <span className="dash-tile-icon is-indigo" aria-hidden="true">
                    <ListChecks size={14} />
                  </span>
                  <span className="dash-tile-tag">{t('dash.openLabel')}</span>
                </div>
                <strong className="dash-tile-count">{openTasks.length}</strong>
                <span className="dash-tile-name">{t('dash.taskBoard')}</span>
              </button>

              <button
                type="button"
                className={`dash-priority-tile is-cicd ${awaitingApprovalCount > 0 ? 'has-attention' : ''}`}
                onClick={() => setActiveView('cicd')}
              >
                <div className="dash-tile-top">
                  <span className="dash-tile-icon is-amber" aria-hidden="true">
                    <GitBranch size={14} />
                  </span>
                  <span className="dash-tile-tag">{t('dash.approvalLabel')}</span>
                </div>
                <strong className="dash-tile-count">{awaitingApprovalCount}</strong>
                <span className="dash-tile-name">CI/CD</span>
              </button>

              <button
                type="button"
                className="dash-priority-tile is-github"
                onClick={() => setActiveView('github')}
              >
                <div className="dash-tile-top">
                  <span className="dash-tile-icon is-cyan" aria-hidden="true">
                    <GitMerge size={14} />
                  </span>
                  <span className="dash-tile-tag">{t('dash.openPrLabel')}</span>
                </div>
                <strong className="dash-tile-count">{openPrCount}</strong>
                <span className="dash-tile-name">GitHub MCP</span>
              </button>

              <button
                type="button"
                className={`dash-priority-tile is-chat ${unreadChatCount > 0 ? 'has-attention' : ''}`}
                onClick={() => setActiveView('chat')}
              >
                <div className="dash-tile-top">
                  <span className="dash-tile-icon is-purple" aria-hidden="true">
                    <MessageSquare size={14} />
                  </span>
                  <span className="dash-tile-tag">{t('dash.unreadLabel')}</span>
                </div>
                <strong className="dash-tile-count">{unreadChatCount}</strong>
                <span className="dash-tile-name">{t('nav.chat')}</span>
              </button>
            </div>
          </aside>
        </section>

        {/* Nixtio-Style Studio Bento Overview */}
        <section
          className="nx-bento-grid anim-rise"
          style={{ animationDelay: '30ms' }}
          aria-label="Ringkasan Tim, Performa & Server Pool"
        >
          {/* Left Tall Royal-Indigo Sprint & Workspace Card */}
          <article className="nx-tall-card">
            <div className="nx-tall-top">
              <div className="nx-dock-pills">
                <button
                  type="button"
                  className="nx-icon-circle"
                  onClick={() => setActiveView('tasks')}
                  title="Buka Team Task Board"
                  aria-label="Buka Team Task Board"
                >
                  <ListChecks size={15} />
                </button>
                <button
                  type="button"
                  className="nx-icon-circle"
                  onClick={() => setActiveView('cicd')}
                  title="Buka CI/CD Pipeline"
                  aria-label="Buka CI/CD Pipeline"
                >
                  <GitBranch size={15} />
                </button>
              </div>

              <button
                type="button"
                className="nx-icon-circle"
                onClick={() => setActiveView('chat')}
                title="Buka Company Chat & Progress Feed"
                aria-label="Notifikasi Company Chat"
              >
                <Bell size={16} />
                {unreadChatCount > 0 && (
                  <span className="nx-badge-dot">{unreadChatCount}</span>
                )}
              </button>
            </div>

            <div>
              <h2 className="nx-team-title">{t('dash.sprintTitle')}</h2>
              <p className="nx-team-sub">{t('dash.sprintSub')}</p>
            </div>

            <div className="nx-checklist">
              {tasks.slice(0, 4).map((t) => {
                const node = nodes.find((n) => n.id === t.nodeId);
                const isOnline = node?.status === 'online';
                const isDone = t.status === 'done';
                return (
                  <button
                    key={t.id}
                    type="button"
                    className="nx-check-row"
                    disabled={!isOnline || isViewer}
                    onClick={() => void openTaskWorkspace(t)}
                    title={
                      isOnline
                        ? `Buka ${node?.code}:${t.tmuxSessionName}`
                        : 'PC target offline'
                    }
                  >
                    <span className="nx-check-left">
                      <span className="task-code" style={{ color: '#a5b4fc' }}>
                        {t.code}
                      </span>
                      <span>
                        {t.title} ({node?.code ?? 'PC'}:{t.tmuxSessionName})
                      </span>
                    </span>
                    <span className={`nx-check-box ${isDone ? 'is-done' : ''}`}>
                      {isDone && <Check size={11} />}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="nx-folder-stack">
              <div className="nx-folder-back">
                <span>{t('dash.qaReviewCount', { count: inReviewTasks.length })}</span>
                <span>Staging PC-3</span>
              </div>
              <button
                type="button"
                className="nx-folder-front"
                onClick={() => setActiveView('tasks')}
              >
                <div>
                  <strong>{t('dash.boardProgressTitle')}</strong>
                  <div>
                    <span>
                      {t('dash.boardProgressMeta', {
                        done: doneTasksCount,
                        total: tasks.length,
                        active: openTasks.length,
                      })}
                    </span>
                  </div>
                </div>
                <Plus size={18} />
              </button>
            </div>
          </article>

          {/* Right Column: Segmented Tick Performance + Frosted Squad Folder */}
          <div className="nx-right-stack">
            <article className="nx-perf-card">
              <div className="nx-perf-head">
                <h2>{t('dash.opsTitle')}</h2>
                <p>{t('dash.opsSub')}</p>
              </div>

              <div className="nx-score-row">
                <div className="nx-hero-percent">{sprintCompletionPct},1%</div>
                <div className="nx-score-caption">
                  {t('card.scoreCaption')}
                </div>
              </div>

              <div className="nx-tick-meter" aria-hidden="true">
                {Array.from({ length: tickTotal }).map((_, idx) => {
                  const bg = getTickColor(idx);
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
                  {t('dash.opsQueue', {
                    count: pipelines.filter((p) => p.overallStatus === 'awaiting_approval').length,
                  })}
                </span>
                <div>
                  {t('dash.opsFleetOnline')}: <strong>{fleetEfficiencyPct}%</strong>
                </div>
              </div>
            </article>

            <article className="nx-glass-card">
              <div className="nx-avatar-orbit" aria-label={t('dash.squadTitle')}>
                {buildRoleOrbit(user?.role ?? 'superadmin').map((slot) => (
                  <div
                    key={slot.role}
                    className={`nx-avatar-bubble ${slot.size} ${getRoleOrbitVariant(slot.role)} ${slot.active ? 'is-current-user' : ''}`}
                    title={
                      slot.active && user
                        ? `${user.displayName} · ${tRole(slot.role)}`
                        : tRole(slot.role)
                    }
                  >
                    <img
                      src={ROLE_LOGO_PATHS[slot.role]}
                      alt={tRole(slot.role)}
                      className="nx-avatar-img"
                    />
                  </div>
                ))}
              </div>

              <div className="nx-glass-folder">
                <div className="nx-glass-head">
                  <h3>{t('dash.squadTitle')}</h3>
                  <button
                    type="button"
                    className="nx-icon-circle"
                    onClick={() => setActiveView('tasks')}
                    title={t('dash.openTaskBoard')}
                    aria-label={t('dash.openTaskBoard')}
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <div className="nx-glass-metrics">
                  <div className="nx-glass-row">
                    <span>{t('dash.pcOnlineRow')}</span>
                    <strong>
                      {onlineNodes.length} / {nodes.length} PC
                    </strong>
                  </div>
                  <div className="nx-glass-row">
                    <span>{t('dash.slotsRow')}</span>
                    <strong>{t('dash.activeCount', { count: totalSessions })}</strong>
                  </div>
                  <div className="nx-glass-row">
                    <span>{t('dash.chatUnreadRow')}</span>
                    <strong>{unreadChatCount}</strong>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Telemetry & Team KPI Strip */}
        <section className="dash-kpi-grid" aria-label={t('dash.kpiPcPool')}>
          <article className="dash-kpi-card anim-rise" style={{ animationDelay: '40ms' }}>
            <div className="dash-kpi-top">
              <span className="dash-kpi-label">{t('dash.kpiPcPool')}</span>
              <span className="dash-kpi-icon">
                <Server size={15} aria-hidden="true" />
              </span>
            </div>
            <div className="dash-kpi-main">
              <span className="dash-kpi-num">{onlineNodes.length}</span>
              <span className="dash-kpi-unit">{t('dash.kpiPcOnlineUnit', { total: nodes.length })}</span>
            </div>
            <div className="dash-node-dots" aria-label="Status tiap PC">
              {nodes.map((n) => (
                <span
                  key={n.id}
                  className={`mini-health-bar ${n.status === 'online' ? 'is-on' : 'is-off'}`}
                  title={`${n.code} (${n.name}): ${n.status.toUpperCase()}`}
                />
              ))}
            </div>
          </article>

          <article className="dash-kpi-card anim-rise" style={{ animationDelay: '80ms' }}>
            <div className="dash-kpi-top">
              <span className="dash-kpi-label">{t('dash.kpiSlots')}</span>
              <span className="dash-kpi-icon">
                <Terminal size={15} aria-hidden="true" />
              </span>
            </div>
            <div className="dash-kpi-main">
              <span className="dash-kpi-num">{totalSessions}</span>
              <span className="dash-kpi-unit">
                {tmuxSessions.length} tmux · {plainShells.length} bash
              </span>
            </div>
            <div className="split-ratio-bar" title="tmux / Plain Bash">
              <div className="split-ratio-tmux" style={{ width: `${tmuxRatioPct}%` }} />
              <div
                className="split-ratio-shell"
                style={{ width: `${100 - tmuxRatioPct}%` }}
              />
            </div>
          </article>

          <article className="dash-kpi-card anim-rise" style={{ animationDelay: '120ms' }}>
            <div className="dash-kpi-top">
              <span className="dash-kpi-label">{t('dash.kpiTasks')}</span>
              <span className="dash-kpi-icon">
                <ListChecks size={15} aria-hidden="true" />
              </span>
            </div>
            <div className="dash-kpi-main">
              <span className="dash-kpi-num">{openTasks.length}</span>
              <span className="dash-kpi-unit">
                {t('dash.kpiTasksUnit', { mine: myTasks.length, review: inReviewTasks.length })}
              </span>
            </div>
            <div className="dash-kpi-foot">
              <button
                type="button"
                className="link-btn"
                onClick={() => setActiveView('tasks')}
              >
                {t('dash.openTaskBoard')}
              </button>
            </div>
          </article>

          <article className="dash-kpi-card anim-rise" style={{ animationDelay: '160ms' }}>
            <div className="dash-kpi-top">
              <span className="dash-kpi-label">{t('dash.kpiFleetLoad')}</span>
              <span className="dash-kpi-icon">
                <Activity size={15} aria-hidden="true" />
              </span>
            </div>
            <div className="dash-kpi-spark-row">
              <div>
                <div className="dash-kpi-main">
                  <span className="dash-kpi-num">{avgCpu}%</span>
                  <span className="dash-kpi-unit">CPU</span>
                </div>
                <div className="dash-kpi-foot">
                  RAM {totalRamUsed} / {totalRamCap} GB
                </div>
              </div>
              <MiniSparkline
                values={fleetCpuSparkline}
                color={getToneColor(avgCpu)}
                width={108}
                height={38}
                idSuffix="fleet"
                liveDot={liveEnabled && onlineNodes.length > 0}
              />
            </div>
          </article>
        </section>

        {/* Filter & Discovery Toolbar */}
        <section
          className="dash-toolbar anim-rise"
          style={{ animationDelay: '260ms' }}
          aria-label="Filter PC Fleet"
        >
          <div className="dash-search-box">
            <Search size={14} aria-hidden="true" />
            <input
              type="text"
              placeholder={t('dash.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="dash-filter-pills" role="group" aria-label="Filter status PC">
            <button
              type="button"
              className={`filter-pill ${statusFilter === 'all' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              {t('common.all')} ({nodes.length})
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === 'online' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter('online')}
            >
              {t('common.online')} ({onlineNodes.length})
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === 'offline' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter('offline')}
            >
              {t('common.offline')} ({offlineNodes.length})
            </button>
          </div>

          {cliInventory.length > 0 && (
            <div className="dash-cli-filter">
              <button
                type="button"
                className={`filter-chip ${cliFilter === 'all' ? 'is-active' : ''}`}
                onClick={() => setCliFilter('all')}
              >
                {t('dash.allCli')}
              </button>
              {cliInventory.map((cli) => (
                <button
                  key={cli.id}
                  type="button"
                  className={`filter-chip ${cliFilter === cli.id ? 'is-active' : ''}`}
                  onClick={() =>
                    setCliFilter((prev) => (prev === cli.id ? 'all' : cli.id))
                  }
                >
                  <img
                    src={CLI_LOGO_PATHS[cli.id]}
                    alt=""
                    className="cli-logo-xs"
                    aria-hidden="true"
                  />
                  <span>{cli.name}</span>
                  <span className="filter-chip-count">{cli.count}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Main 2-Column Command Deck */}
        <div className="dash-deck-grid">
          <section className="dash-nodes-column" aria-label="Daftar PC Terdaftar">
            {filteredNodes.length === 0 ? (
              <div className="empty-panel">
                <Monitor size={32} aria-hidden="true" />
                <h3>
                  {nodes.length === 0
                    ? 'Belum ada PC yang di-assign ke akun Anda'
                    : 'Tidak ada PC yang cocok dengan filter'}
                </h3>
                <p>
                  {nodes.length === 0
                    ? 'Hubungi Superadmin atau Admin untuk mendapatkan akses PC terdaftar di SDA.'
                    : 'Coba reset kata kunci pencarian atau pilih filter "Semua".'}
                </p>
              </div>
            ) : (
              <div className="dash-node-grid">
                {filteredNodes.map((node, idx) => {
                  const nodeSessions = sessions.filter((s) => s.nodeId === node.id);
                  const ramPct =
                    node.metrics.ramTotalGb > 0
                      ? Math.round((node.metrics.ramUsedGb / node.metrics.ramTotalGb) * 100)
                      : 0;
                  const isOnline = node.status === 'online';
                  const nodeHistory =
                    cpuHistories[node.id] ??
                    seedHistory(node.metrics.cpuPercent, isOnline);

                  return (
                    <article
                      key={node.id}
                      className={`fleet-card anim-rise ${isOnline ? 'is-online' : 'is-offline'}`}
                      style={{ animationDelay: `${300 + idx * 70}ms` }}
                    >
                      <div className="fleet-card-accent" aria-hidden="true" />

                      <div className="fleet-card-header">
                        <div className="fleet-card-title-group">
                          <div className="fleet-card-name-row">
                            <span
                              className={
                                isOnline ? 'pulse-dot' : 'status-dot status-disconnected'
                              }
                              aria-hidden="true"
                            />
                            <span className="pc-code-tag">{node.code}</span>
                            <h2 className="fleet-card-name">{node.name}</h2>
                            <span className="conn-pill">
                              {node.connectionType.toUpperCase()}
                            </span>
                          </div>
                          <div className="fleet-card-sub">
                            <code>{node.hostname}</code> · {node.ipAddress} · {node.region}
                          </div>
                        </div>

                        <span
                          className={`status-badge ${isOnline ? 'status-connected' : 'status-disconnected'}`}
                        >
                          {isOnline ? t('common.online') : t('common.offline')}
                        </span>
                      </div>

                      <div className="fleet-telemetry-box">
                        <CpuRingGauge percent={node.metrics.cpuPercent} label="CPU" />

                        <div className="fleet-bars-col">
                          <div className="metric-item">
                            <div className="metric-label-row">
                              <span>
                                <Cpu size={11} aria-hidden="true" /> {t('card.ram')}
                              </span>
                              <strong>
                                {node.metrics.ramUsedGb}/{node.metrics.ramTotalGb} GB ({ramPct}%)
                              </strong>
                            </div>
                            <div className="meter-track">
                              <div
                                className={`meter-fill meter-animated tone-${getUsageTone(ramPct)}`}
                                style={{ width: `${ramPct}%` }}
                              />
                            </div>
                          </div>

                          <div className="metric-item">
                            <div className="metric-label-row">
                              <span>
                                <HardDrive size={11} aria-hidden="true" /> {t('card.disk')}
                              </span>
                              <strong>{node.metrics.diskUsedPercent}%</strong>
                            </div>
                            <div className="meter-track">
                              <div
                                className={`meter-fill tone-${getUsageTone(node.metrics.diskUsedPercent)}`}
                                style={{ width: `${node.metrics.diskUsedPercent}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="fleet-spark-col" title={t('card.cpuLive')}>
                          <span className="fleet-spark-label">{t('card.cpuLive')}</span>
                          <MiniSparkline
                            values={nodeHistory}
                            color={getToneColor(node.metrics.cpuPercent)}
                            width={94}
                            height={34}
                            idSuffix={node.id}
                            liveDot={isOnline && liveEnabled}
                          />
                        </div>
                      </div>

                      <div className="fleet-hw-strip">
                        <span>{node.os}</span>
                        <span>
                          {t('card.user')}: {node.targetLinuxUser}
                        </span>
                        <span>
                          tmux: {nodeSessions.filter((s) => s.mode === 'tmux').length}/
                          {node.maxTmuxSlots}
                        </span>
                        <span>
                          {t('card.tasks')}:{' '}
                          {openTasks.filter((task) => task.nodeId === node.id).length}
                        </span>
                        <span>
                          {t('card.up')}:{' '}
                          {isOnline && node.metrics.uptime !== 'Offline'
                            ? node.metrics.uptime
                            : t('common.offline')}
                        </span>
                      </div>

                      <div className="fleet-section">
                        <div className="fleet-section-head">
                          <Sparkles size={12} aria-hidden="true" />
                          <span>{t('dash.aiCliAvail', { count: node.installedClis.length })}</span>
                        </div>
                        {node.installedClis.length === 0 ? (
                          <span className="muted-text">{t('card.noCli')}</span>
                        ) : (
                          <div className="cli-chip-list">
                            {node.installedClis.map((cli) => (
                              <button
                                key={cli.id}
                                type="button"
                                className={`cli-chip cli-tone-${cli.id}`}
                                disabled={!isOnline || isViewer}
                                title={
                                  isViewer
                                    ? `${cli.name} ${cli.version} (${cli.binaryPath})`
                                    : `Launch ${cli.name} di ${node.name}`
                                }
                                onClick={() => void openNodeTerminal(node.id, 'tmux', cli.id)}
                              >
                                <img
                                  src={CLI_LOGO_PATHS[cli.id]}
                                  alt=""
                                  className="cli-logo-sm"
                                  aria-hidden="true"
                                />
                                <span>{cli.name}</span>
                                <span className="cli-ver">{cli.version}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {nodeSessions.length > 0 && (
                        <div className="fleet-section">
                          <div className="fleet-section-head">
                            <Radio size={12} aria-hidden="true" />
                            <span>{t('dash.activeSessions', { count: nodeSessions.length })}</span>
                          </div>
                          <div className="session-pill-row">
                            {nodeSessions.slice(0, 4).map((s) => (
                              <button
                                key={`${s.nodeId}:${s.mode}:${s.name}`}
                                type="button"
                                className="session-jump-pill"
                                disabled={!isOnline || isViewer}
                                onClick={() =>
                                  selectSession({
                                    nodeId: s.nodeId,
                                    mode: s.mode,
                                    name: s.name,
                                  })
                                }
                              >
                                <span className={`mode-dot mode-${s.mode}`} aria-hidden="true" />
                                <span className="jump-name">{s.name}</span>
                                <span className="jump-mode">{s.mode}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="fleet-card-footer">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={!isOnline || isViewer}
                          onClick={() => void openNodeTerminal(node.id, 'shell')}
                        >
                          <SquareTerminal size={14} />
                          <span>Plain Bash</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={!isOnline || isViewer}
                          onClick={() => void openNodeTerminal(node.id, 'tmux')}
                        >
                          <Terminal size={14} />
                          <span>{isViewer ? t('common.readOnly') : t('dash.openTmux')}</span>
                          {!isViewer && <ArrowUpRight size={13} />}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right Rail: Team Tasks + Active Sessions + AI CLI Matrix */}
          <aside className="dash-rail" aria-label="Task Tim & Radar Sesi Aktif">
            <div className="rail-card is-priority-tasks anim-rise" style={{ animationDelay: '240ms' }}>
              <div className="rail-card-head">
                <div>
                  <h3>{t('dash.railTasksTitle')}</h3>
                  <p>{t('dash.railTasksSub')}</p>
                </div>
                <button
                  type="button"
                  className="rail-link-pill"
                  onClick={() => setActiveView('tasks')}
                >
                  {t('common.all')} ({openTasks.length})
                </button>
              </div>

              {openTasks.length === 0 ? (
                <div className="rail-empty">Semua task tim sudah selesai.</div>
              ) : (
                <div className="rail-session-list">
                  {openTasks.slice(0, 4).map((task) => {
                    const node = nodes.find((n) => n.id === task.nodeId);
                    const isOnline = node?.status === 'online';
                    return (
                      <button
                        key={task.id}
                        type="button"
                        className="rail-session-item rail-task-item"
                        disabled={!isOnline || isViewer}
                        onClick={() => void openTaskWorkspace(task)}
                      >
                        <div className="rail-task-top">
                          <span className="rail-task-code-wrap">
                            <img
                              src={ROLE_LOGO_PATHS[task.targetRole]}
                              alt=""
                              className="role-logo-xs"
                              aria-hidden="true"
                            />
                            <span className="task-code">{task.code}</span>
                          </span>
                          <span className={`rail-status-tag status-${task.status}`}>
                            {t(TASK_STATUS_KEYS[task.status])}
                          </span>
                        </div>
                        <strong className="rail-task-title">{task.title}</strong>
                        <div className="rail-session-meta">
                          <span>@{task.assigneeUsername}</span>
                          <span>·</span>
                          <span>
                            {node?.code ?? 'PC'}:{task.tmuxSessionName}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rail-card anim-rise" style={{ animationDelay: '300ms' }}>
              <div className="rail-card-head">
                <div>
                  <h3>{t('dash.railSessionsTitle')}</h3>
                  <p>{t('dash.railSessionsSub')}</p>
                </div>
                <span className="count-pill">{sessions.length}</span>
              </div>

              {sessions.length === 0 ? (
                <div className="rail-empty">Belum ada sesi berjalan di fleet Anda.</div>
              ) : (
                <div className="rail-session-list">
                  {sessions.map((s) => {
                    const node = nodes.find((n) => n.id === s.nodeId);
                    const isOnline = node?.status === 'online';
                    const isAi = s.mode === 'tmux' && s.launcher !== 'shell';

                    return (
                      <button
                        key={`${s.nodeId}:${s.mode}:${s.name}`}
                        type="button"
                        className="rail-session-item"
                        disabled={!isOnline || isViewer}
                        onClick={() =>
                          selectSession({
                            nodeId: s.nodeId,
                            mode: s.mode,
                            name: s.name,
                          })
                        }
                      >
                        <div className="rail-session-top">
                          <span className="rail-session-name">
                            <img
                              src={
                                isAi
                                  ? CLI_LOGO_PATHS[s.launcher]
                                  : s.mode === 'tmux'
                                    ? '/cli/tmux.svg'
                                    : '/cli/bash.svg'
                              }
                              alt=""
                              className="rail-emblem-icon"
                              aria-hidden="true"
                            />
                            <span>{s.name}</span>
                          </span>
                          <span className={`mode-subtag mode-${s.mode}`}>
                            {s.mode === 'tmux' ? 'tmux' : 'bash'}
                          </span>
                        </div>
                        <div className="rail-session-meta">
                          <span>{node?.code ?? node?.hostname ?? s.nodeId}</span>
                          <span>·</span>
                          <span>{s.launcherLabel}</span>
                          <span>·</span>
                          <span>@{s.ownerUsername}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rail-card anim-rise" style={{ animationDelay: '410ms' }}>
              <div className="rail-card-head">
                <div>
                  <h3>{t('dash.railCliTitle')}</h3>
                  <p>{t('dash.railCliSub')}</p>
                </div>
              </div>
              <div className="rail-cli-bars">
                {cliInventory.length === 0 ? (
                  <div className="rail-empty">Belum ada AI CLI terdeteksi.</div>
                ) : (
                  cliInventory.map((cli) => {
                    const pct =
                      nodes.length > 0 ? Math.round((cli.count / nodes.length) * 100) : 0;
                    return (
                      <button
                        key={cli.id}
                        type="button"
                        className={`rail-cli-row ${cliFilter === cli.id ? 'is-selected' : ''}`}
                        onClick={() =>
                          setCliFilter((prev) => (prev === cli.id ? 'all' : cli.id))
                        }
                      >
                        <div className="rail-cli-label">
                          <span className="rail-cli-name-wrap">
                            <img
                              src={CLI_LOGO_PATHS[cli.id]}
                              alt=""
                              className="cli-logo-xs"
                              aria-hidden="true"
                            />
                            <span>{cli.name}</span>
                          </span>
                          <strong>
                            {cli.count} / {nodes.length} PC
                          </strong>
                        </div>
                        <div className="meter-track">
                          <div
                            className={`meter-fill cli-bar-${cli.id}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
