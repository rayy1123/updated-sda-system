/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useState } from 'react';
import {
  ArrowLeftRight,
  ChevronDown,
  Download,
  FileText,
  GitBranch,
  GitMerge,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MessageSquare,
  RefreshCw,
  Server,
  Terminal,
  Users,
} from 'lucide-react';
import {
  canAccessTerminal,
  isManagerRole,
  ROLE_LABELS,
  ROLE_LOGO_PATHS,
} from '../../../shared/config/constants';
import { useI18n } from '../../../shared/i18n/languages';
import { usePwaInstall } from '../../../shared/pwa/registerPwa';
import { useAppStore } from '../../../shared/store/useAppStore';
import type { PortalView } from '../../../shared/types';

export function Sidebar() {
  const { t } = useI18n();
  const user = useAppStore((s) => s.user);
  const activeView = useAppStore((s) => s.activeView);
  const nodes = useAppStore((s) => s.nodes);
  const sessions = useAppStore((s) => s.sessions);
  const tasks = useAppStore((s) => s.tasks);
  const pipelines = useAppStore((s) => s.pipelines);
  const chatGroups = useAppStore((s) => s.chatGroups);
  const githubPullRequests = useAppStore((s) => s.githubPullRequests);
  const sessionsLoading = useAppStore((s) => s.sessionsLoading);
  const sessionStatuses = useAppStore((s) => s.sessionStatuses);
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const sidebarSide = useAppStore((s) => s.sidebarSide);
  const linuxDockOpen = useAppStore((s) => s.linuxDockOpen);
  const linuxDockSide = useAppStore((s) => s.linuxDockSide);

  const navigate = useAppStore((s) => s.navigate);
  const setActiveView = useAppStore((s) => s.setActiveView);
  const selectNode = useAppStore((s) => s.selectNode);
  const refreshAllData = useAppStore((s) => s.refreshAllData);
  const setSidebarOpen = useAppStore((s) => s.setSidebarOpen);
  const toggleLinuxDock = useAppStore((s) => s.toggleLinuxDock);
  const swapSidebars = useAppStore((s) => s.swapSidebars);
  const logout = useAppStore((s) => s.logout);
  const { canInstall, promptInstall } = usePwaInstall();

  const [roleCardOpen, setRoleCardOpen] = useState(false);

  const isViewer = !canAccessTerminal(user?.role);
  const isSuperadmin = user?.role === 'superadmin';
  const isAdminOrHigher = isManagerRole(user?.role);
  const openTasksCount = tasks.filter((t) => t.status !== 'done').length;
  const awaitingDeployCount = pipelines.filter(
    (p) => p.overallStatus === 'awaiting_approval'
  ).length;
  const openPrCount = githubPullRequests.filter(
    (pr) => pr.status !== 'merged' && pr.status !== 'closed'
  ).length;
  const totalUnreadChat = chatGroups.reduce((sum, g) => sum + g.unreadCount, 0);
  const connectedSessionsCount = Object.values(sessionStatuses).filter(
    (s) => s === 'connected'
  ).length;
  const tmuxCount = sessions.filter((s) => s.mode === 'tmux').length;
  const bashCount = sessions.filter((s) => s.mode === 'shell').length;

  function handleNav(view: PortalView) {
    setActiveView(view);
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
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
        className={`sidebar side-${sidebarSide} ${sidebarOpen ? 'is-open' : 'is-collapsed'}`}
        aria-label="Navigasi utama SDA"
      >
        <div className="sidebar-header">
          <button
            type="button"
            className="sidebar-brand sidebar-brand-btn"
            onClick={() => navigate('landing')}
            title="SDA — Software Development AI (Ke Landing Page)"
          >
            <img
              src="/sda-brand-logo.jpg"
              alt=""
              className="brand-logo-img brand-logo-sm"
              aria-hidden="true"
            />
            <div className="sidebar-brand-text">
              <div className="sidebar-title-row">
                <span className="sidebar-title">SDA</span>
                <span className="sidebar-env-tag">Workspace</span>
              </div>
              <div className="sidebar-sub-brand">Team Dev Control Hub</div>
            </div>
          </button>

          <div className="sidebar-head-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={swapSidebars}
              title={`Tukar posisi Sidebar (${sidebarSide === 'left' ? 'Kiri → Kanan' : 'Kanan → Kiri'})`}
              aria-label="Tukar sisi sidebar kiri atau kanan"
            >
              <ArrowLeftRight size={14} />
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
        </div>

        {user && (
          <div className="sidebar-identity-wrap">
            <button
              type="button"
              className={`sidebar-role-trigger role-${user.role} ${roleCardOpen ? 'is-open' : ''}`}
              onClick={() => setRoleCardOpen((v) => !v)}
              aria-expanded={roleCardOpen}
              title="Klik untuk detail akses role & Server PC"
            >
              <img
                src={ROLE_LOGO_PATHS[user.role]}
                alt=""
                className="sidebar-role-emblem"
                aria-hidden="true"
              />
              <div className="sidebar-role-meta">
                <span className="sidebar-role-name">{ROLE_LABELS[user.role]}</span>
                <span className="sidebar-role-user">
                  @{user.username} · {nodes.filter((n) => n.status === 'online').length}/{nodes.length} PC
                </span>
              </div>
              <ChevronDown
                size={14}
                className={`sidebar-role-chevron ${roleCardOpen ? 'is-open' : ''}`}
                aria-hidden="true"
              />
            </button>

            {roleCardOpen && (
              <div className="sidebar-role-popover" role="region" aria-label="Ringkasan hak akses akun">
                <div className="sidebar-popover-head">
                  <img
                    src={ROLE_LOGO_PATHS[user.role]}
                    alt=""
                    className="role-logo-sm"
                    aria-hidden="true"
                  />
                  <div className="sidebar-popover-identity">
                    <strong>{user.displayName}</strong>
                    <span>
                      {ROLE_LABELS[user.role]} · @{user.username}
                    </span>
                  </div>
                </div>

                <div className="sidebar-popover-pcs">
                  {nodes.slice(0, 4).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      className={`sidebar-pc-chip ${n.status === 'online' ? 'is-online' : 'is-offline'}`}
                      onClick={() => {
                        selectNode(n.id, true);
                        setRoleCardOpen(false);
                      }}
                      title={`${n.code} (${n.hostname}) — Klik ke terminal PC`}
                    >
                      <span
                        className={`status-dot ${n.status === 'online' ? 'status-connected' : 'status-disconnected'}`}
                        aria-hidden="true"
                      />
                      <span>{n.code}</span>
                    </button>
                  ))}
                </div>

                <div className="sidebar-popover-actions">
                  {isAdminOrHigher ? (
                    <button
                      type="button"
                      className="btn btn-secondary btn-xs"
                      onClick={() => {
                        handleNav('users');
                        setRoleCardOpen(false);
                      }}
                    >
                      {t('nav.manageRole')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-secondary btn-xs"
                      onClick={() => {
                        handleNav('tasks');
                        setRoleCardOpen(false);
                      }}
                    >
                      {t('nav.viewMyTasks')}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-xs"
                    onClick={() => void logout()}
                  >
                    {t('nav.switchAccount')}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <nav className="sidebar-nav sidebar-nav-scroll" aria-label="Menu utama SDA">
          <div className="nav-group">
            <div className="nav-group-header">
              <span>{t('nav.sectionMain')}</span>
              <span className="nav-priority-tag is-p1">{t('nav.tagCore')}</span>
            </div>

            <button
              type="button"
              className={`nav-item is-tier-primary ${activeView === 'dashboard' ? 'is-active' : ''}`}
              onClick={() => handleNav('dashboard')}
            >
              <span className="nav-icon-chip" aria-hidden="true">
                <LayoutDashboard size={15} />
              </span>
              <span className="nav-item-label">{t('nav.commandCenter')}</span>
            </button>

            <button
              type="button"
              className={`nav-item is-tier-primary ${activeView === 'tasks' ? 'is-active' : ''}`}
              onClick={() => handleNav('tasks')}
            >
              <span className="nav-icon-chip" aria-hidden="true">
                <ListChecks size={15} />
              </span>
              <span className="nav-item-label">{t('nav.taskBoard')}</span>
              {openTasksCount > 0 && (
                <span className="nav-count-pill is-accent">{openTasksCount}</span>
              )}
            </button>

            {!isViewer && (
              <button
                type="button"
                className={`nav-item is-tier-primary ${activeView === 'terminal' ? 'is-active' : ''}`}
                onClick={() => handleNav('terminal')}
              >
                <span className="nav-icon-chip" aria-hidden="true">
                  <Terminal size={15} />
                </span>
                <span className="nav-item-label">{t('nav.terminal')}</span>
                {sessions.length > 0 && (
                  <span
                    className={`nav-count-pill ${connectedSessionsCount > 0 ? 'is-live' : ''}`}
                    title={`${connectedSessionsCount} terhubung dari ${sessions.length} sesi`}
                  >
                    {sessions.length}
                  </span>
                )}
              </button>
            )}
          </div>

          <div className="nav-group">
            <div className="nav-group-header">
              <span>{t('nav.sectionDelivery')}</span>
              <span className="nav-priority-tag">{t('nav.tagFlow')}</span>
            </div>

            <button
              type="button"
              className={`nav-item is-tier-secondary ${activeView === 'cicd' ? 'is-active' : ''}`}
              onClick={() => handleNav('cicd')}
            >
              <span className="nav-icon-chip" aria-hidden="true">
                <GitBranch size={14} />
              </span>
              <span className="nav-item-label">{t('nav.cicd')}</span>
              {awaitingDeployCount > 0 && (
                <span className="nav-count-pill is-warn">{awaitingDeployCount}</span>
              )}
            </button>

            <button
              type="button"
              className={`nav-item is-tier-secondary ${activeView === 'github' ? 'is-active' : ''}`}
              onClick={() => handleNav('github')}
            >
              <span className="nav-icon-chip" aria-hidden="true">
                <GitMerge size={14} />
              </span>
              <span className="nav-item-label">{t('nav.github')}</span>
              {openPrCount > 0 && (
                <span className="nav-count-pill is-accent">{openPrCount}</span>
              )}
            </button>

            <button
              type="button"
              className={`nav-item is-tier-secondary ${activeView === 'chat' ? 'is-active' : ''}`}
              onClick={() => handleNav('chat')}
            >
              <span className="nav-icon-chip" aria-hidden="true">
                <MessageSquare size={14} />
              </span>
              <span className="nav-item-label">{t('nav.chat')}</span>
              {totalUnreadChat > 0 && (
                <span className="nav-count-pill is-accent">{totalUnreadChat}</span>
              )}
            </button>
          </div>

          {(isSuperadmin || isAdminOrHigher) && (
            <div className="nav-group is-system">
              <div className="nav-group-header">
                <span>{t('nav.sectionInfra')}</span>
                <span className="nav-priority-tag">{t('nav.tagSystem')}</span>
              </div>

              {isSuperadmin && (
                <button
                  type="button"
                  className={`nav-item is-tier-system ${activeView === 'nodes' ? 'is-active' : ''}`}
                  onClick={() => handleNav('nodes')}
                >
                  <span className="nav-icon-chip" aria-hidden="true">
                    <Server size={13} />
                  </span>
                  <span className="nav-item-label">{t('nav.nodes')}</span>
                </button>
              )}

              {isAdminOrHigher && (
                <button
                  type="button"
                  className={`nav-item is-tier-system ${activeView === 'users' ? 'is-active' : ''}`}
                  onClick={() => handleNav('users')}
                >
                  <span className="nav-icon-chip" aria-hidden="true">
                    <Users size={13} />
                  </span>
                  <span className="nav-item-label">{t('nav.users')}</span>
                </button>
              )}

              {isAdminOrHigher && (
                <button
                  type="button"
                  className={`nav-item is-tier-system ${activeView === 'audit' ? 'is-active' : ''}`}
                  onClick={() => handleNav('audit')}
                >
                  <span className="nav-icon-chip" aria-hidden="true">
                    <FileText size={13} />
                  </span>
                  <span className="nav-item-label">{t('nav.audit')}</span>
                </button>
              )}
            </div>
          )}
        </nav>

        {!isViewer ? (
          <div className="sidebar-dock-launcher">
            <div className="dock-launcher-row">
              <img src="/cli/tmux.svg" alt="" className="dock-mini-svg" aria-hidden="true" />
              <div className="dock-launcher-copy">
                <strong>{t('nav.dockTitle')}</strong>
                <span>
                  {tmuxCount} tmux · {bashCount} Bash ·{' '}
                  {linuxDockSide === 'right' ? t('common.right') : t('common.left')}
                </span>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={swapSidebars}
                title="Swap Left / Right"
                aria-label="Swap Left / Right"
              >
                <ArrowLeftRight size={13} />
              </button>
            </div>
            <button
              type="button"
              className={`btn btn-xs btn-block ${linuxDockOpen ? 'btn-secondary' : 'btn-primary'}`}
              onClick={toggleLinuxDock}
            >
              <Terminal size={12} />
              <span>
                {linuxDockOpen
                  ? t('nav.dockHideSide', {
                      side: linuxDockSide === 'right' ? t('common.right') : t('common.left'),
                    })
                  : t('nav.dockShowSide', {
                      side: linuxDockSide === 'right' ? t('common.right') : t('common.left'),
                    })}
              </span>
            </button>
          </div>
        ) : (
          <div className="viewer-sidebar-note">{t('nav.viewerNote')}</div>
        )}

        <div className="sidebar-footer">
          {canInstall && (
            <button
              type="button"
              className="btn btn-secondary btn-sm btn-block pwa-install-btn"
              onClick={() => void promptInstall()}
            >
              <Download size={14} />
              <span>{t('nav.installApp')}</span>
            </button>
          )}
          <div className="mode-indicator">
            <span className="status-dot status-connecting" aria-hidden="true" />
            <span>{t('common.dummyMode')}</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-block logout-btn"
            onClick={() => void logout()}
          >
            <LogOut size={15} />
            <span>{t('nav.logout')}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
