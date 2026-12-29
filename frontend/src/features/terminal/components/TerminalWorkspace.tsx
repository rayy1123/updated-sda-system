/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bot,
  Folder,
  LayoutGrid,
  List,
  Plus,
  Search,
  Server,
  SquareTerminal,
  Terminal,
  Trash2,
  User,
} from 'lucide-react';
import { CLI_LOGO_PATHS, makeSessionKey } from '../../../shared/config/constants';
import { useI18n, type TranslationKey } from '../../../shared/i18n/languages';
import { useAppStore } from '../../../shared/store/useAppStore';
import type { ConnectionStatus, SessionInfo } from '../../../shared/types';
import { terminalManager } from '../engine/terminalManager';
import { MobileKeybar } from './MobileKeybar';
import { SearchBar } from './SearchBar';

const STATUS_KEYS: Record<ConnectionStatus, TranslationKey> = {
  connected: 'status.connected',
  connecting: 'status.connecting',
  disconnected: 'status.disconnected',
  idle: 'term.standby',
};

export function TerminalWorkspace() {
  const { t } = useI18n();
  const nodes = useAppStore((s) => s.nodes);
  const selectedNodeId = useAppStore((s) => s.selectedNodeId);
  const activeSession = useAppStore((s) => s.activeSession);
  const keybarOpen = useAppStore((s) => s.keybarOpen);
  const sessions = useAppStore((s) => s.sessions);
  const sessionStatuses = useAppStore((s) => s.sessionStatuses);
  const selectSession = useAppStore((s) => s.selectSession);
  const openNodeTerminal = useAppStore((s) => s.openNodeTerminal);
  const openCreateModal = useAppStore((s) => s.openCreateModal);
  const openCloseModal = useAppStore((s) => s.openCloseModal);
  const setTerminalSize = useAppStore((s) => s.setTerminalSize);

  const hostRef = useRef<HTMLDivElement | null>(null);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [nodeFilter, setNodeFilter] = useState<string>('all');

  useEffect(() => {
    const hostEl = hostRef.current;
    if (!hostEl) return;

    terminalManager.attachHost(hostEl, (size) => {
      setTerminalSize(size);
    });

    return () => {
      terminalManager.detachHost();
    };
  }, [setTerminalSize]);

  const activeFilterNode =
    nodeFilter !== 'all'
      ? (nodes.find((n) => n.id === nodeFilter) ?? null)
      : (nodes.find((n) => n.id === selectedNodeId) ??
        nodes.find((n) => n.status === 'online') ??
        null);

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sessions.filter((s) => {
      if (nodeFilter !== 'all' && s.nodeId !== nodeFilter) return false;
      if (!q) return true;
      const node = nodes.find((n) => n.id === s.nodeId);
      return (
        s.name.toLowerCase().includes(q) ||
        s.launcherLabel.toLowerCase().includes(q) ||
        s.cwd.toLowerCase().includes(q) ||
        s.ownerUsername.toLowerCase().includes(q) ||
        (node?.hostname.toLowerCase().includes(q) ?? false) ||
        (node?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [sessions, nodes, nodeFilter, searchQuery]);

  const tmuxList = useMemo(
    () => filteredSessions.filter((s) => s.mode === 'tmux'),
    [filteredSessions]
  );
  const plainBashList = useMemo(
    () => filteredSessions.filter((s) => s.mode === 'shell'),
    [filteredSessions]
  );

  function renderSessionCard(session: SessionInfo) {
    const key = makeSessionKey(session.nodeId, session.mode, session.name);
    const status: ConnectionStatus = sessionStatuses[key] ?? 'idle';
    const node = nodes.find((n) => n.id === session.nodeId);
    const isOnline = node?.status === 'online';
    const isAi = session.mode === 'tmux' && session.launcher !== 'shell';
    const accentClass = isAi
      ? 'tone-ai'
      : session.mode === 'tmux'
        ? 'tone-tmux'
        : 'tone-bash';

    return (
      <article key={key} className={`term-card ${accentClass}`}>
        <div className="term-card-bar" aria-hidden="true" />

        <div className="term-card-top">
          <div className="term-card-title-wrap">
            <img
              src={
                isAi
                  ? CLI_LOGO_PATHS[session.launcher]
                  : session.mode === 'tmux'
                    ? '/cli/tmux.svg'
                    : '/cli/bash.svg'
              }
              alt=""
              className="term-emblem-icon"
              aria-hidden="true"
            />
            <div className="term-card-heading-stack">
              <h4 className="term-card-name">{session.name}</h4>
              <span className={`mode-subtag mode-${session.mode}`}>
                {session.mode === 'tmux' ? 'tmux session' : 'plain bash'}
              </span>
            </div>
          </div>

          <div className="term-card-top-right">
            <span className={`status-badge status-${status}`}>
              <span className={`status-dot status-${status}`} aria-hidden="true" />
              {t(STATUS_KEYS[status])}
            </span>
            <button
              type="button"
              className="icon-btn danger-hover"
              onClick={() =>
                openCloseModal({
                  nodeId: session.nodeId,
                  mode: session.mode,
                  name: session.name,
                })
              }
              title={`Tutup atau hapus ${session.name}`}
              aria-label={`Tutup atau hapus ${session.name}`}
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        <div className="term-card-preview">
          <span className="term-preview-prompt">
            {isAi
              ? `${session.launcher}@${node?.hostname ?? 'node'} >`
              : `${node?.targetLinuxUser ?? 'ubuntu'}@${node?.hostname ?? 'node'}$`}
          </span>
          <span className="term-preview-cmd">
            {isAi
              ? `${session.launcherLabel} · ${session.cwd}`
              : session.mode === 'tmux'
                ? `tmux attach -t ${session.name}`
                : `bash -l (${session.cwd})`}
          </span>
        </div>

        <div className="term-card-meta">
          <span>
            <Server size={12} aria-hidden="true" />
            {node?.hostname ?? session.nodeId}
          </span>
          <span>
            {isAi ? (
              <Bot size={12} aria-hidden="true" />
            ) : session.mode === 'shell' ? (
              <SquareTerminal size={12} aria-hidden="true" />
            ) : (
              <Terminal size={12} aria-hidden="true" />
            )}
            {session.launcherLabel}
          </span>
          <span>
            <Folder size={12} aria-hidden="true" />
            {session.cwd}
          </span>
          <span>
            <User size={12} aria-hidden="true" />
            {session.ownerUsername}
          </span>
        </div>

        <div className="term-card-footer">
          <button
            type="button"
            className="btn btn-primary btn-sm btn-block"
            disabled={!isOnline}
            onClick={() =>
              selectSession({
                nodeId: session.nodeId,
                mode: session.mode,
                name: session.name,
              })
            }
          >
            <Terminal size={13} />
            <span>{isOnline ? t('term.openTerminal') : t('term.pcOffline')}</span>
            {isOnline && <ArrowUpRight size={13} />}
          </button>
        </div>
      </article>
    );
  }

  function renderSessionTable(list: SessionInfo[]) {
    return (
      <div className="term-list-card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Terminal</th>
                <th>Launcher</th>
                <th>PC / Host</th>
                <th>Directory</th>
                <th>Owner</th>
                <th>{t('audit.colStatus')}</th>
                <th>{t('audit.colAction')}</th>
              </tr>
            </thead>
            <tbody>
              {list.map((session) => {
                const key = makeSessionKey(session.nodeId, session.mode, session.name);
                const status: ConnectionStatus = sessionStatuses[key] ?? 'idle';
                const node = nodes.find((n) => n.id === session.nodeId);
                const isOnline = node?.status === 'online';
                const isAi = session.mode === 'tmux' && session.launcher !== 'shell';

                return (
                  <tr key={key}>
                    <td>
                      <div className="term-table-name">
                        <span className={`mode-pill mode-${session.mode}`}>
                          {session.mode === 'tmux' ? 'tmux' : 'bash'}
                        </span>
                        <code>{session.name}</code>
                      </div>
                    </td>
                    <td>
                      <span className={isAi ? 'ai-launcher-pill' : 'mini-tag'}>
                        {isAi && <Bot size={11} aria-hidden="true" />}
                        <span>{session.launcherLabel}</span>
                      </span>
                    </td>
                    <td className="mono-cell">{node?.hostname ?? session.nodeId}</td>
                    <td className="mono-cell">{session.cwd}</td>
                    <td className="mono-cell">{session.ownerUsername}</td>
                    <td>
                      <span className={`status-badge status-${status}`}>
                        <span className={`status-dot status-${status}`} aria-hidden="true" />
                        {t(STATUS_KEYS[status])}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={!isOnline}
                          onClick={() =>
                            selectSession({
                              nodeId: session.nodeId,
                              mode: session.mode,
                              name: session.name,
                            })
                          }
                        >
                          {t('term.openTerminal')}
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger-hover"
                          onClick={() =>
                            openCloseModal({
                              nodeId: session.nodeId,
                              mode: session.mode,
                              name: session.name,
                            })
                          }
                          title={`Tutup atau hapus ${session.name}`}
                          aria-label={`Tutup atau hapus ${session.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="terminal-view-col">
      <div className="terminal-stage">
        <SearchBar />

        {/* Dedicated DOM mount for non-React xterm.js instances */}
        <div
          ref={hostRef}
          className={`xterm-host ${activeSession ? 'is-visible' : 'is-hidden'}`}
        />

        {!activeSession && (
        <div className="term-hub-scroll">
          <div className="term-hub-container">
            {/* Hub Header */}
            <header className="term-hub-header">
              <div>
                <h1 className="term-hub-title">{t('term.hubTitle')}</h1>
                <p className="term-hub-subtitle">
                  {t('term.hubSubtitle', {
                    total: filteredSessions.length,
                    tmux: tmuxList.length,
                    bash: plainBashList.length,
                  })}
                </p>
              </div>

              <div className="term-hub-actions">
                <div className="view-toggle" role="group" aria-label="Pilih tampilan Grid atau List">
                  <button
                    type="button"
                    className={`view-toggle-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
                    onClick={() => setViewMode('grid')}
                    title="Tampilan Grid"
                  >
                    <LayoutGrid size={14} />
                    <span>Grid</span>
                  </button>
                  <button
                    type="button"
                    className={`view-toggle-btn ${viewMode === 'list' ? 'is-active' : ''}`}
                    onClick={() => setViewMode('list')}
                    title="Tampilan List"
                  >
                    <List size={14} />
                    <span>List</span>
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    openCreateModal(nodeFilter !== 'all' ? nodeFilter : undefined)
                  }
                >
                  <Plus size={14} />
                  <span>{t('topbar.newSession')}</span>
                </button>
              </div>
            </header>

            {/* Filter & Quick Launch Bar */}
            <section className="term-hub-toolbar">
              <div className="dash-search-box">
                <Search size={14} aria-hidden="true" />
                <input
                  type="text"
                  placeholder={t('term.searchPlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <select
                className="text-input term-hub-node-select"
                value={nodeFilter}
                onChange={(e) => setNodeFilter(e.target.value)}
                aria-label="Filter PC pada Terminal Hub"
              >
                <option value="all">{t('dock.allPcs', { count: nodes.length })}</option>
                {nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.status === 'online' ? '● ' : '○ '}
                    {n.code} · {n.name} ({n.hostname})
                  </option>
                ))}
              </select>
            </section>

            {/* Quick Launch AI CLIs for Active PC */}
            {activeFilterNode && activeFilterNode.status === 'online' && (
              <section className="quick-launch-strip">
                <span className="quick-launch-label">
                  {t('term.quickLaunchOn', { host: activeFilterNode.hostname })}
                </span>
                <div className="quick-launch-chips">
                  <button
                    type="button"
                    className="cli-chip cli-tone-bash"
                    onClick={() => void openNodeTerminal(activeFilterNode.id, 'shell')}
                  >
                    <img
                      src="/cli/bash.svg"
                      alt=""
                      className="cli-logo-sm"
                      aria-hidden="true"
                    />
                    <span>Plain Bash</span>
                    <span className="cli-ver">Shell</span>
                  </button>
                  {activeFilterNode.installedClis.map((cli) => (
                    <button
                      key={cli.id}
                      type="button"
                      className={`cli-chip cli-tone-${cli.id}`}
                      onClick={() =>
                        void openNodeTerminal(activeFilterNode.id, 'tmux', cli.id)
                      }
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
              </section>
            )}

            {/* Section 1: tmux & AI Agents */}
            <section className="term-hub-section" aria-labelledby="hub-tmux-heading">
              <div className="term-section-header">
                <div className="term-section-title-group">
                  <img
                    src="/cli/tmux.svg"
                    alt=""
                    className="term-section-emblem"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 id="hub-tmux-heading">
                      {t('dock.tmuxAgents')} <span className="count-pill">{tmuxList.length}</span>
                    </h2>
                    <p>{t('term.tmuxDesc')}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-xs"
                  onClick={() =>
                    openCreateModal(nodeFilter !== 'all' ? nodeFilter : undefined)
                  }
                >
                  <Plus size={12} />
                  <span>{t('term.createTmux')}</span>
                </button>
              </div>

              {tmuxList.length === 0 ? (
                <div className="term-section-empty">
                  {t('term.emptyTmuxHub')}
                </div>
              ) : viewMode === 'grid' ? (
                <div className="term-card-grid">{tmuxList.map(renderSessionCard)}</div>
              ) : (
                renderSessionTable(tmuxList)
              )}
            </section>

            {/* Section 2: Plain Shell (Bash) */}
            <section className="term-hub-section" aria-labelledby="hub-bash-heading">
              <div className="term-section-header">
                <div className="term-section-title-group">
                  <img
                    src="/cli/bash.svg"
                    alt=""
                    className="term-section-emblem"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 id="hub-bash-heading">
                      {t('dock.plainShell')}{' '}
                      <span className="count-pill">{plainBashList.length}</span>
                    </h2>
                    <p>{t('term.bashDesc')}</p>
                  </div>
                </div>
                {activeFilterNode && activeFilterNode.status === 'online' && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-xs"
                    onClick={() => void openNodeTerminal(activeFilterNode.id, 'shell')}
                  >
                    <Plus size={12} />
                    <span>{t('term.openBash')}</span>
                  </button>
                )}
              </div>

              {plainBashList.length === 0 ? (
                <div className="term-section-empty">
                  {t('term.emptyBashHub')}
                </div>
              ) : viewMode === 'grid' ? (
                <div className="term-card-grid">
                  {plainBashList.map(renderSessionCard)}
                </div>
              ) : (
                renderSessionTable(plainBashList)
              )}
            </section>
          </div>
        </div>
      )}
      </div>

      <MobileKeybar visible={Boolean(activeSession && keybarOpen)} />
    </div>
  );
}
