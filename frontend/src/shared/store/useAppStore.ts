/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { create } from 'zustand';
import {
  canAccessTerminal,
  isManagerRole,
  makeSessionKey,
  TERMINAL_THEMES,
} from '../config/constants';
import { ApiError, mockApi } from '../services/mockApi';
import { terminalManager } from '../../features/terminal/engine/terminalManager';
import type {
  AiCliId,
  AppRoute,
  AuditLogEntry,
  AuthUser,
  ChatGroup,
  ChatMessage,
  ConnectionStatus,
  CreateChatGroupPayload,
  CreateNodePayload,
  CreatePipelinePayload,
  CreatePullRequestPayload,
  CreateTaskPayload,
  CreateUserPayload,
  GitHubMcpConfig,
  GitHubMergeStrategy,
  GitHubPullRequest,
  GitHubRepoRule,
  LanguageId,
  PcNode,
  PcProject,
  PipelineConfig,
  PipelineRun,
  PipelineStageId,
  PortalView,
  SdaUser,
  SendChatMessagePayload,
  SessionInfo,
  SessionRef,
  TeamTask,
  TerminalMode,
  TerminalSize,
  TerminalThemeId,
  UpdateTaskPayload,
  UserRole,
} from '../types';

const STORAGE_THEME_KEY = 'sda.ui.theme';
const STORAGE_LANG_KEY = 'sda.ui.language';
const STORAGE_FONT_KEY = 'sda.ui.fontSize';
const STORAGE_NAV_SIDE_KEY = 'sda.ui.sidebarSide';
const STORAGE_DOCK_OPEN_KEY = 'sda.ui.linuxDockOpen';
const MIN_FONT_SIZE = 11;
const MAX_FONT_SIZE = 22;

const SUPPORTED_LANGUAGES: readonly LanguageId[] = [
  'id',
  'en',
  'jp',
  'kr',
  'zh',
  'de',
  'fr',
  'es',
  'pt',
  'ar',
];

function loadInitialLanguage(): LanguageId {
  try {
    const saved = window.localStorage.getItem(STORAGE_LANG_KEY) as LanguageId | null;
    if (saved && SUPPORTED_LANGUAGES.includes(saved)) {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'id';
}

function applyLanguageToDocument(lang: LanguageId) {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang === 'jp' ? 'ja' : lang === 'kr' ? 'ko' : lang;
  }
}

function loadInitialSidebarSide(): 'left' | 'right' {
  try {
    const saved = window.localStorage.getItem(STORAGE_NAV_SIDE_KEY);
    if (saved === 'right') return 'right';
  } catch {
    // ignore
  }
  return 'left';
}

function loadInitialDockOpen(): boolean {
  try {
    const saved = window.localStorage.getItem(STORAGE_DOCK_OPEN_KEY);
    if (saved === 'true') return true;
    if (saved === 'false') return false;
  } catch {
    // ignore
  }
  return typeof window !== 'undefined' ? window.innerWidth >= 1220 : true;
}

function loadInitialTheme(): TerminalThemeId {
  try {
    const saved = window.localStorage.getItem(STORAGE_THEME_KEY) as TerminalThemeId | null;
    if (saved && saved in TERMINAL_THEMES) {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'github-dark';
}

function loadInitialFontSize(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_FONT_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 14;
    if (Number.isFinite(parsed) && parsed >= MIN_FONT_SIZE && parsed <= MAX_FONT_SIZE) {
      return parsed;
    }
  } catch {
    // ignore
  }
  return 14;
}

function applyThemeToDocument(themeId: TerminalThemeId): void {
  const preset = TERMINAL_THEMES[themeId];
  document.documentElement.setAttribute('data-theme', preset.uiMode);
  document.documentElement.setAttribute('data-theme-preset', themeId);
  terminalManager.setTheme(themeId);
}

function parseRouteFromPathname(pathname: string): AppRoute {
  if (pathname.startsWith('/portal')) return 'portal';
  if (pathname.startsWith('/login')) return 'login';
  return 'landing';
}

function pushPath(route: AppRoute): void {
  const targetPath =
    route === 'portal' ? '/portal' : route === 'login' ? '/login' : '/';
  if (window.location.pathname !== targetPath) {
    window.history.pushState({}, '', targetPath);
  }
}

interface AppState {
  route: AppRoute;
  user: AuthUser | null;
  authLoading: boolean;
  activeView: PortalView;

  nodes: PcNode[];
  projects: PcProject[];
  nodesLoading: boolean;
  selectedNodeId: string | null;

  sessions: SessionInfo[];
  sessionsLoading: boolean;
  activeSession: SessionRef | null;
  sessionStatuses: Record<string, ConnectionStatus>;
  terminalSize: TerminalSize;

  users: SdaUser[];
  usersLoading: boolean;
  teamRoster: SdaUser[];
  tasks: TeamTask[];
  tasksLoading: boolean;
  pipelines: PipelineRun[];
  pipelineConfig: PipelineConfig | null;
  pipelinesLoading: boolean;
  chatGroups: ChatGroup[];
  chatMessages: ChatMessage[];
  activeChatGroupId: string | null;
  chatLoading: boolean;
  githubConfig: GitHubMcpConfig | null;
  githubRepos: GitHubRepoRule[];
  githubPullRequests: GitHubPullRequest[];
  githubLoading: boolean;
  auditLogs: AuditLogEntry[];
  auditLoading: boolean;

  sidebarOpen: boolean;
  sidebarSide: 'left' | 'right';
  linuxDockOpen: boolean;
  linuxDockSide: 'left' | 'right';
  isFullscreen: boolean;
  themeId: TerminalThemeId;
  language: LanguageId;
  fontSize: number;
  searchOpen: boolean;
  keybarOpen: boolean;
  createModalOpen: boolean;
  createModalNodeId: string | null;
  closeModalTarget: SessionRef | null;
  toast: string | null;

  initApp: () => Promise<void>;
  syncRouteFromBrowser: () => void;
  navigate: (route: AppRoute) => void;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setActiveView: (view: PortalView) => void;

  refreshAllData: () => Promise<void>;
  tickLiveMetrics: () => void;
  selectNode: (nodeId: string, switchToTerminal?: boolean) => void;
  openNodeTerminal: (
    nodeId: string,
    mode?: TerminalMode,
    preferredLauncher?: AiCliId
  ) => Promise<void>;

  createNode: (payload: CreateNodePayload) => Promise<PcNode>;
  createProject: (
    nodeId: string,
    name: string,
    path?: string,
    branch?: string
  ) => Promise<PcProject>;
  rescanNodeClis: (nodeId: string) => Promise<void>;
  toggleNodeStatus: (nodeId: string) => Promise<void>;
  deleteNode: (nodeId: string) => Promise<void>;

  createAndOpenSession: (
    nodeId: string,
    mode: TerminalMode,
    name: string,
    launcher: AiCliId,
    cwd: string,
    startupCommand?: string,
    ownerUsername?: string
  ) => Promise<void>;
  provisionTmuxSlot: (
    nodeId: string,
    name: string,
    launcher: AiCliId,
    cwd: string,
    ownerUsername?: string
  ) => Promise<void>;
  openTaskWorkspace: (task: TeamTask) => Promise<void>;
  selectSession: (ref: SessionRef) => void;
  showTerminalHub: () => void;
  reconnectActiveSession: () => void;
  detachSession: (ref: SessionRef) => void;
  killSession: (ref: SessionRef) => Promise<void>;
  renameSession: (ref: SessionRef, newName: string) => Promise<boolean>;
  setSessionStatus: (sessionKey: string, status: ConnectionStatus) => void;
  setTerminalSize: (size: TerminalSize) => void;

  refreshTasks: () => Promise<void>;
  createTask: (payload: CreateTaskPayload) => Promise<TeamTask>;
  updateTask: (taskId: string, updates: UpdateTaskPayload) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;

  refreshPipelines: () => Promise<void>;
  triggerPipeline: (payload: CreatePipelinePayload) => Promise<PipelineRun>;
  advancePipelineStage: (pipelineId: string, stageId: PipelineStageId) => Promise<void>;
  rollbackPipeline: (pipelineId: string) => Promise<void>;
  updatePipelineConfig: (updates: Partial<PipelineConfig>) => Promise<void>;

  refreshChat: (groupId?: string) => Promise<void>;
  selectChatGroup: (groupId: string) => Promise<void>;
  createChatGroup: (payload: CreateChatGroupPayload) => Promise<ChatGroup>;
  sendChatMessage: (payload: SendChatMessagePayload) => Promise<void>;

  refreshGitHub: () => Promise<void>;
  updateGitHubConfig: (updates: Partial<GitHubMcpConfig>) => Promise<void>;
  saveGitHubRepoRule: (payload: {
    id?: string;
    projectId: string;
    repoFullName?: string;
    baseBranch: string;
    enabled: boolean;
    requirePrReview: boolean;
    allowDirectPush: boolean;
    mergeStrategy: GitHubMergeStrategy;
  }) => Promise<void>;
  createPullRequest: (payload: CreatePullRequestPayload) => Promise<GitHubPullRequest>;
  approvePullRequest: (prId: string) => Promise<void>;
  mergePullRequest: (prId: string, strategy?: GitHubMergeStrategy) => Promise<void>;

  refreshUsers: () => Promise<void>;
  createUser: (payload: CreateUserPayload) => Promise<void>;
  updateUserAssignment: (
    userId: string,
    updates: { role?: UserRole; active?: boolean; assignedNodeIds?: string[] }
  ) => Promise<void>;
  refreshAuditLogs: () => Promise<void>;

  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setLinuxDockOpen: (open: boolean) => void;
  toggleLinuxDock: () => void;
  swapSidebars: () => void;
  setFullscreen: (active: boolean) => void;
  setTheme: (themeId: TerminalThemeId) => void;
  setLanguage: (language: LanguageId) => void;
  adjustFontSize: (delta: number) => void;
  resetFontSize: () => void;
  setSearchOpen: (open: boolean) => void;
  toggleKeybar: () => void;
  openCreateModal: (nodeId?: string) => void;
  closeCreateModal: () => void;
  openCloseModal: (ref: SessionRef) => void;
  closeCloseModal: () => void;
  showToast: (message: string) => void;
}

let toastTimer: number | null = null;

export const useAppStore = create<AppState>((set, get) => ({
  route: parseRouteFromPathname(window.location.pathname),
  user: null,
  authLoading: true,
  activeView: 'dashboard',

  nodes: [],
  projects: [],
  nodesLoading: false,
  selectedNodeId: null,

  sessions: [],
  sessionsLoading: false,
  activeSession: null,
  sessionStatuses: {},
  terminalSize: { cols: 80, rows: 24 },

  users: [],
  usersLoading: false,
  teamRoster: [],
  tasks: [],
  tasksLoading: false,
  pipelines: [],
  pipelineConfig: null,
  pipelinesLoading: false,
  chatGroups: [],
  chatMessages: [],
  activeChatGroupId: null,
  chatLoading: false,
  githubConfig: null,
  githubRepos: [],
  githubPullRequests: [],
  githubLoading: false,
  auditLogs: [],
  auditLoading: false,

  sidebarOpen: true,
  sidebarSide: loadInitialSidebarSide(),
  linuxDockOpen: loadInitialDockOpen(),
  linuxDockSide: loadInitialSidebarSide() === 'left' ? 'right' : 'left',
  isFullscreen: false,
  themeId: loadInitialTheme(),
  language: loadInitialLanguage(),
  fontSize: loadInitialFontSize(),
  searchOpen: false,
  keybarOpen: typeof window !== 'undefined' ? window.innerWidth < 900 : false,
  createModalOpen: false,
  createModalNodeId: null,
  closeModalTarget: null,
  toast: null,

  initApp: async () => {
    applyThemeToDocument(get().themeId);
    applyLanguageToDocument(get().language);
    terminalManager.setFontSize(get().fontSize);

    const requestedRoute = parseRouteFromPathname(window.location.pathname);
    set({ authLoading: true });
    const minBootDelay = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 680);
    });
    try {
      const [user] = await Promise.all([mockApi.getMe(), minBootDelay]);
      if (user) {
        const nextRoute: AppRoute = requestedRoute === 'login' ? 'portal' : requestedRoute;
        pushPath(nextRoute);
        set({ user, route: nextRoute, authLoading: false });
        await get().refreshAllData();
      } else {
        const nextRoute: AppRoute = requestedRoute === 'portal' ? 'login' : requestedRoute;
        pushPath(nextRoute);
        set({ user: null, route: nextRoute, authLoading: false });
      }
    } catch {
      set({ user: null, route: 'landing', authLoading: false });
    }
  },

  syncRouteFromBrowser: () => {
    const requested = parseRouteFromPathname(window.location.pathname);
    const user = get().user;
    if (requested === 'portal' && !user) {
      pushPath('login');
      set({ route: 'login' });
      return;
    }
    if (requested === 'login' && user) {
      pushPath('portal');
      set({ route: 'portal' });
      return;
    }
    set({ route: requested });
  },

  navigate: (route: AppRoute) => {
    const user = get().user;
    if (route === 'portal' && !user) {
      pushPath('login');
      set({ route: 'login' });
      return;
    }
    if (route === 'login' && user) {
      pushPath('portal');
      set({ route: 'portal' });
      return;
    }
    pushPath(route);
    set({ route });
    if (route === 'portal' && get().activeView === 'terminal') {
      window.setTimeout(() => terminalManager.fitActive(), 120);
    }
  },

  login: async (username: string, password: string) => {
    const user = await mockApi.login(username, password);
    pushPath('portal');
    set({ user, route: 'portal', activeView: 'dashboard', activeSession: null });
    await get().refreshAllData();
    get().showToast(`Selamat datang di Portal SDA, ${user.displayName}`);
  },

  logout: async () => {
    terminalManager.disposeAll();
    await mockApi.logout();
    pushPath('landing');
    set({
      user: null,
      route: 'landing',
      activeView: 'dashboard',
      nodes: [],
      projects: [],
      selectedNodeId: null,
      sessions: [],
      activeSession: null,
      sessionStatuses: {},
      users: [],
      teamRoster: [],
      tasks: [],
      pipelines: [],
      pipelineConfig: null,
      chatGroups: [],
      chatMessages: [],
      activeChatGroupId: null,
      githubConfig: null,
      githubRepos: [],
      githubPullRequests: [],
      auditLogs: [],
      createModalOpen: false,
      createModalNodeId: null,
      closeModalTarget: null,
      searchOpen: false,
    });
  },

  setActiveView: (view: PortalView) => {
    const user = get().user;
    if (!user) return;
    if (view === 'terminal' && !canAccessTerminal(user.role)) {
      get().showToast('Role Viewer hanya memiliki akses read-only ke Dashboard.');
      return;
    }
    if (view === 'nodes' && user.role !== 'superadmin') {
      get().showToast('Menu Setup PC & tmux hanya untuk Superadmin.');
      return;
    }
    if ((view === 'users' || view === 'audit') && !isManagerRole(user.role)) {
      get().showToast('Menu ini hanya untuk Superadmin, Project Manager, & Admin.');
      return;
    }

    set({ activeView: view });
    if (view === 'terminal') {
      window.setTimeout(() => terminalManager.fitActive(), 120);
    } else if (view === 'tasks') {
      void get().refreshTasks();
    } else if (view === 'cicd') {
      void get().refreshPipelines();
    } else if (view === 'chat') {
      void get().refreshChat();
    } else if (view === 'github') {
      void get().refreshGitHub();
    } else if (view === 'users') {
      void get().refreshUsers();
    } else if (view === 'audit') {
      void get().refreshAuditLogs();
    }
  },

  refreshAllData: async () => {
    const user = get().user;
    if (!user) return;

    set({
      nodesLoading: true,
      sessionsLoading: true,
      tasksLoading: true,
      pipelinesLoading: true,
    });
    try {
      const [nodes, projects, sessions, tasks, teamRoster, pipelines, pipelineConfig, chatGroups, ghState] =
        await Promise.all([
          mockApi.listNodes(),
          mockApi.listProjects(),
          mockApi.listSessions(),
          mockApi.listTasks(),
          mockApi.listTeamRoster(),
          mockApi.listPipelines(),
          mockApi.getPipelineConfig(),
          mockApi.listChatGroups(),
          mockApi.getGitHubState(),
        ]);

      const currentSelected = get().selectedNodeId;
      const validSelected =
        currentSelected && nodes.some((n) => n.id === currentSelected)
          ? currentSelected
          : (nodes.find((n) => n.status === 'online')?.id ?? nodes[0]?.id ?? null);

      const currentChatId = get().activeChatGroupId;
      const validChatId =
        currentChatId && chatGroups.some((g) => g.id === currentChatId)
          ? currentChatId
          : (chatGroups[0]?.id ?? null);
      const chatMessages = validChatId
        ? await mockApi.listChatMessages(validChatId)
        : [];

      const prevStatuses = get().sessionStatuses;
      const nextStatuses: Record<string, ConnectionStatus> = {};
      for (const s of sessions) {
        const key = makeSessionKey(s.nodeId, s.mode, s.name);
        nextStatuses[key] = prevStatuses[key] ?? 'idle';
      }

      set({
        nodes,
        projects,
        selectedNodeId: validSelected,
        sessions,
        tasks,
        teamRoster,
        pipelines,
        pipelineConfig,
        chatGroups,
        activeChatGroupId: validChatId,
        chatMessages,
        githubConfig: ghState.config,
        githubRepos: ghState.repos,
        githubPullRequests: ghState.pullRequests,
        sessionStatuses: nextStatuses,
        nodesLoading: false,
        sessionsLoading: false,
        tasksLoading: false,
        pipelinesLoading: false,
      });

      if (isManagerRole(user.role)) {
        void get().refreshUsers();
        void get().refreshAuditLogs();
      }
    } catch {
      set({
        nodesLoading: false,
        sessionsLoading: false,
        tasksLoading: false,
        pipelinesLoading: false,
      });
    }
  },

  tickLiveMetrics: () => {
    set((state) => ({
      nodes: state.nodes.map((node) => {
        if (node.status !== 'online') return node;
        const deltaCpu = Math.round((Math.random() - 0.48) * 6);
        const nextCpu = Math.max(3, Math.min(96, node.metrics.cpuPercent + deltaCpu));
        const deltaRam = (Math.random() - 0.5) * 0.3;
        const nextRam = Number(
          Math.max(
            0.8,
            Math.min(node.metrics.ramTotalGb - 0.5, node.metrics.ramUsedGb + deltaRam)
          ).toFixed(1)
        );
        return {
          ...node,
          metrics: {
            ...node.metrics,
            cpuPercent: nextCpu,
            ramUsedGb: nextRam,
          },
        };
      }),
    }));
  },

  selectNode: (nodeId: string, switchToTerminal = false) => {
    const user = get().user;
    if (!user) return;
    if (switchToTerminal && !canAccessTerminal(user.role)) {
      get().showToast('Role Viewer tidak dapat membuka terminal.');
      return;
    }

    set({
      selectedNodeId: nodeId,
      activeView: switchToTerminal ? 'terminal' : get().activeView,
    });

    if (switchToTerminal) {
      const first = get().sessions.find((s) => s.nodeId === nodeId);
      if (first) {
        get().selectSession({ nodeId, mode: first.mode, name: first.name });
      } else {
        set({ activeSession: null });
      }
    }
  },

  openNodeTerminal: async (nodeId, mode, preferredLauncher) => {
    const user = get().user;
    if (!user) return;
    if (!canAccessTerminal(user.role)) {
      get().showToast('Role Viewer hanya memiliki akses read-only.');
      return;
    }

    const node = get().nodes.find((n) => n.id === nodeId);
    if (!node || node.status !== 'online') {
      get().showToast('PC target sedang offline.');
      return;
    }

    set({ selectedNodeId: nodeId, activeView: 'terminal' });

    if (mode === 'shell') {
      const existingShell = get().sessions.find(
        (s) => s.nodeId === nodeId && s.mode === 'shell'
      );
      if (existingShell) {
        get().selectSession({
          nodeId,
          mode: 'shell',
          name: existingShell.name,
        });
        return;
      }
      const autoName = `bash-${Math.random().toString(36).slice(2, 5)}`;
      await get().createAndOpenSession(nodeId, 'shell', autoName, 'shell', '~/projects/sda-web');
      return;
    }

    if (preferredLauncher) {
      const existingByLauncher = get().sessions.find(
        (s) =>
          s.nodeId === nodeId &&
          s.mode === 'tmux' &&
          s.launcher === preferredLauncher
      );
      if (existingByLauncher) {
        get().selectSession({
          nodeId,
          mode: 'tmux',
          name: existingByLauncher.name,
        });
        return;
      }
      const autoName = `${preferredLauncher}-${Math.random().toString(36).slice(2, 5)}`;
      await get().createAndOpenSession(
        nodeId,
        'tmux',
        autoName,
        preferredLauncher,
        '~/projects/sda-web'
      );
      return;
    }

    const first = get().sessions.find((s) => s.nodeId === nodeId);
    if (first) {
      get().selectSession({ nodeId, mode: first.mode, name: first.name });
    } else {
      set({ activeSession: null });
    }
  },

  createNode: async (payload: CreateNodePayload) => {
    const created = await mockApi.createNode(payload);
    await get().refreshAllData();
    get().showToast(
      `PC "${created.name}" terdaftar (${created.installedClis.length} AI CLI terdeteksi otomatis)`
    );
    return created;
  },

  createProject: async (
    nodeId: string,
    name: string,
    path?: string,
    branch?: string
  ) => {
    const created = await mockApi.createProject({ nodeId, name, path, branch });
    await get().refreshAllData();
    const node = get().nodes.find((n) => n.id === nodeId);
    get().showToast(
      `Project "${created.name}" ditambahkan ke ${node?.code ?? 'Server PC'}`
    );
    return created;
  },

  rescanNodeClis: async (nodeId: string) => {
    try {
      const updated = await mockApi.rescanNodeClis(nodeId);
      await get().refreshAllData();
      get().showToast(
        `Scan ${updated.hostname} selesai: ${updated.installedClis.length} AI CLI terdeteksi`
      );
    } catch (err) {
      get().showToast(err instanceof ApiError ? err.message : 'Gagal memindai AI CLI PC.');
    }
  },

  toggleNodeStatus: async (nodeId: string) => {
    try {
      const updated = await mockApi.toggleNodeStatus(nodeId);
      if (updated.status === 'offline') {
        terminalManager.disposeAllForNode(nodeId);
      }
      await get().refreshAllData();
      get().showToast(`Status "${updated.name}" diubah ke ${updated.status.toUpperCase()}`);
    } catch (err) {
      get().showToast(err instanceof ApiError ? err.message : 'Gagal mengubah status PC.');
    }
  },

  deleteNode: async (nodeId: string) => {
    try {
      terminalManager.disposeAllForNode(nodeId);
      await mockApi.deleteNode(nodeId);
      set((state) => ({
        activeSession: state.activeSession?.nodeId === nodeId ? null : state.activeSession,
      }));
      await get().refreshAllData();
      get().showToast('PC berhasil dihapus dari fleet.');
    } catch (err) {
      get().showToast(err instanceof ApiError ? err.message : 'Gagal menghapus PC.');
    }
  },

  createAndOpenSession: async (
    nodeId,
    mode,
    name,
    launcher,
    cwd,
    startupCommand,
    ownerUsername
  ) => {
    const created = await mockApi.createSession({
      nodeId,
      mode,
      name,
      launcher,
      startupCommand,
      cwd,
      ownerUsername,
    });
    await get().refreshAllData();
    get().selectSession({
      nodeId: created.nodeId,
      mode: created.mode,
      name: created.name,
    });
    get().showToast(`Sesi "${created.name}" (${created.launcherLabel}) aktif`);
  },

  provisionTmuxSlot: async (nodeId, name, launcher, cwd, ownerUsername) => {
    const created = await mockApi.createSession({
      nodeId,
      mode: 'tmux',
      name,
      launcher,
      cwd,
      ownerUsername,
    });
    await get().refreshAllData();
    get().showToast(
      `Slot tmux "${created.name}" disiapkan (${created.ownerUsername})`
    );
  },

  openTaskWorkspace: async (task: TeamTask) => {
    const user = get().user;
    if (!user || !canAccessTerminal(user.role)) {
      get().showToast('Role Viewer tidak memiliki akses ke terminal workspace.');
      return;
    }

    const node = get().nodes.find((n) => n.id === task.nodeId);
    if (!node) {
      get().showToast('PC target untuk task ini tidak ditemukan di akses Anda.');
      return;
    }
    if (node.status !== 'online') {
      get().showToast(
        `${node.code} (${node.hostname}) sedang offline — hubungi Superadmin atau PM.`
      );
      return;
    }

    const existing = get().sessions.find(
      (s) =>
        s.nodeId === task.nodeId &&
        s.mode === 'tmux' &&
        s.name === task.tmuxSessionName
    );
    if (existing) {
      get().selectSession({
        nodeId: existing.nodeId,
        mode: 'tmux',
        name: existing.name,
      });
      return;
    }

    const cliAvailable =
      task.launcher === 'shell' ||
      node.installedClis.some((cli) => cli.id === task.launcher);
    await get().createAndOpenSession(
      task.nodeId,
      'tmux',
      task.tmuxSessionName,
      cliAvailable ? task.launcher : 'shell',
      task.cwd || '~/projects/sda-web',
      undefined,
      task.assigneeUsername
    );
  },

  selectSession: (ref: SessionRef) => {
    const user = get().user;
    if (!user || user.role === 'viewer') return;

    const node = get().nodes.find((n) => n.id === ref.nodeId);
    const session = get().sessions.find(
      (s) => s.nodeId === ref.nodeId && s.mode === ref.mode && s.name === ref.name
    );
    if (!node || !session) return;
    if (node.status !== 'online') {
      get().showToast(`PC "${node.name}" sedang offline.`);
      return;
    }

    const key = makeSessionKey(ref.nodeId, ref.mode, ref.name);
    set({
      selectedNodeId: ref.nodeId,
      activeView: 'terminal',
      activeSession: ref,
    });

    terminalManager.openSession(
      {
        nodeId: node.id,
        nodeName: node.name,
        hostname: node.hostname,
        targetLinuxUser: node.targetLinuxUser,
        sdaUsername: user.username,
        mode: session.mode,
        sessionName: session.name,
        launcher: session.launcher,
        launcherLabel: session.launcherLabel,
        startupCommand: session.startupCommand,
        cwd: session.cwd,
      },
      (status) => {
        get().setSessionStatus(key, status);
      },
      session.mode === 'shell'
        ? (currentName) => {
            const current = get().sessions.find(
              (s) =>
                s.nodeId === ref.nodeId && s.mode === 'shell' && s.name === currentName
            );
            if (current) {
              void get().killSession({
                nodeId: current.nodeId,
                mode: 'shell',
                name: current.name,
              });
            }
          }
        : undefined
    );
  },

  showTerminalHub: () => {
    set({ activeSession: null, searchOpen: false });
  },

  reconnectActiveSession: () => {
    const active = get().activeSession;
    if (!active) return;
    terminalManager.reconnect(active.nodeId, active.mode, active.name);
    get().showToast(`Menyambungkan ulang "${active.name}"...`);
  },

  detachSession: (ref: SessionRef) => {
    const key = makeSessionKey(ref.nodeId, ref.mode, ref.name);
    terminalManager.detachSession(ref.nodeId, ref.mode, ref.name);
    set((state) => {
      const isCurrent =
        state.activeSession?.nodeId === ref.nodeId &&
        state.activeSession?.mode === ref.mode &&
        state.activeSession?.name === ref.name;
      return {
        activeSession: isCurrent ? null : state.activeSession,
        sessionStatuses: {
          ...state.sessionStatuses,
          [key]: 'idle',
        },
        closeModalTarget: null,
      };
    });
    get().showToast(
      ref.mode === 'tmux'
        ? `Detached dari tmux "${ref.name}" (tetap berjalan di OS)`
        : `Tab Plain Bash "${ref.name}" ditutup (tetap hidup di RAM sesi login)`
    );
  },

  killSession: async (ref: SessionRef) => {
    try {
      await mockApi.killSession(ref.nodeId, ref.mode, ref.name);
      const key = makeSessionKey(ref.nodeId, ref.mode, ref.name);
      terminalManager.killSession(ref.nodeId, ref.mode, ref.name);
      set((state) => {
        const nextStatuses = { ...state.sessionStatuses };
        delete nextStatuses[key];
        const isCurrent =
          state.activeSession?.nodeId === ref.nodeId &&
          state.activeSession?.mode === ref.mode &&
          state.activeSession?.name === ref.name;
        return {
          sessions: state.sessions.filter(
            (s) =>
              !(s.nodeId === ref.nodeId && s.mode === ref.mode && s.name === ref.name)
          ),
          sessionStatuses: nextStatuses,
          activeSession: isCurrent ? null : state.activeSession,
          closeModalTarget: null,
        };
      });
      get().showToast(
        ref.mode === 'tmux'
          ? `Sesi tmux "${ref.name}" dihapus permanen`
          : `Plain Bash "${ref.name}" dihentikan`
      );
      void get().refreshAuditLogs();
    } catch (err) {
      set({ closeModalTarget: null });
      get().showToast(err instanceof ApiError ? err.message : 'Gagal menghapus sesi.');
    }
  },

  renameSession: async (ref: SessionRef, newNameInput: string) => {
    const trimmed = newNameInput.trim();
    if (!trimmed || trimmed === ref.name) return true;

    try {
      const updated = await mockApi.renameSession(
        ref.nodeId,
        ref.mode,
        ref.name,
        trimmed
      );
      const oldKey = makeSessionKey(ref.nodeId, ref.mode, ref.name);
      const newKey = makeSessionKey(ref.nodeId, ref.mode, updated.name);

      terminalManager.renameSession(ref.nodeId, ref.mode, ref.name, updated.name);

      set((state) => {
        const nextStatuses = { ...state.sessionStatuses };
        if (oldKey in nextStatuses) {
          nextStatuses[newKey] = nextStatuses[oldKey];
          delete nextStatuses[oldKey];
        }

        const isCurrent =
          state.activeSession?.nodeId === ref.nodeId &&
          state.activeSession?.mode === ref.mode &&
          state.activeSession?.name === ref.name;

        return {
          sessions: state.sessions.map((s) =>
            s.nodeId === ref.nodeId && s.mode === ref.mode && s.name === ref.name
              ? updated
              : s
          ),
          sessionStatuses: nextStatuses,
          activeSession: isCurrent
            ? { ...ref, name: updated.name }
            : state.activeSession,
        };
      });

      get().showToast(`Nama terminal diubah menjadi "${updated.name}"`);
      void get().refreshAuditLogs();
      return true;
    } catch (err) {
      get().showToast(err instanceof ApiError ? err.message : 'Gagal mengubah nama sesi.');
      return false;
    }
  },

  setSessionStatus: (sessionKey: string, status: ConnectionStatus) => {
    set((state) => ({
      sessionStatuses: {
        ...state.sessionStatuses,
        [sessionKey]: status,
      },
    }));
  },

  setTerminalSize: (size: TerminalSize) => {
    set({ terminalSize: size });
  },

  refreshTasks: async () => {
    const user = get().user;
    if (!user) return;
    set({ tasksLoading: true });
    try {
      const tasks = await mockApi.listTasks();
      set({ tasks, tasksLoading: false });
    } catch {
      set({ tasksLoading: false });
    }
  },

  createTask: async (payload: CreateTaskPayload) => {
    const created = await mockApi.createTask(payload);
    await get().refreshAllData();
    get().showToast(
      `Task ${created.code} di-assign ke ${created.assigneeUsername} (${created.tmuxSessionName})`
    );
    return created;
  },

  updateTask: async (taskId: string, updates: UpdateTaskPayload) => {
    try {
      const updated = await mockApi.updateTask(taskId, updates);
      await get().refreshTasks();
      await get().refreshChat();
      void get().refreshAuditLogs();
      get().showToast(`Task ${updated.code} diperbarui`);
    } catch (err) {
      get().showToast(err instanceof ApiError ? err.message : 'Gagal memperbarui task.');
    }
  },

  deleteTask: async (taskId: string) => {
    try {
      await mockApi.deleteTask(taskId);
      await get().refreshTasks();
      void get().refreshAuditLogs();
      get().showToast('Task dihapus.');
    } catch (err) {
      get().showToast(err instanceof ApiError ? err.message : 'Gagal menghapus task.');
    }
  },

  refreshPipelines: async () => {
    const user = get().user;
    if (!user) return;
    set({ pipelinesLoading: true });
    try {
      const [pipelines, pipelineConfig] = await Promise.all([
        mockApi.listPipelines(),
        mockApi.getPipelineConfig(),
      ]);
      set({ pipelines, pipelineConfig, pipelinesLoading: false });
    } catch {
      set({ pipelinesLoading: false });
    }
  },

  triggerPipeline: async (payload: CreatePipelinePayload) => {
    const created = await mockApi.triggerPipeline(payload);
    await get().refreshPipelines();
    await get().refreshChat();
    void get().refreshAuditLogs();
    get().showToast(`Pipeline ${created.code} dijalankan`);
    return created;
  },

  advancePipelineStage: async (pipelineId: string, stageId: PipelineStageId) => {
    try {
      const updated = await mockApi.advancePipelineStage(pipelineId, stageId);
      await get().refreshPipelines();
      await get().refreshChat();
      void get().refreshAuditLogs();
      get().showToast(
        stageId === 'deploy'
          ? `${updated.code} berhasil deploy ke Production`
          : `${updated.code} stage ${stageId.toUpperCase()} selesai`
      );
    } catch (err) {
      get().showToast(err instanceof ApiError ? err.message : 'Gagal memajukan pipeline.');
    }
  },

  rollbackPipeline: async (pipelineId: string) => {
    try {
      const updated = await mockApi.rollbackPipeline(pipelineId);
      await get().refreshPipelines();
      await get().refreshChat();
      void get().refreshAuditLogs();
      get().showToast(`${updated.code} di-rollback`);
    } catch (err) {
      get().showToast(err instanceof ApiError ? err.message : 'Gagal rollback pipeline.');
    }
  },

  updatePipelineConfig: async (updates: Partial<PipelineConfig>) => {
    try {
      const pipelineConfig = await mockApi.updatePipelineConfig(updates);
      set({ pipelineConfig });
      void get().refreshAuditLogs();
      get().showToast('Aturan alur CI/CD diperbarui');
    } catch (err) {
      get().showToast(err instanceof ApiError ? err.message : 'Gagal mengubah aturan CI/CD.');
    }
  },

  refreshChat: async (groupId?: string) => {
    const user = get().user;
    if (!user) return;
    set({ chatLoading: true });
    try {
      const chatGroups = await mockApi.listChatGroups();
      const targetId =
        groupId ?? get().activeChatGroupId ?? chatGroups[0]?.id ?? null;
      const chatMessages = targetId
        ? await mockApi.listChatMessages(targetId)
        : [];
      set({
        chatGroups,
        activeChatGroupId: targetId,
        chatMessages,
        chatLoading: false,
      });
    } catch {
      set({ chatLoading: false });
    }
  },

  selectChatGroup: async (groupId: string) => {
    await mockApi.markGroupRead(groupId);
    await get().refreshChat(groupId);
  },

  createChatGroup: async (payload: CreateChatGroupPayload) => {
    const created = await mockApi.createChatGroup(payload);
    await get().refreshChat(created.id);
    void get().refreshAuditLogs();
    get().showToast(`Grup ${created.name} dibuat`);
    return created;
  },

  sendChatMessage: async (payload: SendChatMessagePayload) => {
    await mockApi.sendChatMessage(payload);
    await get().refreshChat(payload.groupId);
  },

  refreshGitHub: async () => {
    const user = get().user;
    if (!user) return;
    set({ githubLoading: true });
    try {
      const gh = await mockApi.getGitHubState();
      set({
        githubConfig: gh.config,
        githubRepos: gh.repos,
        githubPullRequests: gh.pullRequests,
        githubLoading: false,
      });
    } catch {
      set({ githubLoading: false });
    }
  },

  updateGitHubConfig: async (updates: Partial<GitHubMcpConfig>) => {
    const updated = await mockApi.updateGitHubConfig(updates);
    await get().refreshGitHub();
    await get().refreshChat();
    void get().refreshAuditLogs();
    get().showToast(`GitHub Organization "${updated.organization}" & MCP diperbarui`);
  },

  saveGitHubRepoRule: async (payload) => {
    const saved = await mockApi.saveGitHubRepoRule(payload);
    await get().refreshGitHub();
    await get().refreshChat();
    void get().refreshAuditLogs();
    get().showToast(
      `Project "${saved.projectName}" (${saved.repoFullName} · base: ${saved.baseBranch}) tersimpan`
    );
  },

  createPullRequest: async (payload: CreatePullRequestPayload) => {
    const created = await mockApi.createPullRequest(payload);
    await get().refreshGitHub();
    await get().refreshChat();
    void get().refreshAuditLogs();
    get().showToast(
      `PR #${created.number} dibuka & notifikasi dikirim ke General Information`
    );
    return created;
  },

  approvePullRequest: async (prId: string) => {
    try {
      const pr = await mockApi.approvePullRequest(prId);
      await get().refreshGitHub();
      await get().refreshChat();
      void get().refreshAuditLogs();
      get().showToast(`PR #${pr.number} di-approve`);
    } catch (err) {
      get().showToast(err instanceof ApiError ? err.message : 'Gagal approve PR.');
    }
  },

  mergePullRequest: async (prId: string, strategy?: GitHubMergeStrategy) => {
    try {
      const pr = await mockApi.mergePullRequest(prId, strategy);
      await get().refreshGitHub();
      await get().refreshChat();
      void get().refreshAuditLogs();
      get().showToast(
        `PR #${pr.number} di-merge ke ${pr.baseBranch} · Notif terkirim ke #company-general`
      );
    } catch (err) {
      get().showToast(err instanceof ApiError ? err.message : 'Gagal merge PR.');
    }
  },

  refreshUsers: async () => {
    const user = get().user;
    if (!user || !isManagerRole(user.role)) return;
    set({ usersLoading: true });
    try {
      const users = await mockApi.listUsers();
      set({ users, usersLoading: false });
    } catch {
      set({ usersLoading: false });
    }
  },

  createUser: async (payload: CreateUserPayload) => {
    const created = await mockApi.createUser(payload);
    await get().refreshAllData();
    get().showToast(`User "${created.username}" (${created.role}) berhasil dibuat`);
  },

  updateUserAssignment: async (userId, updates) => {
    try {
      const updated = await mockApi.updateUserAssignment(userId, updates);
      await get().refreshAllData();
      get().showToast(`Akses "${updated.username}" diperbarui`);
    } catch (err) {
      get().showToast(err instanceof ApiError ? err.message : 'Gagal memperbarui user.');
    }
  },

  refreshAuditLogs: async () => {
    const user = get().user;
    if (!user || !isManagerRole(user.role)) return;
    set({ auditLoading: true });
    try {
      const auditLogs = await mockApi.listAuditLogs();
      set({ auditLogs, auditLoading: false });
    } catch {
      set({ auditLoading: false });
    }
  },

  setSidebarOpen: (open: boolean) => {
    set({ sidebarOpen: open });
    window.setTimeout(() => terminalManager.fitActive(), 180);
  },

  toggleSidebar: () => {
    get().setSidebarOpen(!get().sidebarOpen);
  },

  setLinuxDockOpen: (open: boolean) => {
    try {
      window.localStorage.setItem(STORAGE_DOCK_OPEN_KEY, String(open));
    } catch {
      // ignore
    }
    set({ linuxDockOpen: open });
    window.setTimeout(() => terminalManager.fitActive(), 180);
  },

  toggleLinuxDock: () => {
    get().setLinuxDockOpen(!get().linuxDockOpen);
  },

  swapSidebars: () => {
    const nextSide = get().sidebarSide === 'left' ? 'right' : 'left';
    const nextDockSide = nextSide === 'left' ? 'right' : 'left';
    try {
      window.localStorage.setItem(STORAGE_NAV_SIDE_KEY, nextSide);
    } catch {
      // ignore
    }
    set({ sidebarSide: nextSide, linuxDockSide: nextDockSide });
    window.setTimeout(() => terminalManager.fitActive(), 180);
    get().showToast(
      nextDockSide === 'right'
        ? 'Navigasi di Kiri · Panel Linux & Bash di Kanan'
        : 'Panel Linux & Bash di Kiri · Navigasi di Kanan'
    );
  },

  setFullscreen: (active: boolean) => {
    set({
      isFullscreen: active,
      sidebarOpen: !active,
      linuxDockOpen: active ? false : get().linuxDockOpen,
    });
    window.setTimeout(() => terminalManager.fitActive(), 160);
  },

  setTheme: (themeId: TerminalThemeId) => {
    applyThemeToDocument(themeId);
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, themeId);
    } catch {
      // ignore
    }
    set({ themeId });
  },

  setLanguage: (language: LanguageId) => {
    applyLanguageToDocument(language);
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, language);
    } catch {
      // ignore
    }
    set({ language });
  },

  adjustFontSize: (delta: number) => {
    const next = Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, get().fontSize + delta));
    terminalManager.setFontSize(next);
    try {
      window.localStorage.setItem(STORAGE_FONT_KEY, String(next));
    } catch {
      // ignore
    }
    set({ fontSize: next });
  },

  resetFontSize: () => {
    terminalManager.setFontSize(14);
    try {
      window.localStorage.setItem(STORAGE_FONT_KEY, '14');
    } catch {
      // ignore
    }
    set({ fontSize: 14 });
  },

  setSearchOpen: (open: boolean) => {
    if (!open) {
      terminalManager.clearSearch();
      terminalManager.focusActive();
    }
    set({ searchOpen: open });
  },

  toggleKeybar: () => {
    set((state) => ({ keybarOpen: !state.keybarOpen }));
    window.setTimeout(() => terminalManager.fitActive(), 60);
  },

  openCreateModal: (nodeId?: string) => {
    const user = get().user;
    if (!user || user.role === 'viewer') {
      get().showToast('Role Viewer tidak diizinkan membuat sesi terminal.');
      return;
    }
    const fallbackNode =
      nodeId ??
      get().selectedNodeId ??
      get().nodes.find((n) => n.status === 'online')?.id ??
      get().nodes[0]?.id ??
      null;
    set({ createModalOpen: true, createModalNodeId: fallbackNode });
  },

  closeCreateModal: () => {
    set({ createModalOpen: false });
    if (get().activeView === 'terminal') {
      terminalManager.focusActive();
    }
  },

  openCloseModal: (ref: SessionRef) => {
    set({ closeModalTarget: ref });
  },

  closeCloseModal: () => {
    set({ closeModalTarget: null });
    terminalManager.focusActive();
  },

  showToast: (message: string) => {
    if (toastTimer !== null) {
      window.clearTimeout(toastTimer);
    }
    set({ toast: message });
    toastTimer = window.setTimeout(() => {
      set({ toast: null });
      toastTimer = null;
    }, 3000);
  },
}));

