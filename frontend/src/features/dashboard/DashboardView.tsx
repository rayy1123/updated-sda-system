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
  Bot,
  Clock,
  Cpu,
  HardDrive,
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
  Zap,
} from 'lucide-react';
import { ROLE_LABELS } from '../../shared/config/constants';
import { useAppStore } from '../../shared/store/useAppStore';
import type { InstalledAiCliId, PcNode } from '../../shared/types';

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
  const user = useAppStore((s) => s.user);
  const nodes = useAppStore((s) => s.nodes);
  const sessions = useAppStore((s) => s.sessions);
  const nodesLoading = useAppStore((s) => s.nodesLoading);

  const refreshAllData = useAppStore((s) => s.refreshAllData);
  const tickLiveMetrics = useAppStore((s) => s.tickLiveMetrics);
  const openNodeTerminal = useAppStore((s) => s.openNodeTerminal);
  const selectSession = useAppStore((s) => s.selectSession);
  const setActiveView = useAppStore((s) => s.setActiveView);

  const [liveEnabled, setLiveEnabled] = useState(true);
  const [lastSync, setLastSync] = useState(() => new Date().toLocaleTimeString('id-ID'));
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'online' | 'offline'>('all');
  const [cliFilter, setCliFilter] = useState<InstalledAiCliId | 'all'>('all');
  const [cpuHistories, setCpuHistories] = useState<Record<string, number[]>>({});

  useEffect(() => {
    if (!liveEnabled) return;
    const id = window.setInterval(() => {
      tickLiveMetrics();
      setLastSync(new Date().toLocaleTimeString('id-ID'));
    }, 3000);
    return () => window.clearInterval(id);
  }, [liveEnabled, tickLiveMetrics]);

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
  const aiSessions = useMemo(
    () => tmuxSessions.filter((s) => s.launcher !== 'shell'),
    [tmuxSessions]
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

  const isViewer = user?.role === 'viewer';
  const totalSessions = tmuxSessions.length + plainShells.length;
  const tmuxRatioPct =
    totalSessions > 0 ? Math.round((tmuxSessions.length / totalSessions) * 100) : 50;

  return (
    <div className="page-scroll dash-canvas">
      <div className="page-container dash-container">
        {/* Animated Command Hero Banner */}
        <section className="dash-hero anim-rise" style={{ animationDelay: '0ms' }}>
          <div className="dash-hero-glow" aria-hidden="true" />
          <div className="dash-hero-copy">
            <div className="dash-hero-badges">
              <span className="dash-pulse-pill">
                <span className="pulse-dot" aria-hidden="true" />
                <span>
                  {onlineNodes.length}/{nodes.length} PC Online
                </span>
              </span>
              {user && (
                <span className={`role-badge role-${user.role}`}>
                  {ROLE_LABELS[user.role]}
                </span>
              )}
              <span className="dash-subtle-pill">
                <Clock size={11} aria-hidden="true" />
                <span>Sync {lastSync}</span>
              </span>
            </div>

            <h1 className="dash-hero-title">SDA Command Center</h1>
            <p className="dash-hero-subtitle">
              Halo, <strong>{user?.displayName ?? user?.username}</strong>. Pantau kesehatan PC
              terdaftar secara live, kelola sesi <code>tmux</code> &amp; <code>Plain Bash</code>,
              serta luncurkan AI Coding Agent langsung dari satu layar.
            </p>
          </div>

          <div className="dash-hero-actions">
            <button
              type="button"
              className={`btn btn-secondary btn-sm ${liveEnabled ? 'is-live-btn' : ''}`}
              onClick={() => setLiveEnabled((prev) => !prev)}
              title={liveEnabled ? 'Jeda simulasi metrik live' : 'Aktifkan simulasi metrik live'}
            >
              {liveEnabled ? <Pause size={13} /> : <Play size={13} />}
              <span>{liveEnabled ? 'Live 3s' : 'Paused'}</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setLastSync(new Date().toLocaleTimeString('id-ID'));
                void refreshAllData();
              }}
              disabled={nodesLoading}
            >
              <RefreshCw size={13} className={nodesLoading ? 'spin' : ''} />
              <span>Sync</span>
            </button>

            {user?.role === 'superadmin' && (
              <button
                type="button"
                className="btn btn-primary btn-sm lp-cta-glow"
                onClick={() => setActiveView('nodes')}
              >
                <Plus size={14} />
                <span>Daftarkan PC</span>
              </button>
            )}
          </div>
        </section>

        {/* Rich Telemetry KPI Strip with Staggered Entrance */}
        <section className="dash-kpi-grid" aria-label="Ringkasan Telemetri Fleet">
          <article
            className="dash-kpi-card accent-blue anim-rise"
            style={{ animationDelay: '60ms' }}
          >
            <div className="dash-kpi-top">
              <span className="dash-kpi-label">Fleet Availability</span>
              <span className="dash-kpi-icon tone-blue">
                <Server size={15} aria-hidden="true" />
              </span>
            </div>
            <div className="dash-kpi-main">
              <span className="dash-kpi-num">{onlineNodes.length}</span>
              <span className="dash-kpi-unit">/ {nodes.length} PC Online</span>
            </div>
            <div className="dash-node-dots" aria-label="Status tiap PC">
              {nodes.map((n) => (
                <span
                  key={n.id}
                  className={`mini-health-bar ${n.status === 'online' ? 'is-on' : 'is-off'}`}
                  title={`${n.name}: ${n.status.toUpperCase()}`}
                />
              ))}
            </div>
          </article>

          <article
            className="dash-kpi-card accent-green anim-rise"
            style={{ animationDelay: '120ms' }}
          >
            <div className="dash-kpi-top">
              <span className="dash-kpi-label">Dual-Mode Terminal</span>
              <span className="dash-kpi-icon tone-green">
                <Terminal size={15} aria-hidden="true" />
              </span>
            </div>
            <div className="dash-kpi-main">
              <span className="dash-kpi-num">{totalSessions}</span>
              <span className="dash-kpi-unit">
                {tmuxSessions.length} tmux · {plainShells.length} bash
              </span>
            </div>
            <div className="split-ratio-bar" title="Perbandingan sesi tmux vs Plain Bash">
              <div className="split-ratio-tmux" style={{ width: `${tmuxRatioPct}%` }} />
              <div
                className="split-ratio-shell"
                style={{ width: `${100 - tmuxRatioPct}%` }}
              />
            </div>
          </article>

          <article
            className="dash-kpi-card accent-purple anim-rise"
            style={{ animationDelay: '180ms' }}
          >
            <div className="dash-kpi-top">
              <span className="dash-kpi-label">AI Coding Agents</span>
              <span className="dash-kpi-icon tone-purple">
                <Bot size={15} aria-hidden="true" />
              </span>
            </div>
            <div className="dash-kpi-main">
              <span className="dash-kpi-num">{aiSessions.length}</span>
              <span className="dash-kpi-unit">agent berjalan di tmux</span>
            </div>
            <div className="dash-kpi-foot">
              <Zap size={12} aria-hidden="true" />
              <span>
                {cliInventory
                  .slice(0, 3)
                  .map((c) => c.name)
                  .join(' · ') || 'Belum ada AI CLI'}
              </span>
            </div>
          </article>

          <article
            className="dash-kpi-card accent-cyan anim-rise"
            style={{ animationDelay: '240ms' }}
          >
            <div className="dash-kpi-top">
              <span className="dash-kpi-label">Beban CPU &amp; RAM Fleet</span>
              <span className="dash-kpi-icon tone-cyan">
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
              placeholder="Cari PC, hostname, IP, lokasi, atau AI CLI..."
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
              Semua ({nodes.length})
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === 'online' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter('online')}
            >
              Online ({onlineNodes.length})
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === 'offline' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter('offline')}
            >
              Offline ({offlineNodes.length})
            </button>
          </div>

          {cliInventory.length > 0 && (
            <div className="dash-cli-filter">
              <button
                type="button"
                className={`filter-chip ${cliFilter === 'all' ? 'is-active' : ''}`}
                onClick={() => setCliFilter('all')}
              >
                Semua CLI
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
                  {cli.name}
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
                          {isOnline ? 'Online' : 'Offline'}
                        </span>
                      </div>

                      <div className="fleet-telemetry-box">
                        <CpuRingGauge percent={node.metrics.cpuPercent} label="CPU" />

                        <div className="fleet-bars-col">
                          <div className="metric-item">
                            <div className="metric-label-row">
                              <span>
                                <Cpu size={11} aria-hidden="true" /> RAM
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
                                <HardDrive size={11} aria-hidden="true" /> Disk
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

                        <div className="fleet-spark-col" title="Riwayat CPU live">
                          <span className="fleet-spark-label">CPU Live</span>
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
                        <span>User: {node.targetLinuxUser}</span>
                        <span>Up: {node.metrics.uptime}</span>
                      </div>

                      <div className="fleet-section">
                        <div className="fleet-section-head">
                          <Sparkles size={12} aria-hidden="true" />
                          <span>AI CLI Tersedia ({node.installedClis.length})</span>
                        </div>
                        {node.installedClis.length === 0 ? (
                          <span className="muted-text">
                            Belum ada AI CLI terdeteksi (tersedia tmux &amp; Plain Bash)
                          </span>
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
                                <Bot size={12} aria-hidden="true" />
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
                            <span>Sesi Aktif ({nodeSessions.length})</span>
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
                          <span>{isViewer ? 'Read-Only' : 'Buka tmux'}</span>
                          {!isViewer && <ArrowUpRight size={13} />}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right Rail: Live Agents & AI CLI Matrix */}
          <aside className="dash-rail" aria-label="Radar Sesi & AI Agent Aktif">
            <div className="rail-card anim-rise" style={{ animationDelay: '340ms' }}>
              <div className="rail-card-head">
                <div>
                  <h3>Active Agents &amp; Sessions</h3>
                  <p>Lompat langsung ke sesi tmux atau Plain Bash yang berjalan</p>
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
                            {isAi ? (
                              <Bot size={13} className="rail-ai-icon" aria-hidden="true" />
                            ) : s.mode === 'shell' ? (
                              <SquareTerminal size={13} aria-hidden="true" />
                            ) : (
                              <Terminal size={13} aria-hidden="true" />
                            )}
                            <span>{s.name}</span>
                          </span>
                          <span className={`mode-pill mode-${s.mode}`}>
                            {s.mode === 'tmux' ? 'tmux' : 'bash'}
                          </span>
                        </div>
                        <div className="rail-session-meta">
                          <span>{node?.hostname ?? s.nodeId}</span>
                          <span>·</span>
                          <span>{s.launcherLabel}</span>
                          <span>·</span>
                          <span>{s.ownerUsername}</span>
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
                  <h3>Inventori AI CLI Fleet</h3>
                  <p>Klik untuk memfilter PC berdasarkan AI CLI terpasang</p>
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
                          <span>{cli.name}</span>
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
