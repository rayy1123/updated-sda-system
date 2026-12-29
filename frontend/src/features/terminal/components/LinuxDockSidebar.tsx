/**
 * Created by Rayvanes Arrasyid
 * 28/12/2026 - rayvanesarrasyid@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useState, type KeyboardEvent } from 'react';
import {
  ArrowLeftRight,
  Check,
  Pencil,
  SquareTerminal,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import {
  canAccessTerminal,
  CLI_LOGO_PATHS,
  isEngineerRole,
  isManagerRole,
  makeSessionKey,
} from '../../../shared/config/constants';
import { useI18n, type TranslationKey } from '../../../shared/i18n/languages';
import { useAppStore } from '../../../shared/store/useAppStore';
import type { ConnectionStatus, SessionInfo } from '../../../shared/types';

const STATUS_KEYS: Record<ConnectionStatus, TranslationKey> = {
  connected: 'status.connected',
  connecting: 'status.connecting',
  disconnected: 'status.disconnected',
  idle: 'status.idle',
};

export function LinuxDockSidebar() {
  const { t } = useI18n();
  const user = useAppStore((s) => s.user);
  const activeView = useAppStore((s) => s.activeView);
  const nodes = useAppStore((s) => s.nodes);
  const selectedNodeId = useAppStore((s) => s.selectedNodeId);
  const sessions = useAppStore((s) => s.sessions);
  const activeSession = useAppStore((s) => s.activeSession);
  const sessionStatuses = useAppStore((s) => s.sessionStatuses);
  const linuxDockOpen = useAppStore((s) => s.linuxDockOpen);
  const linuxDockSide = useAppStore((s) => s.linuxDockSide);

  const selectSession = useAppStore((s) => s.selectSession);
  const renameSession = useAppStore((s) => s.renameSession);
  const openNodeTerminal = useAppStore((s) => s.openNodeTerminal);
  const openCreateModal = useAppStore((s) => s.openCreateModal);
  const openCloseModal = useAppStore((s) => s.openCloseModal);
  const setLinuxDockOpen = useAppStore((s) => s.setLinuxDockOpen);
  const swapSidebars = useAppStore((s) => s.swapSidebars);

  const [nodeFilter, setNodeFilter] = useState<string>('all');
  const [modeFilter, setModeFilter] = useState<'all' | 'tmux' | 'shell'>('all');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [renaming, setRenaming] = useState(false);

  if (!user || !canAccessTerminal(user.role)) {
    return null;
  }

  const visibleSessions = sessions.filter((s) => {
    if (nodeFilter !== 'all' && s.nodeId !== nodeFilter) return false;
    return true;
  });

  const tmuxSessions = visibleSessions.filter((s) => s.mode === 'tmux');
  const plainShells = visibleSessions.filter((s) => s.mode === 'shell');

  const quickNode =
    (nodeFilter !== 'all'
      ? nodes.find((n) => n.id === nodeFilter)
      : nodes.find((n) => n.id === selectedNodeId)) ??
    nodes.find((n) => n.status === 'online') ??
    nodes[0];

  function canEditSession(session: SessionInfo): boolean {
    if (!user) return false;
    return (
      isManagerRole(user.role) ||
      (isEngineerRole(user.role) && session.ownerUsername === user.username)
    );
  }

  function startInlineRename(session: SessionInfo) {
    const key = makeSessionKey(session.nodeId, session.mode, session.name);
    setEditingKey(key);
    setDraftName(session.name);
  }

  function cancelInlineRename() {
    setEditingKey(null);
    setDraftName('');
  }

  async function commitInlineRename(session: SessionInfo) {
    if (renaming) return;
    const trimmed = draftName.trim();
    if (!trimmed || trimmed === session.name) {
      cancelInlineRename();
      return;
    }

    setRenaming(true);
    try {
      const ok = await renameSession(
        { nodeId: session.nodeId, mode: session.mode, name: session.name },
        trimmed
      );
      if (ok) {
        cancelInlineRename();
      }
    } finally {
      setRenaming(false);
    }
  }

  function handleRenameKeyDown(
    e: KeyboardEvent<HTMLInputElement>,
    session: SessionInfo
  ) {
    if (e.key === 'Enter') {
      e.preventDefault();
      void commitInlineRename(session);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelInlineRename();
    }
  }

  function handleSelectSession(session: SessionInfo) {
    selectSession({
      nodeId: session.nodeId,
      mode: session.mode,
      name: session.name,
    });
    if (window.innerWidth < 1024) {
      setLinuxDockOpen(false);
    }
  }

  function renderSessionItem(session: SessionInfo) {
    const key = makeSessionKey(session.nodeId, session.mode, session.name);
    const status: ConnectionStatus = sessionStatuses[key] ?? 'idle';
    const isActive =
      activeView === 'terminal' &&
      activeSession?.nodeId === session.nodeId &&
      activeSession?.mode === session.mode &&
      activeSession?.name === session.name;
    const isAi = session.mode === 'tmux' && session.launcher !== 'shell';
    const node = nodes.find((n) => n.id === session.nodeId);
    const isEditing = editingKey === key;
    const editable = canEditSession(session);

    if (isEditing) {
      return (
        <div key={key} role="listitem" className="session-item is-editing">
          <input
            type="text"
            className="inline-rename-input"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onKeyDown={(e) => handleRenameKeyDown(e, session)}
            maxLength={32}
            spellCheck={false}
            autoFocus
            disabled={renaming}
            aria-label={`Ubah nama terminal ${session.name}`}
          />
          <button
            type="button"
            className="session-action-btn confirm"
            onClick={() => void commitInlineRename(session)}
            disabled={renaming}
            title="Simpan nama (Enter)"
            aria-label="Simpan nama"
          >
            <Check size={13} />
          </button>
          <button
            type="button"
            className="session-action-btn"
            onClick={cancelInlineRename}
            disabled={renaming}
            title="Batal (Esc)"
            aria-label="Batal ubah nama"
          >
            <X size={13} />
          </button>
        </div>
      );
    }

    const iconSrc = isAi
      ? CLI_LOGO_PATHS[session.launcher]
      : session.mode === 'tmux'
        ? '/cli/tmux.svg'
        : '/cli/bash.svg';

    return (
      <div
        key={key}
        role="listitem"
        className={`session-item ${isActive ? 'is-active' : ''}`}
      >
        <button
          type="button"
          className="session-select-btn"
          onClick={() => handleSelectSession(session)}
          aria-current={isActive ? 'true' : undefined}
        >
          <div className="dock-session-emblem-wrap">
            <img src={iconSrc} alt="" className="dock-session-emblem" aria-hidden="true" />
            <span
              className={`status-dot status-${status} dock-emblem-dot`}
              title={t(STATUS_KEYS[status])}
              aria-hidden="true"
            />
          </div>
          <span className="session-meta">
            <span className="session-name">{session.name}</span>
            <span className="session-sub">
              <span>{session.launcherLabel}</span>
              {nodeFilter === 'all' && node && (
                <>
                  <span>·</span>
                  <span className="session-node-tag">{node.code}</span>
                </>
              )}
            </span>
          </span>
        </button>

        <div className="session-row-actions">
          {editable && (
            <button
              type="button"
              className="session-action-btn"
              onClick={() => startInlineRename(session)}
              title={`Edit nama terminal ${session.name}`}
              aria-label={`Edit nama terminal ${session.name}`}
            >
              <Pencil size={12} />
            </button>
          )}
          <button
            type="button"
            className="session-kill-btn"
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
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {linuxDockOpen && (
        <div
          className="dock-backdrop"
          onClick={() => setLinuxDockOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`linux-dock side-${linuxDockSide} ${linuxDockOpen ? 'is-open' : 'is-collapsed'}`}
        aria-label="Panel Linux tmux dan Plain Bash"
      >
        <div className="linux-dock-header">
          <div className="linux-dock-brand">
            <img src="/cli/tmux.svg" alt="" className="dock-head-emblem" aria-hidden="true" />
            <div>
              <div className="linux-dock-title-row">
                <strong>{t('topbar.linuxBash')}</strong>
                <span className="count-pill">{visibleSessions.length}</span>
              </div>
              <span className="linux-dock-sub">
                {t('dock.subTitle', {
                  side: linuxDockSide === 'right' ? t('common.right') : t('common.left'),
                })}
              </span>
            </div>
          </div>

          <div className="linux-dock-controls">
            <button
              type="button"
              className="icon-btn"
              onClick={swapSidebars}
              title={`Pindahkan panel Linux ke sisi ${linuxDockSide === 'right' ? 'Kiri' : 'Kanan'}`}
              aria-label="Tukar sisi panel Linux dan Navigasi"
            >
              <ArrowLeftRight size={14} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setLinuxDockOpen(false)}
              title="Tutup panel Linux & Bash"
              aria-label="Tutup panel Linux"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="linux-dock-actions">
          <button
            type="button"
            className="btn btn-secondary btn-xs"
            disabled={!quickNode || quickNode.status !== 'online'}
            onClick={() => {
              if (quickNode) void openNodeTerminal(quickNode.id, 'shell');
            }}
            title={`Buka Plain Bash cepat di ${quickNode?.code ?? 'PC'}`}
          >
            <SquareTerminal size={13} />
            <span>+ Bash ({quickNode?.code ?? 'PC'})</span>
          </button>
          <button
            type="button"
            className="btn btn-primary btn-xs"
            onClick={() => openCreateModal(nodeFilter !== 'all' ? nodeFilter : undefined)}
          >
            <Terminal size={13} />
            <span>{t('dock.newTmux')}</span>
          </button>
        </div>

        <div className="sidebar-terminals-header">
          <div className="dash-filter-pills dock-mode-tabs" role="group" aria-label="Filter mode terminal">
            <button
              type="button"
              className={`filter-pill ${modeFilter === 'all' ? 'is-active' : ''}`}
              onClick={() => setModeFilter('all')}
            >
              {t('common.all')} ({visibleSessions.length})
            </button>
            <button
              type="button"
              className={`filter-pill ${modeFilter === 'tmux' ? 'is-active' : ''}`}
              onClick={() => setModeFilter('tmux')}
            >
              tmux ({tmuxSessions.length})
            </button>
            <button
              type="button"
              className={`filter-pill ${modeFilter === 'shell' ? 'is-active' : ''}`}
              onClick={() => setModeFilter('shell')}
            >
              Bash ({plainShells.length})
            </button>
          </div>

          {nodes.length > 1 && (
            <select
              className="sidebar-filter-select"
              value={nodeFilter}
              onChange={(e) => setNodeFilter(e.target.value)}
              aria-label="Filter terminal berdasarkan PC"
            >
              <option value="all">{t('dock.allPcs', { count: nodes.length })}</option>
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.status === 'online' ? '● ' : '○ '}
                  {n.code} · {n.hostname}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="session-list-scroll">
          {(modeFilter === 'all' || modeFilter === 'tmux') && (
            <>
              <div className="sidebar-section-label">
                <span className="dock-section-title">
                  <img src="/cli/tmux.svg" alt="" className="dock-mini-svg" aria-hidden="true" />
                  <span>{t('dock.tmuxAgents')}</span>
                </span>
                <span className="count-pill">{tmuxSessions.length}</span>
              </div>
              <div className="session-group" role="list">
                {tmuxSessions.length === 0 ? (
                  <div className="session-empty-inline">{t('dock.emptyTmux')}</div>
                ) : (
                  tmuxSessions.map(renderSessionItem)
                )}
              </div>
            </>
          )}

          {(modeFilter === 'all' || modeFilter === 'shell') && (
            <>
              <div className="sidebar-section-label">
                <span className="dock-section-title">
                  <img src="/cli/bash.svg" alt="" className="dock-mini-svg" aria-hidden="true" />
                  <span>{t('dock.plainShell')}</span>
                </span>
                <span className="count-pill">{plainShells.length}</span>
              </div>
              <div className="session-group" role="list">
                {plainShells.length === 0 ? (
                  <div className="session-empty-inline">{t('dock.emptyBash')}</div>
                ) : (
                  plainShells.map(renderSessionItem)
                )}
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
