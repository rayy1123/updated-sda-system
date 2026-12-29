/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useState, type KeyboardEvent } from 'react';
import {
  ArrowLeftRight,
  Bot,
  Check,
  Keyboard,
  LayoutGrid,
  Maximize2,
  Menu,
  Minimize2,
  Pencil,
  Plus,
  RotateCw,
  Search,
  Server,
  Terminal,
  Unplug,
  X,
} from 'lucide-react';
import {
  canAccessTerminal,
  isEngineerRole,
  isManagerRole,
  makeSessionKey,
  TERMINAL_THEME_LIST,
} from '../../../shared/config/constants';
import { LanguageSwitcher } from '../../../shared/components/LanguageSwitcher';
import { useI18n } from '../../../shared/i18n/languages';
import { useAppStore } from '../../../shared/store/useAppStore';
import type { ConnectionStatus, TerminalThemeId } from '../../../shared/types';

const VIEW_TITLE_KEYS: Record<string, Parameters<ReturnType<typeof useI18n>['t']>[0]> = {
  dashboard: 'view.dashboard',
  tasks: 'view.tasks',
  cicd: 'view.cicd',
  github: 'view.github',
  chat: 'view.chat',
  nodes: 'view.nodes',
  users: 'view.users',
  audit: 'view.audit',
};

const STATUS_KEYS: Record<ConnectionStatus, Parameters<ReturnType<typeof useI18n>['t']>[0]> = {
  connected: 'status.connected',
  connecting: 'status.connecting',
  disconnected: 'status.disconnected',
  idle: 'status.idle',
};

interface TopbarProps {
  onToggleFullscreen: () => void;
}

export function Topbar({ onToggleFullscreen }: TopbarProps) {
  const { t } = useI18n();
  const user = useAppStore((s) => s.user);
  const activeView = useAppStore((s) => s.activeView);
  const nodes = useAppStore((s) => s.nodes);
  const sessions = useAppStore((s) => s.sessions);
  const activeSession = useAppStore((s) => s.activeSession);
  const sessionStatuses = useAppStore((s) => s.sessionStatuses);
  const terminalSize = useAppStore((s) => s.terminalSize);
  const isFullscreen = useAppStore((s) => s.isFullscreen);
  const themeId = useAppStore((s) => s.themeId);
  const fontSize = useAppStore((s) => s.fontSize);
  const searchOpen = useAppStore((s) => s.searchOpen);
  const keybarOpen = useAppStore((s) => s.keybarOpen);
  const linuxDockOpen = useAppStore((s) => s.linuxDockOpen);
  const linuxDockSide = useAppStore((s) => s.linuxDockSide);

  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const toggleLinuxDock = useAppStore((s) => s.toggleLinuxDock);
  const swapSidebars = useAppStore((s) => s.swapSidebars);
  const setTheme = useAppStore((s) => s.setTheme);
  const adjustFontSize = useAppStore((s) => s.adjustFontSize);
  const resetFontSize = useAppStore((s) => s.resetFontSize);
  const setSearchOpen = useAppStore((s) => s.setSearchOpen);
  const toggleKeybar = useAppStore((s) => s.toggleKeybar);
  const openCreateModal = useAppStore((s) => s.openCreateModal);
  const showTerminalHub = useAppStore((s) => s.showTerminalHub);
  const renameSession = useAppStore((s) => s.renameSession);
  const reconnectActiveSession = useAppStore((s) => s.reconnectActiveSession);
  const detachSession = useAppStore((s) => s.detachSession);

  const [isRenaming, setIsRenaming] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [savingRename, setSavingRename] = useState(false);

  const isTerminalView = activeView === 'terminal';

  const activeNode = activeSession
    ? nodes.find((n) => n.id === activeSession.nodeId)
    : null;
  const activeSessionInfo = activeSession
    ? sessions.find(
        (s) =>
          s.nodeId === activeSession.nodeId &&
          s.mode === activeSession.mode &&
          s.name === activeSession.name
      )
    : null;

  const canRenameActive =
    Boolean(user && activeSessionInfo) &&
    (isManagerRole(user?.role) ||
      (isEngineerRole(user?.role) &&
        activeSessionInfo?.ownerUsername === user?.username));

  useEffect(() => {
    setIsRenaming(false);
    setDraftName('');
  }, [activeSession?.nodeId, activeSession?.mode, activeSession?.name]);

  const activeKey = activeSession
    ? makeSessionKey(activeSession.nodeId, activeSession.mode, activeSession.name)
    : null;
  const activeStatus: ConnectionStatus = activeKey
    ? (sessionStatuses[activeKey] ?? 'idle')
    : 'idle';

  async function commitTopbarRename() {
    if (!activeSession || savingRename) return;
    const trimmed = draftName.trim();
    if (!trimmed || trimmed === activeSession.name) {
      setIsRenaming(false);
      return;
    }
    setSavingRename(true);
    try {
      const ok = await renameSession(activeSession, trimmed);
      if (ok) {
        setIsRenaming(false);
      }
    } finally {
      setSavingRename(false);
    }
  }

  function handleRenameKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      void commitTopbarRename();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsRenaming(false);
    }
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn"
          onClick={toggleSidebar}
          title="Toggle Sidebar"
          aria-label="Toggle Sidebar"
        >
          <Menu size={17} />
        </button>

        {isTerminalView ? (
          activeSession && activeNode ? (
            <div className="topbar-session">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={showTerminalHub}
                title="Kembali ke daftar Grid/List semua terminal (sesi tetap hidup)"
              >
                <LayoutGrid size={13} />
                <span className="btn-label">{t('topbar.allTerminals')}</span>
              </button>
              <span className="topbar-node-pill">
                <Server size={12} aria-hidden="true" />
                <span>{activeNode.hostname}</span>
              </span>
              <span className={`mode-pill mode-${activeSession.mode}`}>
                {activeSession.mode === 'tmux' ? 'tmux' : 'bash'}
              </span>

              {isRenaming ? (
                <div className="topbar-rename-wrap">
                  <input
                    type="text"
                    className="topbar-rename-input"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={handleRenameKeyDown}
                    maxLength={32}
                    spellCheck={false}
                    autoFocus
                    disabled={savingRename}
                    aria-label="Ubah nama terminal aktif"
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => void commitTopbarRename()}
                    disabled={savingRename}
                    title="Simpan nama (Enter)"
                    aria-label="Simpan nama"
                  >
                    <Check size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setIsRenaming(false)}
                    disabled={savingRename}
                    title="Batal (Esc)"
                    aria-label="Batal ubah nama"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div className="topbar-name-group">
                  <span className="topbar-session-name">{activeSession.name}</span>
                  {canRenameActive && (
                    <button
                      type="button"
                      className="icon-btn topbar-edit-btn"
                      onClick={() => {
                        setDraftName(activeSession.name);
                        setIsRenaming(true);
                      }}
                      title="Edit nama terminal"
                      aria-label="Edit nama terminal"
                    >
                      <Pencil size={12} />
                    </button>
                  )}
                </div>
              )}

              {activeSessionInfo &&
                activeSessionInfo.mode === 'tmux' &&
                activeSessionInfo.launcher !== 'shell' && (
                  <span className="ai-launcher-pill">
                    <Bot size={12} aria-hidden="true" />
                    <span>{activeSessionInfo.launcherLabel}</span>
                  </span>
                )}
              <span className={`status-badge status-${activeStatus}`}>
                <span className={`status-dot status-${activeStatus}`} aria-hidden="true" />
                {t(STATUS_KEYS[activeStatus])}
              </span>
              <span className="dim-badge" title="PTY">
                {terminalSize.cols}×{terminalSize.rows}
              </span>
            </div>
          ) : (
            <span className="topbar-placeholder">
              {t('topbar.placeholder')}
            </span>
          )
        ) : (
          <span className="topbar-view-title">
            {VIEW_TITLE_KEYS[activeView] ? t(VIEW_TITLE_KEYS[activeView]) : 'Portal SDA'}
          </span>
        )}
      </div>

      <div className="topbar-right">
        {isTerminalView && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => openCreateModal(activeSession?.nodeId)}
            title="Buat sesi tmux / Plain Bash / AI Agent baru"
          >
            <Plus size={14} />
            <span className="btn-label">{t('topbar.newSession')}</span>
          </button>
        )}

        {isTerminalView && (
          <div className="font-controls" role="group" aria-label="Ukuran font terminal">
            <button
              type="button"
              className="icon-btn icon-btn-text"
              onClick={() => adjustFontSize(-1)}
              title="Perkecil font"
              aria-label="Perkecil font"
            >
              A-
            </button>
            <button
              type="button"
              className="icon-btn icon-btn-text font-readout"
              onClick={resetFontSize}
              title="Reset font ke 14px"
            >
              {fontSize}px
            </button>
            <button
              type="button"
              className="icon-btn icon-btn-text"
              onClick={() => adjustFontSize(1)}
              title="Perbesar font"
              aria-label="Perbesar font"
            >
              A+
            </button>
          </div>
        )}

        <LanguageSwitcher align="right" />

        <select
          className="theme-select"
          value={themeId}
          onChange={(e) => setTheme(e.target.value as TerminalThemeId)}
          aria-label="Pilih tema tampilan"
        >
          {TERMINAL_THEME_LIST.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.label}
            </option>
          ))}
        </select>

        {user && canAccessTerminal(user.role) && (
          <div className="topbar-dock-controls">
            <button
              type="button"
              className={`btn btn-secondary btn-sm topbar-dock-btn ${linuxDockOpen ? 'is-active' : ''}`}
              onClick={toggleLinuxDock}
              title={`Toggle panel Linux & Bash (posisi: ${linuxDockSide === 'right' ? 'Kanan' : 'Kiri'})`}
            >
              <Terminal size={13} />
              <span className="btn-label">
                {t('topbar.linuxBash')} ({sessions.length})
              </span>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={swapSidebars}
              title="Tukar sisi Sidebar Navigasi ↔ Panel Linux (Kiri / Kanan)"
              aria-label="Tukar sisi Sidebar dan Panel Linux"
            >
              <ArrowLeftRight size={14} />
            </button>
          </div>
        )}

        {isTerminalView && (
          <>
            <button
              type="button"
              className={`icon-btn ${keybarOpen ? 'is-active' : ''}`}
              onClick={toggleKeybar}
              disabled={!activeSession}
              title="Toggle tombol bantu keyboard (ESC, CTRL, TAB, panah)"
              aria-label="Toggle tombol bantu keyboard"
            >
              <Keyboard size={15} />
            </button>

            <button
              type="button"
              className={`icon-btn ${searchOpen ? 'is-active' : ''}`}
              onClick={() => setSearchOpen(!searchOpen)}
              disabled={!activeSession}
              title="Cari di terminal (Ctrl+Shift+F)"
              aria-label="Cari di terminal"
            >
              <Search size={15} />
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={reconnectActiveSession}
              disabled={!activeSession}
              title="Sambung ulang WebSocket sesi aktif"
            >
              <RotateCw size={14} />
              <span className="btn-label">{t('topbar.reconnect')}</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                if (activeSession) {
                  detachSession(activeSession);
                }
              }}
              disabled={!activeSession}
              title="Detach"
            >
              <Unplug size={14} />
              <span className="btn-label">{t('topbar.detach')}</span>
            </button>

            <button
              type="button"
              className={`btn btn-secondary btn-sm ${isFullscreen ? 'is-active' : ''}`}
              onClick={onToggleFullscreen}
              title={isFullscreen ? t('topbar.exitFullscreen') : t('topbar.fullscreen')}
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              <span className="btn-label">
                {isFullscreen ? t('topbar.exitFullscreen') : t('topbar.fullscreen')}
              </span>
            </button>
          </>
        )}
      </div>
    </header>
  );
}
