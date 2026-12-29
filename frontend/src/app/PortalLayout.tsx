/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useCallback, useEffect, useRef } from 'react';
import { AuditView } from '../features/audit/AuditView';
import { ChatView } from '../features/chat/ChatView';
import { CicdView } from '../features/cicd/CicdView';
import { DashboardView } from '../features/dashboard/DashboardView';
import { GitHubMcpView } from '../features/github/GitHubMcpView';
import { NodesView } from '../features/nodes/NodesView';
import { TasksView } from '../features/tasks/TasksView';
import { CloseSessionModal } from '../features/terminal/components/CloseSessionModal';
import { CreateSessionModal } from '../features/terminal/components/CreateSessionModal';
import { LinuxDockSidebar } from '../features/terminal/components/LinuxDockSidebar';
import { Sidebar } from '../features/terminal/components/Sidebar';
import { TerminalWorkspace } from '../features/terminal/components/TerminalWorkspace';
import { Topbar } from '../features/terminal/components/Topbar';
import { UsersView } from '../features/users/UsersView';
import { isManagerRole } from '../shared/config/constants';
import { useVisualViewport } from '../shared/hooks/useVisualViewport';
import { useAppStore } from '../shared/store/useAppStore';

export function PortalLayout() {
  const user = useAppStore((s) => s.user);
  const activeView = useAppStore((s) => s.activeView);
  const activeSession = useAppStore((s) => s.activeSession);
  const searchOpen = useAppStore((s) => s.searchOpen);

  const setFullscreen = useAppStore((s) => s.setFullscreen);
  const setSearchOpen = useAppStore((s) => s.setSearchOpen);
  const showToast = useAppStore((s) => s.showToast);

  const shellRef = useRef<HTMLDivElement | null>(null);

  useVisualViewport();

  useEffect(() => {
    function onFullscreenChange() {
      setFullscreen(Boolean(document.fullscreenElement));
    }

    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, [setFullscreen]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'f') {
        if (activeView !== 'terminal' || !activeSession) return;
        e.preventDefault();
        setSearchOpen(!searchOpen);
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeView, activeSession, searchOpen, setSearchOpen]);

  const handleToggleFullscreen = useCallback(() => {
    const targetEl = shellRef.current ?? document.documentElement;
    if (!document.fullscreenElement) {
      if (typeof targetEl.requestFullscreen === 'function') {
        void targetEl.requestFullscreen().catch(() => {
          showToast('Browser menolak permintaan Fullscreen.');
        });
      }
    } else if (typeof document.exitFullscreen === 'function') {
      void document.exitFullscreen().catch(() => {
        // ignore exit error
      });
    }
  }, [showToast]);

  if (!user) return null;

  return (
    <div ref={shellRef} className="app-shell">
      <Sidebar />
      <div className="workspace-main">
        <Topbar onToggleFullscreen={handleToggleFullscreen} />
        {activeView === 'dashboard' && <DashboardView />}
        {activeView === 'tasks' && <TasksView />}
        {activeView === 'cicd' && <CicdView />}
        {activeView === 'github' && <GitHubMcpView />}
        {activeView === 'chat' && <ChatView />}
        {activeView === 'terminal' && <TerminalWorkspace />}
        {activeView === 'nodes' && user.role === 'superadmin' && <NodesView />}
        {activeView === 'users' && isManagerRole(user.role) && <UsersView />}
        {activeView === 'audit' && isManagerRole(user.role) && <AuditView />}
      </div>
      <LinuxDockSidebar />
      <CreateSessionModal />
      <CloseSessionModal />
    </div>
  );
}

