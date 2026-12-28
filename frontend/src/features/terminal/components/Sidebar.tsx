/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useState, type KeyboardEvent } from 'react';
import {
  Bot,
  Check,
  Download,
  FileText,
  LayoutDashboard,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Server,
  SquareTerminal,
  Terminal,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import { makeSessionKey, ROLE_LABELS } from '../../../shared/config/constants';
import { usePwaInstall } from '../../../shared/pwa/registerPwa';
import { useAppStore } from '../../../shared/store/useAppStore';
import type {
  ConnectionStatus,
  PortalView,
  SessionInfo,
} from '../../../shared/types';

const STATUS_LABELS: Record<ConnectionStatus, string> = {
  connected: 'Terhubung',
  connecting: 'Menyambung',
  disconnected: 'Terputus',
  idle: 'Idle',
};

export function Sidebar() {
  const user = useAppStore((s) => s.user);
  const activeView = useAppStore((s) => s.activeView);
  const nodes = useAppStore((s) => s.nodes);
  const sessions = useAppStore((s) => s.sessions);
  const sessionsLoading = useAppStore((s) => s.sessionsLoading);
  const activeSession = useAppStore((s) => s.activeSession);
  const sessionStatuses = useAppStore((s) => s.sessionStatuses);
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);

  const navigate = useAppStore((s) => s.navigate);
  const setActiveView = useAppStore((s) => s.setActiveView);
  const refreshAllData = useAppStore((s) => s.refreshAllData);
  const selectSession = useAppStore((s) => s.selectSession);
  const renameSession = useAppStore((s) => s.renameSession);
  const openCreateModal = useAppStore((s) => s.openCreateModal);
  const openCloseModal = useAppStore((s) => s.openCloseModal);
  const setSidebarOpen = useAppStore((s) => s.setSidebarOpen);
  const logout = useAppStore((s) => s.logout);
  const { canInstall, promptInstall } = usePwaInstall();

  const [nodeFilter, setNodeFilter] = useState<string>('all');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [renaming, setRenaming] = useState(false);

  const isViewer = user?.role === 'viewer';
  const isSuperadmin = user?.role === 'superadmin';
  const isAdminOrHigher = user?.role === 'superadmin' || user?.role === 'admin';

  const visibleSessions = sessions.filter((s) => {
    if (nodeFilter !== 'all' && s.nodeId !== nodeFilter) return false;
    return true;
  });

  const tmuxSessions = visibleSessions.filter((s) => s.mode === 'tmux');
  const plainShells = visibleSessions.filter((s) => s.mode === 'shell');

  function canEditSession(session: SessionInfo): boolean {
    if (!user) return false;
    return (
      user.role === 'superadmin' ||
      user.role === 'admin' ||
      (user.role === 'developer' && session.ownerUsername === user.username)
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
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  }

  function handleNav(view: PortalView) {
    setActiveView(view);
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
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
          <span
            className={`status-dot status-${status}`}
            title={STATUS_LABELS[status]}
            aria-hidden="true"
          />
          <span className="session-meta">
            <span className="session-name">{session.name}</span>
            <span className="session-sub">
              {isAi ? (
                <Bot size={10} aria-hidden="true" />
              ) : session.mode === 'shell' ? (
                <SquareTerminal size={10} aria-hidden="true" />
              ) : null}
              <span>{session.launcherLabel}</span>
              {nodeFilter === 'all' && node && (
                <>
                  <span>·</span>
                  <span className="session-node-tag">{node.hostname}</span>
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
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${sidebarOpen ? 'is-open' : 'is-collapsed'}`}
        aria-label="Navigasi dan terminal aktif SDA"
      >
        <div className="sidebar-header">
          <button
            type="button"
            className="sidebar-brand sidebar-brand-btn"
            onClick={() => navigate('landing')}
            title="SDA — Software Development AI (Ke Landing Page)"
          >
            <div className="brand-mark brand-mark-sm" aria-hidden="true">
              <Terminal size={16} />
            </div>
            <div className="sidebar-brand-text">
              <div className="sidebar-title-row">
                <span className="sidebar-title">SDA</span>
                {user && (
                  <span className={`role-badge role-${user.role}`}>
                    {ROLE_LABELS[user.role]}
                  </span>
                )}
              </div>
              <div className="sidebar-user">
                <User size={11} aria-hidden="true" />
                <span>{user?.username ?? '-'}</span>
              </div>
            </div>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={() => void refreshAllData()}
            disabled={sessionsLoading}
            title="Refresh data fleet & terminal"
            aria-label="Refresh data fleet dan terminal"
          >
            <RefreshCw size={15} className={sessionsLoading ? 'spin' : ''} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Menu utama SDA">
          <button
            type="button"
            className={`nav-item ${activeView === 'dashboard' ? 'is-active' : ''}`}
            onClick={() => handleNav('dashboard')}
          >
            <LayoutDashboard size={15} aria-hidden="true" />
            <span>Dashboard Fleet</span>
          </button>

          {!isViewer && (
            <button
              type="button"
              className={`nav-item ${activeView === 'terminal' ? 'is-active' : ''}`}
              onClick={() => handleNav('terminal')}
            >
              <Terminal size={15} aria-hidden="true" />
              <span>Terminal (tmux &amp; Bash)</span>
            </button>
          )}

          {isSuperadmin && (
            <button
              type="button"
              className={`nav-item ${activeView === 'nodes' ? 'is-active' : ''}`}
              onClick={() => handleNav('nodes')}
            >
              <Server size={15} aria-hidden="true" />
              <span>Manajemen PC</span>
            </button>
          )}

          {isAdminOrHigher && (
            <button
              type="button"
              className={`nav-item ${activeView === 'users' ? 'is-active' : ''}`}
              onClick={() => handleNav('users')}
            >
              <Users size={15} aria-hidden="true" />
              <span>Users &amp; Akses PC</span>
            </button>
          )}

          {isAdminOrHigher && (
            <button
              type="button"
              className={`nav-item ${activeView === 'audit' ? 'is-active' : ''}`}
              onClick={() => handleNav('audit')}
            >
              <FileText size={15} aria-hidden="true" />
              <span>Audit Log</span>
            </button>
          )}
        </nav>

        {!isViewer ? (
          <>
            <div className="sidebar-terminals-header">
              <div className="sidebar-terminals-title-row">
                <span className="sidebar-mini-label">
                  Terminal Aktif ({visibleSessions.length})
                </span>
                <button
                  type="button"
                  className="sidebar-add-btn"
                  onClick={() =>
                    openCreateModal(nodeFilter !== 'all' ? nodeFilter : undefined)
                  }
                  title="Buat sesi tmux / Plain Bash baru"
                  aria-label="Buat sesi terminal baru"
                >
                  <Plus size={13} />
                  <span>Baru</span>
                </button>
              </div>

              {nodes.length > 1 && (
                <select
                  className="sidebar-filter-select"
                  value={nodeFilter}
                  onChange={(e) => setNodeFilter(e.target.value)}
                  aria-label="Filter terminal berdasarkan PC"
                >
                  <option value="all">Semua PC ({nodes.length})</option>
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.status === 'online' ? '● ' : '○ '}
                      {n.hostname}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="session-list-scroll">
              <div className="sidebar-section-label">
                <span>tmux &amp; AI Agents</span>
                <span className="count-pill">{tmuxSessions.length}</span>
              </div>
              <div className="session-group" role="list">
                {tmuxSessions.length === 0 ? (
                  <div className="session-empty-inline">Tidak ada sesi tmux aktif.</div>
                ) : (
                  tmuxSessions.map(renderSessionItem)
                )}
              </div>

              <div className="sidebar-section-label">
                <span>Plain Shell (Bash)</span>
                <span className="count-pill">{plainShells.length}</span>
              </div>
              <div className="session-group" role="list">
                {plainShells.length === 0 ? (
                  <div className="session-empty-inline">Tidak ada tab Plain Bash.</div>
                ) : (
                  plainShells.map(renderSessionItem)
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="viewer-sidebar-note">
            Akun <strong>Viewer</strong> hanya dapat memantau metrik PC &amp; status sesi di
            Dashboard (read-only).
          </div>
        )}

        <div className="sidebar-footer">
          {canInstall && (
            <button
              type="button"
              className="btn btn-primary btn-sm btn-block"
              onClick={() => void promptInstall()}
            >
              <Download size={14} />
              <span>Install PWA App</span>
            </button>
          )}
          <div className="mode-indicator">
            <span className="status-dot status-connecting" aria-hidden="true" />
            <span>Dummy Data Mode</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-block logout-btn"
            onClick={() => void logout()}
          >
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
