/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import {
  AI_CLI_CATALOG,
  AI_CLI_CATALOG_LIST,
  canAccessTerminal,
  isEngineerRole,
  isManagerRole,
  SESSION_NAME_REGEX,
  USERNAME_REGEX,
} from '../config/constants';
import type {
  AiCliId,
  AuditLogEntry,
  AuthUser,
  ChatGroup,
  ChatMessage,
  ChatProgressCategory,
  CreateChatGroupPayload,
  CreateNodePayload,
  CreatePipelinePayload,
  CreateProjectPayload,
  CreatePullRequestPayload,
  CreateSessionPayload,
  CreateTaskPayload,
  CreateUserPayload,
  GitHubMcpConfig,
  GitHubMergeStrategy,
  GitHubPullRequest,
  GitHubRepoRule,
  PcNode,
  PcProject,
  PipelineConfig,
  PipelineRun,
  PipelineStageId,
  PortalView,
  SdaUser,
  SendChatMessagePayload,
  SessionInfo,
  TeamTask,
  TerminalMode,
  UpdateTaskPayload,
  UserRole,
} from '../types';

const STORAGE_DB_KEY = 'sda.dummy.fleet.v5';
const STORAGE_AUTH_KEY = 'sda.dummy.auth.v5';
const MAX_LOGIN_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;

interface DummyUserRecord extends SdaUser {
  demoPassword: string;
}

interface DummyDatabase {
  users: DummyUserRecord[];
  nodes: PcNode[];
  projects: PcProject[];
  sessions: SessionInfo[];
  tasks: TeamTask[];
  pipelines: PipelineRun[];
  pipelineConfig: PipelineConfig;
  chatGroups: ChatGroup[];
  chatMessages: ChatMessage[];
  githubConfig: GitHubMcpConfig;
  githubRepos: GitHubRepoRule[];
  githubPullRequests: GitHubPullRequest[];
  auditLogs: AuditLogEntry[];
}

function buildSeedGitHub(): {
  githubConfig: GitHubMcpConfig;
  githubRepos: GitHubRepoRule[];
  githubPullRequests: GitHubPullRequest[];
} {
  const githubConfig: GitHubMcpConfig = {
    organization: 'NX-Dev-Team',
    mcpServerName: 'github-mcp-server',
    mcpTransport: 'http_sse',
    mcpEndpoint: 'https://mcp.sda.local/github/v1/sse',
    mcpStatus: 'connected',
    defaultMergeStrategy: 'squash',
    autoNotifyGeneral: true,
    exposedTools: [
      'list_pull_requests',
      'create_pull_request',
      'merge_pull_request',
      'create_branch',
      'get_file_contents',
      'list_commits',
    ],
    tokenMasked: 'ghp_nx••••••••••••4f8A',
    updatedByUsername: 'superadmin',
    updatedAt: '2026-12-28T09:00:00+07:00',
  };

  const githubRepos: GitHubRepoRule[] = [
    {
      id: 'gh-repo-sda-web',
      projectId: 'proj-sda-web',
      projectName: 'sda-web',
      nodeId: 'node-laptop',
      repoFullName: 'NX-Dev-Team/sda-web',
      baseBranch: 'main',
      enabled: true,
      requirePrReview: true,
      allowDirectPush: false,
      mergeStrategy: 'squash',
      updatedAt: '2026-12-28T09:05:00+07:00',
    },
    {
      id: 'gh-repo-sda-fe',
      projectId: 'proj-sda-frontend',
      projectName: 'sda-web/frontend',
      nodeId: 'node-laptop',
      repoFullName: 'NX-Dev-Team/sda-web',
      baseBranch: 'feat/task-board-ui',
      enabled: true,
      requirePrReview: true,
      allowDirectPush: false,
      mergeStrategy: 'squash',
      updatedAt: '2026-12-28T10:15:00+07:00',
    },
    {
      id: 'gh-repo-api-gw',
      projectId: 'proj-api-gw',
      projectName: 'api-gateway',
      nodeId: 'node-gpu',
      repoFullName: 'NX-Dev-Team/api-gateway',
      baseBranch: 'main',
      enabled: true,
      requirePrReview: true,
      allowDirectPush: false,
      mergeStrategy: 'merge',
      updatedAt: '2026-12-28T11:20:00+07:00',
    },
    {
      id: 'gh-repo-mypoin',
      projectId: 'proj-mypoin',
      projectName: 'MyPoin',
      nodeId: 'node-laptop',
      repoFullName: 'NX-Dev-Team/MyPoin',
      baseBranch: 'main',
      enabled: false,
      requirePrReview: true,
      allowDirectPush: false,
      mergeStrategy: 'squash',
      updatedAt: '2026-12-27T16:00:00+07:00',
    },
  ];

  const githubPullRequests: GitHubPullRequest[] = [
    {
      id: 'pr-104',
      number: 104,
      title: 'feat(ui): Obsidian Royal Indigo Bento & Task Board Allocation',
      repoRuleId: 'gh-repo-sda-web',
      repoFullName: 'NX-Dev-Team/sda-web',
      projectName: 'sda-web',
      sourceBranch: 'feat/task-board-ui',
      baseBranch: 'main',
      authorUsername: 'rina_fe',
      authorRole: 'frontend',
      reviewerUsername: 'dani_qa',
      status: 'approved',
      ciStatus: 'passing',
      commitCount: 6,
      linkedTaskCode: 'SDA-101',
      createdAt: '2026-12-28T14:10:00+07:00',
      updatedAt: '2026-12-28T14:40:00+07:00',
    },
    {
      id: 'pr-105',
      number: 105,
      title: 'fix(pty): WebSocket backpressure & per-role tmux guard',
      repoRuleId: 'gh-repo-api-gw',
      repoFullName: 'NX-Dev-Team/api-gateway',
      projectName: 'api-gateway',
      sourceBranch: 'feat/ws-pty',
      baseBranch: 'main',
      authorUsername: 'budi',
      authorRole: 'backend',
      status: 'open',
      ciStatus: 'passing',
      commitCount: 4,
      linkedTaskCode: 'SDA-102',
      createdAt: '2026-12-28T15:05:00+07:00',
      updatedAt: '2026-12-28T15:05:00+07:00',
    },
    {
      id: 'pr-103',
      number: 103,
      title: 'chore(infra): PC-1 & PC-2 telemetry heartbeat agent v1.4',
      repoRuleId: 'gh-repo-sda-web',
      repoFullName: 'NX-Dev-Team/sda-web',
      projectName: 'sda-web',
      sourceBranch: 'chore/telemetry-agent',
      baseBranch: 'main',
      authorUsername: 'budi',
      authorRole: 'backend',
      reviewerUsername: 'superadmin',
      status: 'merged',
      mergeMethod: 'squash',
      ciStatus: 'passing',
      commitCount: 3,
      linkedTaskCode: 'SDA-105',
      createdAt: '2026-12-28T08:15:00+07:00',
      updatedAt: '2026-12-28T09:10:00+07:00',
    },
  ];

  return { githubConfig, githubRepos, githubPullRequests };
}

function buildSeedProjects(): PcProject[] {
  return [
    {
      id: 'proj-sda-web',
      nodeId: 'node-laptop',
      name: 'sda-web',
      path: '~/projects/sda-web',
      branch: 'main',
      createdByUsername: 'superadmin',
      createdByRole: 'superadmin',
      createdAt: '2026-12-20T08:10:00+07:00',
    },
    {
      id: 'proj-sda-frontend',
      nodeId: 'node-laptop',
      name: 'sda-web/frontend',
      path: '~/projects/sda-web/frontend',
      branch: 'feat/task-board-ui',
      createdByUsername: 'sari_pm',
      createdByRole: 'project_manager',
      createdAt: '2026-12-21T09:15:00+07:00',
    },
    {
      id: 'proj-mypoin',
      nodeId: 'node-laptop',
      name: 'MyPoin',
      path: '~/projects/MyPoin',
      branch: 'main',
      createdByUsername: 'superadmin',
      createdByRole: 'superadmin',
      createdAt: '2026-12-22T11:00:00+07:00',
    },
    {
      id: 'proj-portofolio',
      nodeId: 'node-laptop',
      name: 'portofolio',
      path: '~/projects/portofolio',
      branch: 'main',
      createdByUsername: 'rina_fe',
      createdByRole: 'frontend',
      createdAt: '2026-12-23T14:20:00+07:00',
    },
    {
      id: 'proj-kosan',
      nodeId: 'node-laptop',
      name: 'TokoSaudaraKosan',
      path: '~/projects/TokoSaudaraKosan',
      branch: 'dev',
      createdByUsername: 'superadmin',
      createdByRole: 'superadmin',
      createdAt: '2026-12-24T10:05:00+07:00',
    },
    {
      id: 'proj-api-gw',
      nodeId: 'node-gpu',
      name: 'api-gateway',
      path: '~/workspace/api-gateway',
      branch: 'feat/ws-pty',
      createdByUsername: 'budi',
      createdByRole: 'backend',
      createdAt: '2026-12-20T08:30:00+07:00',
    },
    {
      id: 'proj-auth-svc',
      nodeId: 'node-gpu',
      name: 'auth-service',
      path: '~/workspace/auth-service',
      branch: 'main',
      createdByUsername: 'superadmin',
      createdByRole: 'superadmin',
      createdAt: '2026-12-21T16:40:00+07:00',
    },
    {
      id: 'proj-ml-worker',
      nodeId: 'node-gpu',
      name: 'ml-worker',
      path: '~/workspace/ml-worker',
      branch: 'main',
      createdByUsername: 'sari_pm',
      createdByRole: 'project_manager',
      createdAt: '2026-12-22T13:10:00+07:00',
    },
    {
      id: 'proj-e2e',
      nodeId: 'node-staging',
      name: 'e2e-suite',
      path: '/srv/sda/e2e-suite',
      branch: 'staging',
      createdByUsername: 'dani_qa',
      createdByRole: 'qa',
      createdAt: '2026-12-21T09:00:00+07:00',
    },
    {
      id: 'proj-staging-fe',
      nodeId: 'node-staging',
      name: 'sda-frontend-dist',
      path: '/srv/sda/frontend',
      branch: 'release',
      createdByUsername: 'superadmin',
      createdByRole: 'superadmin',
      createdAt: '2026-12-22T09:30:00+07:00',
    },
    {
      id: 'proj-edge-lab',
      nodeId: 'node-edge',
      name: 'lab-sandbox',
      path: '~/lab-sandbox',
      branch: 'main',
      createdByUsername: 'superadmin',
      createdByRole: 'superadmin',
      createdAt: '2026-12-23T08:45:00+07:00',
    },
  ];
}

function buildInitialDb(): DummyDatabase {
  const nodes: PcNode[] = [
    {
      id: 'node-laptop',
      code: 'PC-1',
      name: 'PC 1 · Ubuntu Primary',
      hostname: 'pc-1-ubuntu',
      ipAddress: '192.168.1.24',
      os: 'Ubuntu 24.04.2 LTS',
      region: 'Local LAN',
      connectionType: 'agent',
      targetLinuxUser: 'kupil',
      status: 'online',
      maxTmuxSlots: 4,
      metrics: {
        cpuPercent: 21,
        ramUsedGb: 6.4,
        ramTotalGb: 16,
        diskUsedPercent: 54,
        loadAvg: '0.62, 0.54, 0.48',
        uptime: '4d 11h 22m',
      },
      installedClis: [
        AI_CLI_CATALOG.claude,
        AI_CLI_CATALOG.gemini,
        AI_CLI_CATALOG.codex,
      ],
      hasCredentials: true,
      enrollmentToken: 'sda_tok_pc1_9a72e1c4',
      createdAt: '2026-12-20T08:00:00+07:00',
    },
    {
      id: 'node-gpu',
      code: 'PC-2',
      name: 'PC 2 · Workstation GPU',
      hostname: 'pc-2-workstation',
      ipAddress: '10.10.2.15',
      os: 'Ubuntu 24.04.2 LTS · RTX 4090',
      region: 'Office Rack',
      connectionType: 'agent',
      targetLinuxUser: 'devteam',
      status: 'online',
      maxTmuxSlots: 6,
      metrics: {
        cpuPercent: 42,
        ramUsedGb: 28.6,
        ramTotalGb: 64,
        diskUsedPercent: 67,
        loadAvg: '2.18, 1.95, 1.74',
        uptime: '19d 06h 41m',
      },
      installedClis: [
        AI_CLI_CATALOG.claude,
        AI_CLI_CATALOG.opencode,
        AI_CLI_CATALOG.aider,
        AI_CLI_CATALOG.ollama,
      ],
      hasCredentials: true,
      enrollmentToken: 'sda_tok_pc2_4f81bc20',
      createdAt: '2026-12-21T10:30:00+07:00',
    },
    {
      id: 'node-vps',
      code: 'PC-3',
      name: 'PC 3 · Staging Server SG',
      hostname: 'pc-3-staging',
      ipAddress: '103.150.22.41',
      os: 'Ubuntu 22.04.5 LTS',
      region: 'Singapore',
      connectionType: 'ssh',
      targetLinuxUser: 'deploy',
      status: 'online',
      maxTmuxSlots: 4,
      metrics: {
        cpuPercent: 14,
        ramUsedGb: 2.3,
        ramTotalGb: 8,
        diskUsedPercent: 39,
        loadAvg: '0.24, 0.31, 0.28',
        uptime: '47d 14h 05m',
      },
      installedClis: [AI_CLI_CATALOG.gemini, AI_CLI_CATALOG.claude],
      hasCredentials: true,
      createdAt: '2026-12-22T14:15:00+07:00',
    },
    {
      id: 'node-lab',
      code: 'PC-4',
      name: 'PC 4 · Mini Lab Node',
      hostname: 'pc-4-lab',
      ipAddress: '192.168.1.88',
      os: 'Ubuntu 24.04 LTS',
      region: 'Local LAN',
      connectionType: 'agent',
      targetLinuxUser: 'labuser',
      status: 'offline',
      maxTmuxSlots: 3,
      metrics: {
        cpuPercent: 0,
        ramUsedGb: 0,
        ramTotalGb: 16,
        diskUsedPercent: 41,
        loadAvg: '0.00, 0.00, 0.00',
        uptime: 'Offline',
      },
      installedClis: [AI_CLI_CATALOG.ollama],
      hasCredentials: true,
      enrollmentToken: 'sda_tok_pc4_7d10aa89',
      createdAt: '2026-12-24T09:00:00+07:00',
    },
  ];

  const users: DummyUserRecord[] = [
    {
      id: 'usr-superadmin',
      username: 'superadmin',
      displayName: 'Syafii (Superadmin)',
      role: 'superadmin',
      active: true,
      assignedNodeIds: nodes.map((n) => n.id),
      demoPassword: 'superadmin',
      createdAt: '2026-12-20T07:00:00+07:00',
      lastLoginAt: '2026-12-28T15:05:00+07:00',
    },
    {
      id: 'usr-pm',
      username: 'sari_pm',
      displayName: 'Sari Kusuma (Project Manager)',
      role: 'project_manager',
      active: true,
      assignedNodeIds: ['node-laptop', 'node-gpu', 'node-vps'],
      demoPassword: 'sari',
      createdAt: '2026-12-21T08:40:00+07:00',
      lastLoginAt: '2026-12-28T14:55:00+07:00',
    },
    {
      id: 'usr-fe',
      username: 'rina_fe',
      displayName: 'Rina Maharani (Frontend)',
      role: 'frontend',
      active: true,
      assignedNodeIds: ['node-laptop', 'node-vps'],
      demoPassword: 'rina',
      createdAt: '2026-12-21T09:30:00+07:00',
      lastLoginAt: '2026-12-28T14:40:00+07:00',
    },
    {
      id: 'usr-dev',
      username: 'budi',
      displayName: 'Budi Santoso (Backend)',
      role: 'backend',
      active: true,
      assignedNodeIds: ['node-gpu', 'node-vps'],
      demoPassword: 'budi',
      createdAt: '2026-12-22T11:00:00+07:00',
      lastLoginAt: '2026-12-28T13:45:00+07:00',
    },
    {
      id: 'usr-qa',
      username: 'dani_qa',
      displayName: 'Dani Wijaya (QA Engineer)',
      role: 'qa',
      active: true,
      assignedNodeIds: ['node-laptop', 'node-gpu', 'node-vps'],
      demoPassword: 'dani',
      createdAt: '2026-12-22T13:15:00+07:00',
      lastLoginAt: '2026-12-28T14:10:00+07:00',
    },
    {
      id: 'usr-admin',
      username: 'admin',
      displayName: 'Raka Pratama (Ops Admin)',
      role: 'admin',
      active: true,
      assignedNodeIds: ['node-laptop', 'node-gpu', 'node-vps'],
      demoPassword: 'admin',
      createdAt: '2026-12-21T09:15:00+07:00',
      lastLoginAt: '2026-12-28T14:30:00+07:00',
    },
    {
      id: 'usr-viewer',
      username: 'viewer',
      displayName: 'Siti Aisyah (Monitor)',
      role: 'viewer',
      active: true,
      assignedNodeIds: ['node-laptop', 'node-gpu', 'node-vps'],
      demoPassword: 'viewer',
      createdAt: '2026-12-23T16:20:00+07:00',
    },
  ];

  const sessions: SessionInfo[] = [
    // --- PC-1: tmux-1 (Frontend), tmux-2 (Superadmin), quick-bash ---
    {
      nodeId: 'node-laptop',
      mode: 'tmux',
      name: 'tmux-1',
      launcher: 'claude',
      launcherLabel: 'Claude Code',
      cwd: '~/projects/sda-web/frontend',
      ownerUsername: 'rina_fe',
      createdAt: '2026-12-28T09:10:00+07:00',
      windows: 2,
      activity: 'running',
    },
    {
      nodeId: 'node-laptop',
      mode: 'tmux',
      name: 'tmux-2',
      launcher: 'gemini',
      launcherLabel: 'Gemini CLI',
      cwd: '~/projects/sda-web',
      ownerUsername: 'superadmin',
      createdAt: '2026-12-28T10:05:00+07:00',
      windows: 1,
      activity: 'waiting_input',
    },
    {
      nodeId: 'node-laptop',
      mode: 'shell',
      name: 'quick-bash',
      launcher: 'shell',
      launcherLabel: 'Plain Bash',
      cwd: '~/projects/sda-web',
      ownerUsername: 'rina_fe',
      createdAt: '2026-12-28T14:00:00+07:00',
      windows: 1,
      activity: 'idle',
    },
    // --- PC-2: tmux-1 (Backend), tmux-2 (Ops Admin), gpu-bash ---
    {
      nodeId: 'node-gpu',
      mode: 'tmux',
      name: 'tmux-1',
      launcher: 'opencode',
      launcherLabel: 'OpenCode',
      cwd: '~/workspace/api-gateway',
      ownerUsername: 'budi',
      createdAt: '2026-12-28T12:00:00+07:00',
      windows: 2,
      activity: 'running',
    },
    {
      nodeId: 'node-gpu',
      mode: 'tmux',
      name: 'tmux-2',
      launcher: 'aider',
      launcherLabel: 'Aider',
      cwd: '~/workspace/auth-service',
      ownerUsername: 'admin',
      createdAt: '2026-12-28T12:40:00+07:00',
      windows: 1,
      activity: 'waiting_input',
    },
    {
      nodeId: 'node-gpu',
      mode: 'shell',
      name: 'gpu-bash',
      launcher: 'shell',
      launcherLabel: 'Plain Bash',
      cwd: '~/workspace',
      ownerUsername: 'budi',
      createdAt: '2026-12-28T14:20:00+07:00',
      windows: 1,
      activity: 'idle',
    },
    // --- PC-3 Staging: tmux-qa-1, tmux-fe-staging, staging-bash ---
    {
      nodeId: 'node-vps',
      mode: 'tmux',
      name: 'tmux-qa-1',
      launcher: 'gemini',
      launcherLabel: 'Gemini CLI',
      cwd: '/srv/sda/e2e-suite',
      ownerUsername: 'dani_qa',
      createdAt: '2026-12-28T13:15:00+07:00',
      windows: 1,
      activity: 'running',
    },
    {
      nodeId: 'node-vps',
      mode: 'tmux',
      name: 'tmux-fe-staging',
      launcher: 'claude',
      launcherLabel: 'Claude Code',
      cwd: '/srv/sda/frontend',
      ownerUsername: 'rina_fe',
      createdAt: '2026-12-28T13:20:00+07:00',
      windows: 1,
      activity: 'idle',
    },
    {
      nodeId: 'node-vps',
      mode: 'shell',
      name: 'staging-bash',
      launcher: 'shell',
      launcherLabel: 'Plain Bash',
      cwd: '/srv/sda',
      ownerUsername: 'dani_qa',
      createdAt: '2026-12-28T13:30:00+07:00',
      windows: 1,
      activity: 'idle',
    },
  ];

  const tasks: TeamTask[] = [
    {
      id: 'task-101',
      code: 'SDA-101',
      title: 'Refactor Sidebar & Responsive Task Board UI',
      description:
        'Bangun tampilan Task Board + filter role dan pastikan mobile drawer nyaman di lebar 360px serta lolos light/dark mode.',
      status: 'in_progress',
      priority: 'high',
      targetRole: 'frontend',
      assigneeUsername: 'rina_fe',
      createdByUsername: 'sari_pm',
      nodeId: 'node-laptop',
      tmuxSessionName: 'tmux-1',
      launcher: 'claude',
      cwd: '~/projects/sda-web/frontend',
      createdAt: '2026-12-28T09:05:00+07:00',
      updatedAt: '2026-12-28T14:25:00+07:00',
    },
    {
      id: 'task-102',
      code: 'SDA-102',
      title: 'WebSocket PTY Multiplexer & Session Lock Guard',
      description:
        'Tambahkan backpressure channel untuk multi-stream tmux dan pastikan hanya owner atau PM/Superadmin yang dapat kill sesi.',
      status: 'in_progress',
      priority: 'urgent',
      targetRole: 'backend',
      assigneeUsername: 'budi',
      createdByUsername: 'superadmin',
      nodeId: 'node-gpu',
      tmuxSessionName: 'tmux-1',
      launcher: 'opencode',
      cwd: '~/workspace/api-gateway',
      createdAt: '2026-12-28T10:15:00+07:00',
      updatedAt: '2026-12-28T13:50:00+07:00',
    },
    {
      id: 'task-103',
      code: 'SDA-103',
      title: 'Verifikasi E2E Login RBAC & Rate Limit 429 Staging',
      description:
        'Uji akun Frontend, Backend, QA, dan Viewer di staging server serta verifikasi pembatasan kill session lintas user.',
      status: 'in_review',
      priority: 'high',
      targetRole: 'qa',
      assigneeUsername: 'dani_qa',
      createdByUsername: 'sari_pm',
      nodeId: 'node-vps',
      tmuxSessionName: 'tmux-qa-1',
      launcher: 'gemini',
      cwd: '/srv/sda/e2e-suite',
      qaNote: 'Menunggu hasil Playwright smoke suite di PC-3 staging.',
      createdAt: '2026-12-28T11:00:00+07:00',
      updatedAt: '2026-12-28T14:40:00+07:00',
    },
    {
      id: 'task-104',
      code: 'SDA-104',
      title: 'Deploy Preview Build Frontend ke PC-3 Staging',
      description:
        'Build bundle Vite produksi dan sinkronkan static dist ke /srv/sda/frontend untuk pengujian QA.',
      status: 'todo',
      priority: 'medium',
      targetRole: 'frontend',
      assigneeUsername: 'rina_fe',
      createdByUsername: 'sari_pm',
      nodeId: 'node-vps',
      tmuxSessionName: 'tmux-fe-staging',
      launcher: 'claude',
      cwd: '/srv/sda/frontend',
      createdAt: '2026-12-28T12:30:00+07:00',
      updatedAt: '2026-12-28T12:30:00+07:00',
    },
    {
      id: 'task-105',
      code: 'SDA-105',
      title: 'Provision PC-1 & PC-2 Health Telemetry Check',
      description:
        'Pastikan heartbeat agent PC-1 dan PC-2 mengirim status CPU/RAM serta scan binary AI CLI terbaru.',
      status: 'done',
      priority: 'low',
      targetRole: 'backend',
      assigneeUsername: 'budi',
      createdByUsername: 'superadmin',
      nodeId: 'node-laptop',
      tmuxSessionName: 'tmux-2',
      launcher: 'gemini',
      cwd: '~/projects/sda-web',
      qaNote: 'Verified ok by dani_qa & superadmin.',
      createdAt: '2026-12-27T16:00:00+07:00',
      updatedAt: '2026-12-28T08:45:00+07:00',
    },
  ];

  const auditLogs: AuditLogEntry[] = [
    {
      id: 'aud-1',
      timestamp: '2026-12-28T15:05:00+07:00',
      actorUsername: 'superadmin',
      actorRole: 'superadmin',
      action: 'PROVISION_TMUX_SLOT',
      target: 'PC-1 → tmux-1 (assigned: rina_fe)',
      nodeName: 'PC 1 · Ubuntu Primary',
      status: 'ok',
    },
    {
      id: 'aud-2',
      timestamp: '2026-12-28T14:55:00+07:00',
      actorUsername: 'sari_pm',
      actorRole: 'project_manager',
      action: 'ASSIGN_TASK',
      target: 'SDA-101 → rina_fe @ PC-1:tmux-1',
      nodeName: 'PC 1 · Ubuntu Primary',
      status: 'ok',
    },
    {
      id: 'aud-3',
      timestamp: '2026-12-28T14:42:00+07:00',
      actorUsername: 'budi',
      actorRole: 'backend',
      action: 'LAUNCH_AI_AGENT',
      target: 'tmux:tmux-1 (OpenCode)',
      nodeName: 'PC 2 · Workstation GPU',
      status: 'ok',
    },
    {
      id: 'aud-4',
      timestamp: '2026-12-28T14:15:00+07:00',
      actorUsername: 'dani_qa',
      actorRole: 'qa',
      action: 'OPEN_TMUX_WORKSPACE',
      target: 'SDA-103 → tmux-qa-1 (Gemini CLI)',
      nodeName: 'PC 3 · Staging Server SG',
      status: 'ok',
    },
    {
      id: 'aud-5',
      timestamp: '2026-12-28T13:50:00+07:00',
      actorUsername: 'budi',
      actorRole: 'backend',
      action: 'KILL_SESSION_DENIED',
      target: 'tmux:tmux-2 (milik admin)',
      nodeName: 'PC 2 · Workstation GPU',
      status: 'denied',
    },
    {
      id: 'aud-6',
      timestamp: '2026-12-28T11:10:00+07:00',
      actorUsername: 'superadmin',
      actorRole: 'superadmin',
      action: 'REGISTER_NODE',
      target: 'PC-3 · Staging Server SG (103.150.22.41)',
      nodeName: 'PC 3 · Staging Server SG',
      status: 'ok',
    },
  ];

  const pipelineConfig: PipelineConfig = {
    autoDeployStaging: true,
    requireQaApprovalForProd: true,
    testCommand: 'npm run typecheck && npm run test:unit',
    buildCommand: 'npm run build',
  };

  const pipelines: PipelineRun[] = [
    {
      id: 'pipe-42',
      code: 'PIPE-042',
      branch: 'feat/task-board-ui',
      commitHash: 'a4f9c21',
      summary: 'Implementasi Team Task Board + PC/tmux allocation',
      linkedTaskCode: 'SDA-101',
      triggeredByUsername: 'rina_fe',
      ciNodeId: 'node-laptop',
      stagingNodeId: 'node-vps',
      deployTargetLabel: 'prod-web-01 (Ubuntu + Rust Hub)',
      overallStatus: 'awaiting_approval',
      createdAt: '2026-12-28T14:30:00+07:00',
      updatedAt: '2026-12-28T14:35:00+07:00',
      stages: [
        {
          id: 'ci',
          label: 'Continuous Integration',
          nodeId: 'node-laptop',
          status: 'passed',
          durationSec: 24,
          startedAt: '2026-12-28T14:30:00+07:00',
          finishedAt: '2026-12-28T14:30:24+07:00',
          logs: [
            '[CI @ PC-1] Checking out feat/task-board-ui (a4f9c21)...',
            '[CI @ PC-1] Running tsc -b --noEmit -> 0 errors',
            '[CI @ PC-1] Running vitest unit suite -> 42/42 passed',
            '[CI @ PC-1] vite build -> dist/ ready (215 kB gzip)',
          ],
        },
        {
          id: 'staging',
          label: 'Staging',
          nodeId: 'node-vps',
          status: 'passed',
          durationSec: 18,
          startedAt: '2026-12-28T14:30:26+07:00',
          finishedAt: '2026-12-28T14:30:44+07:00',
          logs: [
            '[STAGING @ PC-3] Syncing dist/ artifact to /srv/sda/frontend...',
            '[STAGING @ PC-3] Reloading sda-staging.service -> healthy (200 OK)',
            '[STAGING @ PC-3] Playwright smoke check -> passed',
          ],
        },
        {
          id: 'deploy',
          label: 'Deploy Production',
          nodeId: 'node-vps',
          status: 'waiting_approval',
          logs: [
            '[DEPLOY] Menunggu approval dari QA Engineer, Project Manager, atau Superadmin sebelum rollout ke prod-web-01.',
          ],
        },
      ],
    },
    {
      id: 'pipe-41',
      code: 'PIPE-041',
      branch: 'feat/ws-pty-multiplexer',
      commitHash: '8e21b04',
      summary: 'WebSocket PTY backpressure & RBAC session guard',
      linkedTaskCode: 'SDA-102',
      triggeredByUsername: 'budi',
      ciNodeId: 'node-gpu',
      stagingNodeId: 'node-vps',
      deployTargetLabel: 'prod-hub-core',
      overallStatus: 'running',
      createdAt: '2026-12-28T14:48:00+07:00',
      updatedAt: '2026-12-28T14:50:00+07:00',
      stages: [
        {
          id: 'ci',
          label: 'Continuous Integration',
          nodeId: 'node-gpu',
          status: 'passed',
          durationSec: 31,
          startedAt: '2026-12-28T14:48:00+07:00',
          finishedAt: '2026-12-28T14:48:31+07:00',
          logs: [
            '[CI @ PC-2] cargo test --workspace -> 28/28 passed',
            '[CI @ PC-2] Clippy lints -> 0 warnings',
          ],
        },
        {
          id: 'staging',
          label: 'Staging',
          nodeId: 'node-vps',
          status: 'running',
          startedAt: '2026-12-28T14:48:34+07:00',
          logs: [
            '[STAGING @ PC-3] Deploying staging candidate to /srv/sda/api...',
            '[STAGING @ PC-3] Menjalankan smoke test WebSocket /ws (tmux-qa-1)...',
          ],
        },
        {
          id: 'deploy',
          label: 'Deploy Production',
          nodeId: 'node-vps',
          status: 'pending',
          logs: ['[DEPLOY] Terkunci hingga stage Staging lolos.'],
        },
      ],
    },
    {
      id: 'pipe-40',
      code: 'PIPE-040',
      branch: 'main',
      commitHash: '5c19d88',
      summary: 'Release v1.3.0 — Fleet Telemetry & tmux Manager',
      linkedTaskCode: 'SDA-105',
      triggeredByUsername: 'superadmin',
      ciNodeId: 'node-laptop',
      stagingNodeId: 'node-vps',
      deployTargetLabel: 'prod-web-01 (Ubuntu + Rust Hub)',
      overallStatus: 'deployed',
      approvedByUsername: 'sari_pm',
      createdAt: '2026-12-28T08:15:00+07:00',
      updatedAt: '2026-12-28T08:45:00+07:00',
      stages: [
        {
          id: 'ci',
          label: 'Continuous Integration',
          nodeId: 'node-laptop',
          status: 'passed',
          durationSec: 22,
          logs: ['[CI @ PC-1] All checks passed & artifact signed.'],
        },
        {
          id: 'staging',
          label: 'Staging',
          nodeId: 'node-vps',
          status: 'passed',
          durationSec: 16,
          logs: ['[STAGING @ PC-3] Staging verification green.'],
        },
        {
          id: 'deploy',
          label: 'Deploy Production',
          nodeId: 'node-vps',
          status: 'passed',
          durationSec: 14,
          logs: ['[DEPLOY] Production rollout complete. Zero downtime verified.'],
        },
      ],
    },
  ];

  const chatGroups: ChatGroup[] = [
    {
      id: 'grp-general',
      slug: 'company-general',
      name: '#company-general',
      description:
        'General Information perusahaan, notifikasi Pull & Merge GitHub, milestone sprint, dan progress project.',
      autoNotifyCategories: ['task', 'cicd', 'qa', 'infra', 'github'],
      unreadCount: 1,
      createdByUsername: 'superadmin',
      createdAt: '2026-12-20T08:00:00+07:00',
    },
    {
      id: 'grp-dev',
      slug: 'engineering-dev',
      name: '#engineering-dev',
      description: 'Diskusi Frontend & Backend, koordinasi slot tmux, serta progress task.',
      autoNotifyCategories: ['task', 'infra'],
      unreadCount: 1,
      createdByUsername: 'sari_pm',
      createdAt: '2026-12-21T09:00:00+07:00',
    },
    {
      id: 'grp-qa',
      slug: 'qa-staging',
      name: '#qa-staging',
      description: 'Antrean task In Review (QA), hasil uji PC-3 staging, & sign-off release.',
      autoNotifyCategories: ['qa', 'cicd'],
      unreadCount: 2,
      createdByUsername: 'sari_pm',
      createdAt: '2026-12-21T09:10:00+07:00',
    },
    {
      id: 'grp-cicd',
      slug: 'ci-cd-releases',
      name: '#ci-cd-releases',
      description: 'Feed otomatis Continuous Integration, Staging deploy, dan Production rollout.',
      autoNotifyCategories: ['cicd'],
      unreadCount: 1,
      createdByUsername: 'superadmin',
      createdAt: '2026-12-21T09:20:00+07:00',
    },
  ];

  const chatMessages: ChatMessage[] = [
    {
      id: 'msg-1',
      groupId: 'grp-general',
      kind: 'system_progress',
      category: 'infra',
      senderUsername: 'superadmin',
      senderDisplayName: 'Syafii (Superadmin)',
      senderRole: 'superadmin',
      content: 'Server PC-1, PC-2, dan PC-3 Staging aktif. Slot tmux-1 sudah di-assign ke tim untuk sprint minggu ini.',
      refLabel: 'Setup PC & tmux',
      refView: 'nodes',
      createdAt: '2026-12-28T09:00:00+07:00',
    },
    {
      id: 'msg-2',
      groupId: 'grp-general',
      kind: 'user',
      senderUsername: 'sari_pm',
      senderDisplayName: 'Sari Kusuma (Project Manager)',
      senderRole: 'project_manager',
      content: 'Tim, task sprint hari ini sudah masuk di Task Board dan masing-masing sudah terhubung ke PC & tmux. Tolong update status saat masuk QA ya.',
      tag: 'Sprint Sync',
      refLabel: 'Task Board',
      createdAt: '2026-12-28T09:12:00+07:00',
    },
    {
      id: 'msg-3',
      groupId: 'grp-dev',
      kind: 'user',
      senderUsername: 'rina_fe',
      senderDisplayName: 'Rina Maharani (Frontend)',
      senderRole: 'frontend',
      content: 'Lagi kerjain SDA-101 di PC-1 (tmux-1). Tampilan Task Board + build Vite sudah lolos typecheck.',
      tag: 'Progress',
      refLabel: 'SDA-101',
      createdAt: '2026-12-28T14:28:00+07:00',
    },
    {
      id: 'msg-4',
      groupId: 'grp-dev',
      kind: 'system_progress',
      category: 'task',
      senderUsername: 'budi',
      senderDisplayName: 'Budi Santoso (Backend)',
      senderRole: 'backend',
      content: 'Memindahkan SDA-102 (WebSocket PTY Multiplexer) ke In Progress di PC-2:tmux-1.',
      refLabel: 'SDA-102',
      refView: 'tasks',
      createdAt: '2026-12-28T14:32:00+07:00',
    },
    {
      id: 'msg-5',
      groupId: 'grp-qa',
      kind: 'system_progress',
      category: 'qa',
      senderUsername: 'sari_pm',
      senderDisplayName: 'Sari Kusuma (Project Manager)',
      senderRole: 'project_manager',
      content: 'SDA-103 siap diuji QA di PC-3:tmux-qa-1 (Verifikasi E2E Login RBAC & Rate Limit 429 Staging).',
      refLabel: 'SDA-103',
      refView: 'tasks',
      createdAt: '2026-12-28T14:38:00+07:00',
    },
    {
      id: 'msg-6',
      groupId: 'grp-qa',
      kind: 'user',
      senderUsername: 'dani_qa',
      senderDisplayName: 'Dani Wijaya (QA Engineer)',
      senderRole: 'qa',
      content: 'Otw verifikasi di PC-3 staging. Kalau smoke test PIPE-042 aman, kita approve deploy production sore ini.',
      tag: 'QA Check',
      refLabel: 'PIPE-042',
      createdAt: '2026-12-28T14:44:00+07:00',
    },
    {
      id: 'msg-7',
      groupId: 'grp-cicd',
      kind: 'system_progress',
      category: 'cicd',
      senderUsername: 'rina_fe',
      senderDisplayName: 'Rina Maharani (Frontend)',
      senderRole: 'frontend',
      content: 'PIPE-042 (feat/task-board-ui): Continuous Integration (PC-1) & Staging (PC-3) LOLOS. Menunggu approval Deploy Production.',
      refLabel: 'PIPE-042',
      refView: 'cicd',
      createdAt: '2026-12-28T14:35:00+07:00',
    },
  ];

  const projects = buildSeedProjects();
  const { githubConfig, githubRepos, githubPullRequests } = buildSeedGitHub();

  return {
    users,
    nodes,
    projects,
    sessions,
    tasks,
    pipelines,
    pipelineConfig,
    chatGroups,
    chatMessages,
    githubConfig,
    githubRepos,
    githubPullRequests,
    auditLogs,
  };
}

let failedLoginTimestamps: number[] = [];

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function readDb(): DummyDatabase {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_DB_KEY) ??
      window.sessionStorage.getItem(STORAGE_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DummyDatabase>;
      if (!Array.isArray(parsed.projects)) {
        parsed.projects = buildSeedProjects();
      }
      if (!parsed.githubConfig || !Array.isArray(parsed.githubRepos) || !Array.isArray(parsed.githubPullRequests)) {
        const ghSeed = buildSeedGitHub();
        if (!parsed.githubConfig) parsed.githubConfig = ghSeed.githubConfig;
        if (!Array.isArray(parsed.githubRepos)) parsed.githubRepos = ghSeed.githubRepos;
        if (!Array.isArray(parsed.githubPullRequests)) parsed.githubPullRequests = ghSeed.githubPullRequests;
      }
      const generalGroup = parsed.chatGroups?.find((g) => g.id === 'grp-general');
      if (generalGroup && !generalGroup.autoNotifyCategories.includes('github')) {
        generalGroup.autoNotifyCategories = [...generalGroup.autoNotifyCategories, 'github'];
      }
      writeDb(parsed as DummyDatabase);
      return parsed as DummyDatabase;
    }
  } catch {
    // fallback to seed
  }
  const seeded = buildInitialDb();
  writeDb(seeded);
  return seeded;
}

function writeDb(db: DummyDatabase): void {
  try {
    const serialized = JSON.stringify(db);
    window.localStorage.setItem(STORAGE_DB_KEY, serialized);
    window.sessionStorage.setItem(STORAGE_DB_KEY, serialized);
  } catch {
    // ignore storage quota errors
  }
}

function toPublicUser(record: DummyUserRecord): SdaUser {
  return {
    id: record.id,
    username: record.username,
    displayName: record.displayName,
    role: record.role,
    active: record.active,
    assignedNodeIds: [...record.assignedNodeIds],
    createdAt: record.createdAt,
    lastLoginAt: record.lastLoginAt,
  };
}

function toAuthUser(record: DummyUserRecord, allNodeIds: string[]): AuthUser {
  return {
    id: record.id,
    username: record.username,
    displayName: record.displayName,
    role: record.role,
    assignedNodeIds:
      record.role === 'superadmin' ? allNodeIds : [...record.assignedNodeIds],
    mode: 'dummy',
  };
}

function getCurrentAuthUserFromStorage(db: DummyDatabase): AuthUser | null {
  try {
    const username = window.sessionStorage.getItem(STORAGE_AUTH_KEY);
    if (!username) return null;
    const found = db.users.find((u) => u.username === username && u.active);
    if (!found) return null;
    return toAuthUser(
      found,
      db.nodes.map((n) => n.id)
    );
  } catch {
    return null;
  }
}

function appendAudit(
  db: DummyDatabase,
  actor: { username: string; role: UserRole },
  action: string,
  target: string,
  nodeName?: string,
  status: 'ok' | 'denied' = 'ok'
): void {
  const entry: AuditLogEntry = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    actorUsername: actor.username,
    actorRole: actor.role,
    action,
    target,
    nodeName,
    status,
  };
  db.auditLogs = [entry, ...db.auditLogs].slice(0, 120);
}

function broadcastProgressToChat(
  db: DummyDatabase,
  category: ChatProgressCategory,
  actor: { username: string; displayName?: string; role: UserRole },
  content: string,
  refLabel?: string,
  refView?: PortalView
): void {
  if (!db.chatGroups || !db.chatMessages) return;
  const targets = db.chatGroups.filter((g) => g.autoNotifyCategories.includes(category));
  const nowIso = new Date().toISOString();
  for (const group of targets) {
    const msg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      groupId: group.id,
      kind: 'system_progress',
      category,
      senderUsername: actor.username,
      senderDisplayName: actor.displayName || actor.username,
      senderRole: actor.role,
      content,
      refLabel,
      refView,
      createdAt: nowIso,
    };
    db.chatMessages = [...db.chatMessages, msg];
    group.unreadCount += 1;
  }
}

function notifyGeneralInformation(
  db: DummyDatabase,
  actor: { username: string; displayName?: string; role: UserRole },
  content: string,
  refLabel?: string
): void {
  if (!db.chatGroups || !db.chatMessages) return;
  const targets = db.chatGroups.filter(
    (g) =>
      g.id === 'grp-general' ||
      g.slug === 'company-general' ||
      g.autoNotifyCategories.includes('github')
  );
  const nowIso = new Date().toISOString();
  for (const group of targets) {
    const msg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      groupId: group.id,
      kind: 'system_progress',
      category: 'github',
      senderUsername: actor.username,
      senderDisplayName: actor.displayName || actor.username,
      senderRole: actor.role,
      content,
      refLabel,
      refView: 'github',
      createdAt: nowIso,
    };
    db.chatMessages = [...db.chatMessages, msg];
    group.unreadCount += 1;
  }
}

function canUserAccessNode(user: AuthUser, nodeId: string): boolean {
  return user.role === 'superadmin' || user.assignedNodeIds.includes(nodeId);
}

export function getLauncherLabel(mode: TerminalMode, launcher: AiCliId): string {
  if (mode === 'shell') return 'Plain Bash';
  if (launcher === 'shell') return 'tmux Shell';
  return AI_CLI_CATALOG[launcher].name;
}

export function getDummySessionsForNodeSnapshot(
  nodeId: string,
  mode?: TerminalMode
): SessionInfo[] {
  return readDb().sessions.filter((s) => {
    if (s.nodeId !== nodeId) return false;
    if (mode && s.mode !== mode) return false;
    return true;
  });
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const mockApi = {
  async getMe(): Promise<AuthUser | null> {
    await delay(80);
    const db = readDb();
    return getCurrentAuthUserFromStorage(db);
  },

  async login(usernameInput: string, password: string): Promise<AuthUser> {
    await delay(200);
    const username = usernameInput.trim().toLowerCase();
    const now = Date.now();

    failedLoginTimestamps = failedLoginTimestamps.filter(
      (ts) => now - ts < RATE_LIMIT_WINDOW_MS
    );

    if (failedLoginTimestamps.length >= MAX_LOGIN_ATTEMPTS) {
      throw new ApiError(
        'Terlalu banyak percobaan login gagal (simulasi rate-limit). Reload halaman atau tunggu beberapa menit.',
        429
      );
    }

    if (!USERNAME_REGEX.test(username)) {
      throw new ApiError(
        'Format username tidak valid (huruf kecil, angka, "_" atau "-").',
        400
      );
    }

    if (username === 'root') {
      throw new ApiError(
        'Login sebagai root diblokir secara default demi keamanan sistem.',
        403
      );
    }

    const db = readDb();
    const userRecord = db.users.find((u) => u.username === username);

    if (
      !userRecord ||
      !password ||
      password === 'wrong' ||
      userRecord.demoPassword !== password
    ) {
      failedLoginTimestamps.push(now);
      const remaining = Math.max(0, MAX_LOGIN_ATTEMPTS - failedLoginTimestamps.length);
      throw new ApiError(
        `Username atau password salah (sisa percobaan demo: ${remaining}).`,
        401
      );
    }

    if (!userRecord.active) {
      throw new ApiError('Akun ini sedang dinonaktifkan oleh Superadmin.', 403);
    }

    failedLoginTimestamps = [];
    userRecord.lastLoginAt = new Date().toISOString();
    appendAudit(db, userRecord, 'LOGIN', 'SDA Portal');
    writeDb(db);

    try {
      window.sessionStorage.setItem(STORAGE_AUTH_KEY, userRecord.username);
    } catch {
      // ignore
    }

    return toAuthUser(
      userRecord,
      db.nodes.map((n) => n.id)
    );
  },

  async logout(): Promise<void> {
    await delay(80);
    const db = readDb();
    const current = getCurrentAuthUserFromStorage(db);
    if (current) {
      appendAudit(db, current, 'LOGOUT', 'SDA Portal');
      writeDb(db);
    }
    try {
      window.sessionStorage.removeItem(STORAGE_AUTH_KEY);
    } catch {
      // ignore
    }
  },

  async listNodes(): Promise<PcNode[]> {
    await delay(90);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user) throw new ApiError('Belum login.', 401);

    return db.nodes
      .filter((n) => canUserAccessNode(user, n.id))
      .map((n) => ({
        ...n,
        metrics: { ...n.metrics },
        installedClis: [...n.installedClis],
      }));
  },

  async createNode(payload: CreateNodePayload): Promise<PcNode> {
    await delay(160);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user || user.role !== 'superadmin') {
      throw new ApiError('Hanya Superadmin yang dapat mendaftarkan PC baru.', 403);
    }

    const name = payload.name.trim();
    const hostname = payload.hostname.trim().toLowerCase();
    const ipAddress = payload.ipAddress.trim();
    const targetLinuxUser = payload.targetLinuxUser.trim();

    if (!name || !hostname || !ipAddress) {
      throw new ApiError('Nama PC, hostname, dan IP/Host wajib diisi.', 400);
    }
    if (!USERNAME_REGEX.test(targetLinuxUser) || targetLinuxUser === 'root') {
      throw new ApiError(
        'Target Linux user harus valid dan tidak boleh "root".',
        400
      );
    }
    if (payload.connectionType === 'ssh' && !payload.sshPassword?.trim()) {
      throw new ApiError(
        'Password / kredensial SSH Linux wajib diisi untuk mode koneksi SSH.',
        400
      );
    }

    const id = `node-${hostname.replace(/[^a-z0-9]+/g, '-')}-${Math.random().toString(36).slice(2, 5)}`;

    // Simulate automatic PATH probe on the newly connected PC (no manual checkbox)
    const probedClis = AI_CLI_CATALOG_LIST.filter((_, idx) => {
      const hash = hostname.charCodeAt(idx % hostname.length) + idx * 7;
      return hash % 3 === 0;
    });
    const autoDetected =
      probedClis.length > 0 ? probedClis : [AI_CLI_CATALOG.claude, AI_CLI_CATALOG.gemini];

    const nextNum = db.nodes.length + 1;
    const newNode: PcNode = {
      id,
      code: `PC-${nextNum}`,
      name,
      hostname,
      ipAddress,
      os: payload.os.trim() || 'Ubuntu 24.04 LTS',
      region: payload.region.trim() || 'Local LAN',
      connectionType: payload.connectionType,
      targetLinuxUser,
      status: 'online',
      maxTmuxSlots: 4,
      metrics: {
        cpuPercent: 9,
        ramUsedGb: 3.1,
        ramTotalGb: 16,
        diskUsedPercent: 32,
        loadAvg: '0.18, 0.21, 0.19',
        uptime: '0d 00h 01m',
      },
      installedClis: autoDetected,
      hasCredentials: true,
      enrollmentToken:
        payload.connectionType === 'agent'
          ? `sda_tok_${Math.random().toString(36).slice(2, 12)}`
          : undefined,
      createdAt: new Date().toISOString(),
    };

    db.nodes = [newNode, ...db.nodes];
    for (const u of db.users) {
      if (u.role === 'superadmin' && !u.assignedNodeIds.includes(id)) {
        u.assignedNodeIds.push(id);
      }
    }

    appendAudit(
      db,
      user,
      'REGISTER_NODE',
      `${newNode.name} (${newNode.ipAddress}, ${newNode.connectionType.toUpperCase()}, detected=${autoDetected.length} AI CLI)`,
      newNode.name
    );
    broadcastProgressToChat(
      db,
      'infra',
      user,
      `Server baru ${newNode.code} (${newNode.hostname}) didaftarkan ke Server Pool dan siap dipakai tim.`,
      newNode.code,
      'nodes'
    );
    writeDb(db);
    return newNode;
  },

  async rescanNodeClis(nodeId: string): Promise<PcNode> {
    await delay(320);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user || !isManagerRole(user.role)) {
      throw new ApiError('Hanya Superadmin/PM/Admin yang dapat memindai ulang AI CLI PC.', 403);
    }
    if (!canUserAccessNode(user, nodeId)) {
      throw new ApiError('Anda tidak memiliki izin akses pada PC ini.', 403);
    }

    const node = db.nodes.find((n) => n.id === nodeId);
    if (!node) throw new ApiError('PC tidak ditemukan.', 404);
    if (node.status !== 'online') {
      throw new ApiError(`PC "${node.name}" sedang offline — tidak dapat memindai PATH.`, 400);
    }

    // Simulate discovering installed binaries in the PC's PATH
    const currentIds = new Set(node.installedClis.map((c) => c.id));
    const missing = AI_CLI_CATALOG_LIST.filter((c) => !currentIds.has(c.id));
    if (missing.length > 0) {
      const discovered = missing[Math.floor(Math.random() * missing.length)];
      node.installedClis = [...node.installedClis, discovered];
    }

    appendAudit(
      db,
      user,
      'SCAN_NODE_CLI',
      `${node.hostname} → ${node.installedClis.map((c) => c.command).join(', ') || 'none'}`,
      node.name
    );
    writeDb(db);
    return {
      ...node,
      metrics: { ...node.metrics },
      installedClis: [...node.installedClis],
    };
  },

  async toggleNodeStatus(nodeId: string): Promise<PcNode> {
    await delay(110);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user || user.role !== 'superadmin') {
      throw new ApiError('Hanya Superadmin yang dapat mengubah status PC.', 403);
    }

    const node = db.nodes.find((n) => n.id === nodeId);
    if (!node) throw new ApiError('PC tidak ditemukan.', 404);

    if (node.status === 'online') {
      node.status = 'offline';
      node.metrics.cpuPercent = 0;
      node.metrics.ramUsedGb = 0;
      node.metrics.loadAvg = '0.00, 0.00, 0.00';
      node.metrics.uptime = 'Offline';
    } else {
      node.status = 'online';
      node.metrics.cpuPercent = 14;
      node.metrics.ramUsedGb = Number((node.metrics.ramTotalGb * 0.34).toFixed(1));
      node.metrics.loadAvg = '0.35, 0.28, 0.22';
      node.metrics.uptime = '0d 00h 04m';
    }

    appendAudit(
      db,
      user,
      'TOGGLE_NODE_STATUS',
      `${node.name} → ${node.status.toUpperCase()}`,
      node.name
    );
    writeDb(db);
    return { ...node };
  },

  async deleteNode(nodeId: string): Promise<void> {
    await delay(130);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user || user.role !== 'superadmin') {
      throw new ApiError('Hanya Superadmin yang dapat menghapus PC.', 403);
    }

    const node = db.nodes.find((n) => n.id === nodeId);
    if (!node) throw new ApiError('PC tidak ditemukan.', 404);

    db.nodes = db.nodes.filter((n) => n.id !== nodeId);
    db.projects = db.projects.filter((p) => p.nodeId !== nodeId);
    db.sessions = db.sessions.filter((s) => s.nodeId !== nodeId);
    for (const u of db.users) {
      u.assignedNodeIds = u.assignedNodeIds.filter((id) => id !== nodeId);
    }

    appendAudit(db, user, 'DELETE_NODE', `${node.name} (${node.hostname})`, node.name);
    writeDb(db);
  },

  async listProjects(nodeId?: string): Promise<PcProject[]> {
    await delay(60);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user) throw new ApiError('Belum login.', 401);

    return db.projects
      .filter((p) => {
        if (!canUserAccessNode(user, p.nodeId)) return false;
        if (nodeId && p.nodeId !== nodeId) return false;
        return true;
      })
      .map((p) => ({ ...p }));
  },

  async createProject(payload: CreateProjectPayload): Promise<PcProject> {
    await delay(110);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user || !canAccessTerminal(user.role)) {
      throw new ApiError(
        'Hanya anggota tim aktif (bukan Viewer) yang dapat menambahkan project pada PC.',
        403
      );
    }

    const node = db.nodes.find((n) => n.id === payload.nodeId);
    if (!node) throw new ApiError('Server PC target tidak ditemukan.', 404);
    if (!canUserAccessNode(user, node.id)) {
      throw new ApiError(`Anda tidak memiliki izin akses pada ${node.code}.`, 403);
    }

    const name = payload.name.trim();
    if (!name || name.length > 60) {
      throw new ApiError('Nama project wajib diisi (maks 60 karakter).', 400);
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'new-project';
    const rawPath = payload.path?.trim();
    const path = rawPath || `~/projects/${slug}`;
    const branch = payload.branch?.trim() || 'main';

    const duplicate = db.projects.find(
      (p) =>
        p.nodeId === node.id &&
        (p.path.toLowerCase() === path.toLowerCase() ||
          p.name.toLowerCase() === name.toLowerCase())
    );
    if (duplicate) {
      throw new ApiError(`Project "${name}" atau path "${path}" sudah ada di ${node.code}.`, 409);
    }

    const created: PcProject = {
      id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      nodeId: node.id,
      name,
      path,
      branch,
      createdByUsername: user.username,
      createdByRole: user.role,
      createdAt: new Date().toISOString(),
    };
    db.projects = [created, ...db.projects];

    appendAudit(
      db,
      user,
      'REGISTER_PROJECT',
      `${node.code} · ${created.name} (${created.path})`,
      node.name
    );
    broadcastProgressToChat(
      db,
      'infra',
      user,
      `Menambahkan project shared "${created.name}" (${created.path}) di ${node.code} (${node.hostname}).`,
      node.code,
      'tasks'
    );
    writeDb(db);
    return { ...created };
  },

  async listSessions(nodeId?: string): Promise<SessionInfo[]> {
    await delay(80);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user) throw new ApiError('Belum login.', 401);

    return db.sessions.filter((s) => {
      if (!canUserAccessNode(user, s.nodeId)) return false;
      if (nodeId && s.nodeId !== nodeId) return false;
      return true;
    });
  },

  async createSession(payload: CreateSessionPayload): Promise<SessionInfo> {
    await delay(140);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user) throw new ApiError('Belum login.', 401);
    if (user.role === 'viewer') {
      throw new ApiError('Role Viewer hanya memiliki akses read-only.', 403);
    }

    if (!canUserAccessNode(user, payload.nodeId)) {
      throw new ApiError('Anda tidak memiliki izin akses ke PC ini.', 403);
    }

    const node = db.nodes.find((n) => n.id === payload.nodeId);
    if (!node) throw new ApiError('PC tidak ditemukan.', 404);
    if (node.status !== 'online') {
      throw new ApiError(`PC "${node.name}" sedang offline.`, 400);
    }

    const name = payload.name.trim();
    if (!SESSION_NAME_REGEX.test(name)) {
      throw new ApiError(
        'Nama sesi hanya boleh huruf, angka, "-" atau "_" (1–32 karakter).',
        400
      );
    }

    const startupCommand =
      payload.mode === 'tmux' ? payload.startupCommand?.trim() || undefined : undefined;

    // Infer launcher automatically from explicit launcher or startupCommand matching an installed AI CLI
    let effectiveLauncher: AiCliId =
      payload.mode === 'shell' ? 'shell' : (payload.launcher ?? 'shell');

    if (payload.mode === 'tmux' && effectiveLauncher === 'shell' && startupCommand) {
      const cmdHead = startupCommand.split(/\s+/)[0]?.toLowerCase();
      const matched = node.installedClis.find(
        (cli) => cli.id === cmdHead || cli.command.split(/\s+/)[0] === cmdHead
      );
      if (matched) {
        effectiveLauncher = matched.id;
      }
    }

    if (
      payload.mode === 'tmux' &&
      effectiveLauncher !== 'shell' &&
      !node.installedClis.some((cli) => cli.id === effectiveLauncher)
    ) {
      throw new ApiError(
        `AI CLI "${getLauncherLabel('tmux', effectiveLauncher)}" tidak terpasang di PC ${node.name}.`,
        400
      );
    }

    const existing = db.sessions.find(
      (s) =>
        s.nodeId === payload.nodeId && s.mode === payload.mode && s.name === name
    );
    if (existing) return existing;

    const launcherLabel =
      payload.mode === 'tmux' && effectiveLauncher === 'shell' && startupCommand
        ? `Cmd: ${startupCommand.slice(0, 18)}`
        : getLauncherLabel(payload.mode, effectiveLauncher);

    const ownerUsername =
      isManagerRole(user.role) && payload.ownerUsername?.trim()
        ? payload.ownerUsername.trim().toLowerCase()
        : user.username;

    const created: SessionInfo = {
      nodeId: payload.nodeId,
      mode: payload.mode,
      name,
      launcher: effectiveLauncher,
      launcherLabel,
      startupCommand,
      cwd: payload.cwd.trim() || '~/projects/sda-web',
      ownerUsername,
      createdAt: new Date().toISOString(),
      windows: 1,
      activity:
        payload.mode === 'tmux' && (effectiveLauncher !== 'shell' || Boolean(startupCommand))
          ? 'running'
          : 'idle',
    };

    db.sessions = [created, ...db.sessions];
    const auditAction =
      payload.mode === 'shell'
        ? 'OPEN_PLAIN_SHELL'
        : effectiveLauncher === 'shell'
          ? 'CREATE_TMUX_SESSION'
          : 'LAUNCH_AI_AGENT';
    appendAudit(
      db,
      user,
      auditAction,
      `${created.mode}:${created.name} (${created.launcherLabel})`,
      node.name
    );
    writeDb(db);
    return created;
  },

  async killSession(nodeId: string, mode: TerminalMode, name: string): Promise<void> {
    await delay(130);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user) throw new ApiError('Belum login.', 401);
    if (user.role === 'viewer') {
      throw new ApiError('Role Viewer tidak diizinkan menghapus sesi.', 403);
    }

    if (!canUserAccessNode(user, nodeId)) {
      throw new ApiError('Anda tidak memiliki izin pada PC ini.', 403);
    }

    const session = db.sessions.find(
      (s) => s.nodeId === nodeId && s.mode === mode && s.name === name
    );
    if (!session) return;

    const node = db.nodes.find((n) => n.id === nodeId);

    if (isEngineerRole(user.role) && session.ownerUsername !== user.username) {
      appendAudit(
        db,
        user,
        'KILL_SESSION_DENIED',
        `${mode}:${name} (milik ${session.ownerUsername})`,
        node?.name,
        'denied'
      );
      writeDb(db);
      throw new ApiError(
        `Role ${user.role.toUpperCase()} hanya bisa Kill sesi miliknya sendiri (sesi ini milik "${session.ownerUsername}"). Gunakan Detach saja.`,
        403
      );
    }

    db.sessions = db.sessions.filter(
      (s) => !(s.nodeId === nodeId && s.mode === mode && s.name === name)
    );
    appendAudit(
      db,
      user,
      mode === 'shell' ? 'CLOSE_PLAIN_SHELL' : 'KILL_TMUX_SESSION',
      `${mode}:${name} (${session.launcherLabel})`,
      node?.name
    );
    writeDb(db);
  },

  async renameSession(
    nodeId: string,
    mode: TerminalMode,
    oldName: string,
    newNameInput: string
  ): Promise<SessionInfo> {
    await delay(110);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user) throw new ApiError('Belum login.', 401);
    if (user.role === 'viewer') {
      throw new ApiError('Role Viewer tidak diizinkan mengubah nama sesi.', 403);
    }
    if (!canUserAccessNode(user, nodeId)) {
      throw new ApiError('Anda tidak memiliki izin pada PC ini.', 403);
    }

    const newName = newNameInput.trim();
    if (!SESSION_NAME_REGEX.test(newName)) {
      throw new ApiError(
        'Nama sesi hanya boleh huruf, angka, "-" atau "_" (1–32 karakter).',
        400
      );
    }

    const session = db.sessions.find(
      (s) => s.nodeId === nodeId && s.mode === mode && s.name === oldName
    );
    if (!session) {
      throw new ApiError('Sesi terminal tidak ditemukan.', 404);
    }

    const node = db.nodes.find((n) => n.id === nodeId);

    if (isEngineerRole(user.role) && session.ownerUsername !== user.username) {
      appendAudit(
        db,
        user,
        'RENAME_SESSION_DENIED',
        `${mode}:${oldName} → ${newName} (milik ${session.ownerUsername})`,
        node?.name,
        'denied'
      );
      writeDb(db);
      throw new ApiError(
        `Anda hanya bisa mengganti nama sesi milik sendiri (sesi ini milik "${session.ownerUsername}").`,
        403
      );
    }

    if (oldName === newName) {
      return { ...session };
    }

    const duplicate = db.sessions.some(
      (s) => s.nodeId === nodeId && s.mode === mode && s.name === newName
    );
    if (duplicate) {
      throw new ApiError(
        `Nama "${newName}" sudah dipakai pada mode ${mode} di PC ini.`,
        409
      );
    }

    session.name = newName;
    appendAudit(
      db,
      user,
      'RENAME_SESSION',
      `${mode}:${oldName} → ${newName}`,
      node?.name
    );
    writeDb(db);
    return { ...session };
  },

  async listUsers(): Promise<SdaUser[]> {
    await delay(90);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user || !isManagerRole(user.role)) {
      throw new ApiError('Akses ditolak.', 403);
    }

    return db.users
      .filter((u) => {
        if (user.role === 'superadmin') return true;
        return u.role !== 'superadmin' && u.role !== 'admin' && u.role !== 'project_manager';
      })
      .map(toPublicUser);
  },

  async listTeamRoster(): Promise<SdaUser[]> {
    await delay(60);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user) throw new ApiError('Belum login.', 401);
    return db.users.filter((u) => u.active).map(toPublicUser);
  },

  async createUser(payload: CreateUserPayload): Promise<SdaUser> {
    await delay(150);
    const db = readDb();
    const actor = getCurrentAuthUserFromStorage(db);
    if (!actor || !isManagerRole(actor.role)) {
      throw new ApiError('Anda tidak memiliki izin membuat user.', 403);
    }

    const username = payload.username.trim().toLowerCase();
    const displayName = payload.displayName.trim() || username;
    const password = payload.password;

    if (!USERNAME_REGEX.test(username) || username === 'root') {
      throw new ApiError('Username tidak valid atau terlarang.', 400);
    }
    if (!password || password.length < 4) {
      throw new ApiError('Password minimal 4 karakter.', 400);
    }
    if (db.users.some((u) => u.username === username)) {
      throw new ApiError(`Username "${username}" sudah terdaftar.`, 409);
    }
    if (
      actor.role !== 'superadmin' &&
      (payload.role === 'superadmin' ||
        payload.role === 'admin' ||
        payload.role === 'project_manager')
    ) {
      throw new ApiError(
        'PM/Admin hanya dapat membuat akun Frontend, Backend, QA, Developer, atau Viewer.',
        403
      );
    }

    const allowedNodes =
      actor.role === 'superadmin'
        ? payload.assignedNodeIds
        : payload.assignedNodeIds.filter((id) => actor.assignedNodeIds.includes(id));

    const record: DummyUserRecord = {
      id: `usr-${Date.now()}`,
      username,
      displayName,
      role: payload.role,
      active: true,
      assignedNodeIds:
        payload.role === 'superadmin' ? db.nodes.map((n) => n.id) : allowedNodes,
      demoPassword: password,
      createdAt: new Date().toISOString(),
    };

    db.users = [...db.users, record];
    appendAudit(
      db,
      actor,
      'CREATE_USER',
      `${record.username} (role=${record.role}, nodes=${record.assignedNodeIds.length})`
    );
    writeDb(db);
    return toPublicUser(record);
  },

  async updateUserAssignment(
    userId: string,
    updates: { role?: UserRole; active?: boolean; assignedNodeIds?: string[] }
  ): Promise<SdaUser> {
    await delay(120);
    const db = readDb();
    const actor = getCurrentAuthUserFromStorage(db);
    if (!actor || !isManagerRole(actor.role)) {
      throw new ApiError('Anda tidak memiliki izin mengubah akses user.', 403);
    }

    const target = db.users.find((u) => u.id === userId);
    if (!target) throw new ApiError('User tidak ditemukan.', 404);

    if (target.id === actor.id && updates.active === false) {
      throw new ApiError('Anda tidak bisa menonaktifkan akun sendiri.', 400);
    }
    if (
      actor.role !== 'superadmin' &&
      (target.role === 'superadmin' ||
        target.role === 'admin' ||
        target.role === 'project_manager')
    ) {
      throw new ApiError(
        'Hanya Superadmin yang dapat mengubah akun Superadmin, PM, atau Admin.',
        403
      );
    }

    if (updates.role) {
      if (
        actor.role !== 'superadmin' &&
        (updates.role === 'superadmin' ||
          updates.role === 'admin' ||
          updates.role === 'project_manager')
      ) {
        throw new ApiError(
          'PM/Admin hanya dapat mengatur role Frontend, Backend, QA, Developer, atau Viewer.',
          403
        );
      }
      target.role = updates.role;
    }

    if (typeof updates.active === 'boolean') {
      target.active = updates.active;
    }

    if (updates.assignedNodeIds) {
      target.assignedNodeIds =
        target.role === 'superadmin'
          ? db.nodes.map((n) => n.id)
          : actor.role === 'superadmin'
            ? updates.assignedNodeIds
            : updates.assignedNodeIds.filter((id) =>
                actor.assignedNodeIds.includes(id)
              );
    }

    appendAudit(
      db,
      actor,
      'UPDATE_USER_ACCESS',
      `${target.username} (role=${target.role}, active=${target.active}, nodes=${target.assignedNodeIds.length})`
    );
    writeDb(db);
    return toPublicUser(target);
  },

  async listTasks(): Promise<TeamTask[]> {
    await delay(80);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user) throw new ApiError('Belum login.', 401);

    const tasks = db.tasks ?? [];
    if (isManagerRole(user.role)) {
      return tasks.filter(
        (t) => user.role === 'superadmin' || canUserAccessNode(user, t.nodeId)
      );
    }

    return tasks.filter(
      (t) =>
        t.assigneeUsername === user.username ||
        t.targetRole === user.role ||
        canUserAccessNode(user, t.nodeId)
    );
  },

  async createTask(payload: CreateTaskPayload): Promise<TeamTask> {
    await delay(140);
    const db = readDb();
    const actor = getCurrentAuthUserFromStorage(db);
    if (!actor || !isManagerRole(actor.role)) {
      throw new ApiError(
        'Hanya Superadmin atau Project Manager/Admin yang dapat memberikan task.',
        403
      );
    }

    const title = payload.title.trim();
    const description = payload.description.trim();
    const tmuxSessionName = payload.tmuxSessionName.trim();
    const assigneeUsername = payload.assigneeUsername.trim().toLowerCase();

    if (!title) {
      throw new ApiError('Judul task wajib diisi.', 400);
    }
    if (!SESSION_NAME_REGEX.test(tmuxSessionName)) {
      throw new ApiError(
        'Nama sesi tmux hanya boleh huruf, angka, "-" atau "_" (1–32 karakter).',
        400
      );
    }

    const node = db.nodes.find((n) => n.id === payload.nodeId);
    if (!node) throw new ApiError('PC target tidak ditemukan.', 404);
    if (!canUserAccessNode(actor, node.id)) {
      throw new ApiError('Anda tidak memiliki izin mengalokasikan PC ini.', 403);
    }

    const assignee = db.users.find((u) => u.username === assigneeUsername && u.active);
    if (!assignee) {
      throw new ApiError('Assignee tim tidak ditemukan atau sedang nonaktif.', 404);
    }

    // Ensure assignee has access to the bound PC
    if (assignee.role !== 'superadmin' && !assignee.assignedNodeIds.includes(node.id)) {
      assignee.assignedNodeIds.push(node.id);
    }

    const effectiveLauncher: AiCliId = payload.launcher ?? 'shell';
    const cwd = payload.cwd?.trim() || '~/projects/sda-web';

    // Auto-provision tmux session on the PC if it doesn't exist yet and PC is online
    const existingSession = db.sessions.find(
      (s) =>
        s.nodeId === node.id &&
        s.mode === 'tmux' &&
        s.name === tmuxSessionName
    );
    if (!existingSession && node.status === 'online') {
      const cliAvailable =
        effectiveLauncher === 'shell' ||
        node.installedClis.some((cli) => cli.id === effectiveLauncher);
      const safeLauncher: AiCliId = cliAvailable ? effectiveLauncher : 'shell';
      db.sessions = [
        {
          nodeId: node.id,
          mode: 'tmux',
          name: tmuxSessionName,
          launcher: safeLauncher,
          launcherLabel: getLauncherLabel('tmux', safeLauncher),
          cwd,
          ownerUsername: assignee.username,
          createdAt: new Date().toISOString(),
          windows: 1,
          activity: safeLauncher !== 'shell' ? 'running' : 'idle',
        },
        ...db.sessions,
      ];
    }

    const nextNumber =
      101 +
      db.tasks.reduce((max, t) => {
        const parsed = Number.parseInt(t.code.replace(/\D+/g, ''), 10);
        return Number.isFinite(parsed) && parsed >= max ? parsed - 100 : max;
      }, db.tasks.length);

    const nowIso = new Date().toISOString();
    const created: TeamTask = {
      id: `task-${Date.now()}`,
      code: `SDA-${nextNumber}`,
      title,
      description: description || 'Kerjakan task pada workspace PC & tmux yang telah dialokasikan.',
      status: 'todo',
      priority: payload.priority,
      targetRole: payload.targetRole,
      assigneeUsername: assignee.username,
      createdByUsername: actor.username,
      nodeId: node.id,
      tmuxSessionName,
      launcher: effectiveLauncher,
      cwd,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.tasks = [created, ...db.tasks];
    appendAudit(
      db,
      actor,
      'ASSIGN_TASK',
      `${created.code} → ${assignee.username} @ ${node.code}:${tmuxSessionName}`,
      node.name
    );
    broadcastProgressToChat(
      db,
      'task',
      actor,
      `Task baru ${created.code} "${created.title}" diberikan ke ${assignee.username} (${created.targetRole}) pada ${node.code}:${tmuxSessionName}.`,
      created.code,
      'tasks'
    );
    writeDb(db);
    return created;
  },

  async updateTask(taskId: string, updates: UpdateTaskPayload): Promise<TeamTask> {
    await delay(100);
    const db = readDb();
    const actor = getCurrentAuthUserFromStorage(db);
    if (!actor) throw new ApiError('Belum login.', 401);
    if (actor.role === 'viewer') {
      throw new ApiError('Role Viewer hanya memiliki akses read-only.', 403);
    }

    const task = db.tasks.find((t) => t.id === taskId);
    if (!task) throw new ApiError('Task tidak ditemukan.', 404);

    const isMgr = isManagerRole(actor.role);
    const isQa = actor.role === 'qa';
    const isAssignee = task.assigneeUsername === actor.username;

    if (!isMgr && !isQa && !isAssignee) {
      appendAudit(
        db,
        actor,
        'UPDATE_TASK_DENIED',
        `${task.code} (assignee=${task.assigneeUsername})`,
        undefined,
        'denied'
      );
      writeDb(db);
      throw new ApiError(
        `Anda hanya bisa memperbarui status task milik Anda atau review QA.`,
        403
      );
    }

    if (updates.status) {
      if (updates.status === 'done' && !isMgr && !isQa) {
        throw new ApiError(
          'Hanya QA Engineer, Project Manager, atau Superadmin yang dapat menandai task Done.',
          403
        );
      }
      task.status = updates.status;
    }

    if (isMgr) {
      if (updates.priority) task.priority = updates.priority;
      if (updates.assigneeUsername) task.assigneeUsername = updates.assigneeUsername;
      if (updates.nodeId) task.nodeId = updates.nodeId;
      if (updates.tmuxSessionName && SESSION_NAME_REGEX.test(updates.tmuxSessionName)) {
        task.tmuxSessionName = updates.tmuxSessionName;
      }
    }

    if (typeof updates.qaNote === 'string') {
      task.qaNote = updates.qaNote.trim() || undefined;
    }

    task.updatedAt = new Date().toISOString();
    const node = db.nodes.find((n) => n.id === task.nodeId);
    appendAudit(
      db,
      actor,
      'UPDATE_TASK',
      `${task.code} → status=${task.status}`,
      node?.name
    );
    if (updates.status) {
      const cat: ChatProgressCategory =
        updates.status === 'in_review' ? 'qa' : 'task';
      broadcastProgressToChat(
        db,
        cat,
        actor,
        `${task.code} (${task.title}) berpindah ke status "${updates.status}"${task.qaNote ? ` · Catatan: ${task.qaNote}` : ''}.`,
        task.code,
        'tasks'
      );
    }
    writeDb(db);
    return { ...task };
  },

  async deleteTask(taskId: string): Promise<void> {
    await delay(100);
    const db = readDb();
    const actor = getCurrentAuthUserFromStorage(db);
    if (!actor || !isManagerRole(actor.role)) {
      throw new ApiError('Hanya Superadmin atau Project Manager yang dapat menghapus task.', 403);
    }

    const task = db.tasks.find((t) => t.id === taskId);
    if (!task) return;
    db.tasks = db.tasks.filter((t) => t.id !== taskId);
    appendAudit(db, actor, 'DELETE_TASK', `${task.code} (${task.title})`);
    writeDb(db);
  },

  async getPipelineConfig(): Promise<PipelineConfig> {
    await delay(50);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user) throw new ApiError('Belum login.', 401);
    return { ...db.pipelineConfig };
  },

  async updatePipelineConfig(updates: Partial<PipelineConfig>): Promise<PipelineConfig> {
    await delay(90);
    const db = readDb();
    const actor = getCurrentAuthUserFromStorage(db);
    if (!actor || !isManagerRole(actor.role)) {
      throw new ApiError(
        'Hanya Superadmin, Project Manager, atau Admin yang dapat mengubah aturan CI/CD.',
        403
      );
    }
    db.pipelineConfig = { ...db.pipelineConfig, ...updates };
    appendAudit(
      db,
      actor,
      'UPDATE_CICD_CONFIG',
      `autoStaging=${db.pipelineConfig.autoDeployStaging}, requireQA=${db.pipelineConfig.requireQaApprovalForProd}`
    );
    writeDb(db);
    return { ...db.pipelineConfig };
  },

  async listPipelines(): Promise<PipelineRun[]> {
    await delay(70);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user) throw new ApiError('Belum login.', 401);
    return [...(db.pipelines ?? [])];
  },

  async triggerPipeline(payload: CreatePipelinePayload): Promise<PipelineRun> {
    await delay(140);
    const db = readDb();
    const actor = getCurrentAuthUserFromStorage(db);
    if (!actor || actor.role === 'viewer') {
      throw new ApiError('Role Viewer tidak dapat menjalankan pipeline CI/CD.', 403);
    }

    const branch = payload.branch.trim() || 'main';
    const summary = payload.summary.trim() || `Build & deploy ${branch}`;
    const ciNode = db.nodes.find((n) => n.id === payload.ciNodeId);
    const stagingNode = db.nodes.find((n) => n.id === payload.stagingNodeId);

    if (!ciNode || ciNode.status !== 'online') {
      throw new ApiError('Server PC untuk Continuous Integration harus dalam keadaan Online.', 400);
    }
    if (!stagingNode || stagingNode.status !== 'online') {
      throw new ApiError('Server PC untuk Staging harus dalam keadaan Online.', 400);
    }

    const nextNum =
      43 +
      db.pipelines.reduce((max, p) => {
        const parsed = Number.parseInt(p.code.replace(/\D+/g, ''), 10);
        return Number.isFinite(parsed) && parsed >= max ? parsed - 42 : max;
      }, db.pipelines.length);
    const commitHash = Math.random().toString(16).slice(2, 9);
    const nowIso = new Date().toISOString();

    const ciPassed = true;
    const autoStaging = payload.autoDeployStaging;
    const run: PipelineRun = {
      id: `pipe-${Date.now()}`,
      code: `PIPE-0${nextNum}`,
      branch,
      commitHash,
      summary,
      linkedTaskCode: payload.linkedTaskCode?.trim() || undefined,
      triggeredByUsername: actor.username,
      ciNodeId: ciNode.id,
      stagingNodeId: stagingNode.id,
      deployTargetLabel: payload.deployTargetLabel.trim() || 'prod-web-01',
      overallStatus: autoStaging ? 'awaiting_approval' : 'running',
      createdAt: nowIso,
      updatedAt: nowIso,
      stages: [
        {
          id: 'ci',
          label: 'Continuous Integration',
          nodeId: ciNode.id,
          status: ciPassed ? 'passed' : 'failed',
          durationSec: 19,
          startedAt: nowIso,
          finishedAt: nowIso,
          logs: [
            `[CI @ ${ciNode.code}] Checking out ${branch} (${commitHash})...`,
            `[CI @ ${ciNode.code}] ${db.pipelineConfig.testCommand} -> passed`,
            `[CI @ ${ciNode.code}] ${db.pipelineConfig.buildCommand} -> artifact ready`,
          ],
        },
        {
          id: 'staging',
          label: 'Staging',
          nodeId: stagingNode.id,
          status: autoStaging ? 'passed' : 'pending',
          durationSec: autoStaging ? 14 : undefined,
          startedAt: autoStaging ? nowIso : undefined,
          finishedAt: autoStaging ? nowIso : undefined,
          logs: autoStaging
            ? [
                `[STAGING @ ${stagingNode.code}] Deploying preview build to staging...`,
                `[STAGING @ ${stagingNode.code}] Healthcheck 200 OK · siap diuji QA`,
              ]
            : ['[STAGING] Menunggu pemicu manual ke server Staging.'],
        },
        {
          id: 'deploy',
          label: 'Deploy Production',
          nodeId: stagingNode.id,
          status: autoStaging ? 'waiting_approval' : 'pending',
          logs: [
            autoStaging
              ? `[DEPLOY] Menunggu approval untuk rollout ke ${payload.deployTargetLabel || 'prod-web-01'}.`
              : '[DEPLOY] Terkunci hingga Staging selesai.',
          ],
        },
      ],
    };

    db.pipelines = [run, ...db.pipelines];
    appendAudit(
      db,
      actor,
      'TRIGGER_PIPELINE',
      `${run.code} (${run.branch}) CI=${ciNode.code} → Staging=${stagingNode.code}`,
      ciNode.name
    );
    broadcastProgressToChat(
      db,
      'cicd',
      actor,
      `${run.code} dipicu pada branch "${run.branch}" (${run.summary}). CI di ${ciNode.code} LOLOS${autoStaging ? ` & Staging di ${stagingNode.code} aktif — siap approval Deploy.` : '.'}`,
      run.code,
      'cicd'
    );
    writeDb(db);
    return run;
  },

  async advancePipelineStage(
    pipelineId: string,
    targetStage: PipelineStageId
  ): Promise<PipelineRun> {
    await delay(150);
    const db = readDb();
    const actor = getCurrentAuthUserFromStorage(db);
    if (!actor || actor.role === 'viewer') {
      throw new ApiError('Role Viewer tidak dapat memajukan stage pipeline.', 403);
    }

    const run = db.pipelines.find((p) => p.id === pipelineId);
    if (!run) throw new ApiError('Pipeline tidak ditemukan.', 404);

    if (
      targetStage === 'deploy' &&
      db.pipelineConfig.requireQaApprovalForProd &&
      !isManagerRole(actor.role) &&
      actor.role !== 'qa'
    ) {
      throw new ApiError(
        'Deploy Production memerlukan approval dari QA Engineer, Project Manager, atau Superadmin.',
        403
      );
    }

    const nowIso = new Date().toISOString();
    const targetNode = db.nodes.find((n) => n.id === run.stagingNodeId);
    if (targetNode && targetNode.status !== 'online') {
      throw new ApiError(
        `Server ${targetNode.code} (${targetNode.hostname}) sedang offline.`,
        400
      );
    }

    const stage = run.stages.find((s) => s.id === targetStage);
    if (!stage) throw new ApiError('Stage tidak ditemukan.', 404);

    if (targetStage === 'staging') {
      stage.status = 'passed';
      stage.durationSec = 15;
      stage.startedAt = nowIso;
      stage.finishedAt = nowIso;
      stage.logs = [
        ...stage.logs,
        `[STAGING @ ${targetNode?.code ?? 'PC-3'}] Deployed oleh ${actor.username} -> 200 OK`,
      ];
      const deployStage = run.stages.find((s) => s.id === 'deploy');
      if (deployStage && deployStage.status === 'pending') {
        deployStage.status = 'waiting_approval';
        deployStage.logs = [`[DEPLOY] Siap approval untuk target ${run.deployTargetLabel}.`];
      }
      run.overallStatus = 'awaiting_approval';
      broadcastProgressToChat(
        db,
        'cicd',
        actor,
        `${run.code} (${run.branch}) berhasil deploy ke Staging (${targetNode?.code ?? 'PC-3'}). Menunggu approval Production.`,
        run.code,
        'cicd'
      );
    } else if (targetStage === 'deploy') {
      stage.status = 'passed';
      stage.durationSec = 12;
      stage.startedAt = nowIso;
      stage.finishedAt = nowIso;
      stage.logs = [
        ...stage.logs,
        `[DEPLOY] Approved by ${actor.username} (${actor.role})`,
        `[DEPLOY] Rolling out ${run.commitHash} to ${run.deployTargetLabel} -> HEALTHY`,
      ];
      run.approvedByUsername = actor.username;
      run.overallStatus = 'deployed';
      broadcastProgressToChat(
        db,
        'cicd',
        actor,
        `RELEASE: ${run.code} (${run.branch}) resmi DEPLOYED ke ${run.deployTargetLabel} (approved by ${actor.username}).`,
        run.code,
        'cicd'
      );
    } else if (targetStage === 'ci') {
      stage.status = 'passed';
      stage.durationSec = 20;
      stage.startedAt = nowIso;
      stage.finishedAt = nowIso;
      stage.logs = [...stage.logs, `[CI] Re-run oleh ${actor.username} -> PASSED`];
      run.overallStatus = 'running';
    }

    run.updatedAt = nowIso;
    appendAudit(
      db,
      actor,
      'ADVANCE_PIPELINE',
      `${run.code} stage=${targetStage} → ${stage.status}`,
      targetNode?.name
    );
    writeDb(db);
    return { ...run, stages: run.stages.map((s) => ({ ...s, logs: [...s.logs] })) };
  },

  async rollbackPipeline(pipelineId: string): Promise<PipelineRun> {
    await delay(130);
    const db = readDb();
    const actor = getCurrentAuthUserFromStorage(db);
    if (!actor || (!isManagerRole(actor.role) && actor.role !== 'qa')) {
      throw new ApiError('Hanya Superadmin, PM, Admin, atau QA yang dapat rollback deployment.', 403);
    }

    const run = db.pipelines.find((p) => p.id === pipelineId);
    if (!run) throw new ApiError('Pipeline tidak ditemukan.', 404);

    const nowIso = new Date().toISOString();
    const deployStage = run.stages.find((s) => s.id === 'deploy');
    if (deployStage) {
      deployStage.status = 'waiting_approval';
      deployStage.logs = [
        ...deployStage.logs,
        `[ROLLBACK] Dikembalikan oleh ${actor.username} ke release sebelumnya.`,
      ];
    }
    run.overallStatus = 'awaiting_approval';
    run.updatedAt = nowIso;

    appendAudit(db, actor, 'ROLLBACK_PIPELINE', `${run.code} (${run.branch})`);
    broadcastProgressToChat(
      db,
      'cicd',
      actor,
      `ROLLBACK: ${run.code} (${run.branch}) di-rollback dari ${run.deployTargetLabel} oleh ${actor.username}.`,
      run.code,
      'cicd'
    );
    writeDb(db);
    return { ...run, stages: run.stages.map((s) => ({ ...s, logs: [...s.logs] })) };
  },

  async listChatGroups(): Promise<ChatGroup[]> {
    await delay(50);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user) throw new ApiError('Belum login.', 401);
    return [...(db.chatGroups ?? [])];
  },

  async createChatGroup(payload: CreateChatGroupPayload): Promise<ChatGroup> {
    await delay(110);
    const db = readDb();
    const actor = getCurrentAuthUserFromStorage(db);
    if (!actor || !isManagerRole(actor.role)) {
      throw new ApiError(
        'Hanya Superadmin, Project Manager, atau Admin yang dapat membuat grup Company Chat.',
        403
      );
    }
    const rawName = payload.name.trim().replace(/^#/, '');
    if (!rawName) throw new ApiError('Nama grup wajib diisi.', 400);

    const slug = rawName
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');
    const group: ChatGroup = {
      id: `grp-${Date.now()}`,
      slug: slug || `group-${Date.now()}`,
      name: `#${slug || rawName.toLowerCase()}`,
      description:
        payload.description.trim() || 'Grup kolaborasi dan update progress tim.',
      autoNotifyCategories: payload.autoNotifyCategories,
      unreadCount: 0,
      createdByUsername: actor.username,
      createdAt: new Date().toISOString(),
    };
    db.chatGroups = [...db.chatGroups, group];
    db.chatMessages = [
      ...db.chatMessages,
      {
        id: `msg-${Date.now()}`,
        groupId: group.id,
        kind: 'system_progress',
        category: 'task',
        senderUsername: actor.username,
        senderDisplayName: actor.displayName,
        senderRole: actor.role,
        content: `Grup ${group.name} dibuat oleh ${actor.username}. Notifikasi otomatis aktif untuk: ${group.autoNotifyCategories.join(', ') || 'manual saja'}.`,
        createdAt: new Date().toISOString(),
      },
    ];
    appendAudit(db, actor, 'CREATE_CHAT_GROUP', group.name);
    writeDb(db);
    return group;
  },

  async markGroupRead(groupId: string): Promise<void> {
    const db = readDb();
    const group = db.chatGroups?.find((g) => g.id === groupId);
    if (group && group.unreadCount > 0) {
      group.unreadCount = 0;
      writeDb(db);
    }
  },

  async listChatMessages(groupId: string): Promise<ChatMessage[]> {
    await delay(50);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user) throw new ApiError('Belum login.', 401);
    return (db.chatMessages ?? []).filter((m) => m.groupId === groupId);
  },

  async sendChatMessage(payload: SendChatMessagePayload): Promise<ChatMessage> {
    await delay(70);
    const db = readDb();
    const actor = getCurrentAuthUserFromStorage(db);
    if (!actor) throw new ApiError('Belum login.', 401);
    if (actor.role === 'viewer') {
      throw new ApiError('Role Viewer hanya memiliki akses read-only di Company Chat.', 403);
    }
    const content = payload.content.trim();
    if (!content) throw new ApiError('Pesan tidak boleh kosong.', 400);

    const group = db.chatGroups.find((g) => g.id === payload.groupId);
    if (!group) throw new ApiError('Grup chat tidak ditemukan.', 404);

    const msg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      groupId: group.id,
      kind: 'user',
      senderUsername: actor.username,
      senderDisplayName: actor.displayName,
      senderRole: actor.role,
      content,
      tag: payload.tag?.trim() || undefined,
      refLabel: payload.refLabel?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    db.chatMessages = [...db.chatMessages, msg];
    writeDb(db);
    return msg;
  },

  async listAuditLogs(): Promise<AuditLogEntry[]> {
    await delay(80);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user || !isManagerRole(user.role)) {
      throw new ApiError(
        'Hanya Superadmin, Project Manager, dan Admin yang dapat melihat Audit Log.',
        403
      );
    }

    if (user.role === 'superadmin') {
      return [...db.auditLogs];
    }

    const assignedNodeNames = new Set(
      db.nodes
        .filter((n) => user.assignedNodeIds.includes(n.id))
        .map((n) => n.name)
    );
    return db.auditLogs.filter(
      (log) => !log.nodeName || assignedNodeNames.has(log.nodeName)
    );
  },

  async getGitHubState(): Promise<{
    config: GitHubMcpConfig;
    repos: GitHubRepoRule[];
    pullRequests: GitHubPullRequest[];
  }> {
    await delay(80);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user) throw new ApiError('Belum login.', 401);

    return {
      config: {
        ...db.githubConfig,
        exposedTools: [...db.githubConfig.exposedTools],
      },
      repos: db.githubRepos
        .filter((r) => user.role === 'superadmin' || canUserAccessNode(user, r.nodeId))
        .map((r) => ({ ...r })),
      pullRequests: db.githubPullRequests.map((pr) => ({ ...pr })),
    };
  },

  async updateGitHubConfig(
    updates: Partial<GitHubMcpConfig>
  ): Promise<GitHubMcpConfig> {
    await delay(120);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user || user.role !== 'superadmin') {
      throw new ApiError(
        'Hanya Superadmin yang dapat mengatur Organization dan Context Protocol GitHub.',
        403
      );
    }

    const nextOrg = updates.organization?.trim() || db.githubConfig.organization;
    const prevOrg = db.githubConfig.organization;
    db.githubConfig = {
      ...db.githubConfig,
      ...updates,
      organization: nextOrg,
      updatedByUsername: user.username,
      updatedAt: new Date().toISOString(),
    };

    if (nextOrg !== prevOrg) {
      db.githubRepos = db.githubRepos.map((r) => ({
        ...r,
        repoFullName: `${nextOrg}/${r.repoFullName.split('/').pop() ?? r.projectName}`,
        updatedAt: new Date().toISOString(),
      }));
    }

    appendAudit(
      db,
      user,
      'UPDATE_GITHUB_MCP',
      `Org: ${db.githubConfig.organization} · MCP ${db.githubConfig.mcpTransport} (${db.githubConfig.mcpStatus})`
    );
    if (db.githubConfig.autoNotifyGeneral) {
      notifyGeneralInformation(
        db,
        user,
        `GitHub MCP & Organization diperbarui menjadi "${db.githubConfig.organization}" (Default Merge: ${db.githubConfig.defaultMergeStrategy.toUpperCase()}).`,
        db.githubConfig.organization
      );
    }
    writeDb(db);
    return {
      ...db.githubConfig,
      exposedTools: [...db.githubConfig.exposedTools],
    };
  },

  async saveGitHubRepoRule(payload: {
    id?: string;
    projectId: string;
    repoFullName?: string;
    baseBranch: string;
    enabled: boolean;
    requirePrReview: boolean;
    allowDirectPush: boolean;
    mergeStrategy: GitHubMergeStrategy;
  }): Promise<GitHubRepoRule> {
    await delay(120);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user || user.role !== 'superadmin') {
      throw new ApiError(
        'Hanya Superadmin yang dapat mengatur mapping project & fitur merge GitHub.',
        403
      );
    }

    const project = db.projects.find((p) => p.id === payload.projectId);
    if (!project) throw new ApiError('Project tidak ditemukan di PC Pool.', 404);

    const org = db.githubConfig.organization || 'NX-Dev-Team';
    const cleanRepoName =
      payload.repoFullName?.trim() || `${org}/${project.name.split('/')[0]}`;
    const cleanBase = payload.baseBranch.trim() || 'main';
    const nowIso = new Date().toISOString();

    const existing = payload.id
      ? db.githubRepos.find((r) => r.id === payload.id)
      : db.githubRepos.find((r) => r.projectId === project.id);

    let saved: GitHubRepoRule;
    if (existing) {
      existing.repoFullName = cleanRepoName;
      existing.baseBranch = cleanBase;
      existing.enabled = payload.enabled;
      existing.requirePrReview = payload.requirePrReview;
      existing.allowDirectPush = payload.allowDirectPush;
      existing.mergeStrategy = payload.mergeStrategy;
      existing.updatedAt = nowIso;
      saved = { ...existing };
    } else {
      saved = {
        id: `gh-repo-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        projectId: project.id,
        projectName: project.name,
        nodeId: project.nodeId,
        repoFullName: cleanRepoName,
        baseBranch: cleanBase,
        enabled: payload.enabled,
        requirePrReview: payload.requirePrReview,
        allowDirectPush: payload.allowDirectPush,
        mergeStrategy: payload.mergeStrategy,
        updatedAt: nowIso,
      };
      db.githubRepos = [saved, ...db.githubRepos];
    }

    appendAudit(
      db,
      user,
      'CONFIGURE_GITHUB_PROJECT',
      `${saved.projectName} → ${saved.repoFullName} (base: ${saved.baseBranch}, merge: ${saved.mergeStrategy})`
    );
    if (db.githubConfig.autoNotifyGeneral) {
      notifyGeneralInformation(
        db,
        user,
        `Aturan GitHub project "${saved.projectName}" (${saved.repoFullName}) diperbarui: Base branch "${saved.baseBranch}", strategi "${saved.mergeStrategy.toUpperCase()}", status ${saved.enabled ? 'AKTIF' : 'NONAKTIF'}.`,
        saved.projectName
      );
    }
    writeDb(db);
    return saved;
  },

  async createPullRequest(payload: CreatePullRequestPayload): Promise<GitHubPullRequest> {
    await delay(140);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user || !canAccessTerminal(user.role)) {
      throw new ApiError('Role Viewer tidak dapat membuka Pull Request.', 403);
    }

    const repo = db.githubRepos.find((r) => r.id === payload.repoRuleId);
    if (!repo) throw new ApiError('Mapping project GitHub tidak ditemukan.', 404);
    if (!repo.enabled) {
      throw new ApiError(
        `Project "${repo.projectName}" belum diaktifkan untuk merge di Organization ${db.githubConfig.organization}.`,
        400
      );
    }

    const title = payload.title.trim();
    const sourceBranch = payload.sourceBranch.trim();
    if (!title || !sourceBranch) {
      throw new ApiError('Judul Pull Request dan source branch wajib diisi.', 400);
    }
    if (sourceBranch === repo.baseBranch) {
      throw new ApiError(
        `Source branch tidak boleh sama dengan base branch ("${repo.baseBranch}").`,
        400
      );
    }

    const nextNum =
      db.githubPullRequests.reduce((m, pr) => Math.max(m, pr.number), 100) + 1;
    const nowIso = new Date().toISOString();
    const created: GitHubPullRequest = {
      id: `pr-${nextNum}`,
      number: nextNum,
      title,
      repoRuleId: repo.id,
      repoFullName: repo.repoFullName,
      projectName: repo.projectName,
      sourceBranch,
      baseBranch: repo.baseBranch,
      authorUsername: user.username,
      authorRole: user.role,
      status: 'open',
      ciStatus: 'passing',
      commitCount: 3,
      linkedTaskCode: payload.linkedTaskCode?.trim() || undefined,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.githubPullRequests = [created, ...db.githubPullRequests];
    appendAudit(
      db,
      user,
      'OPEN_PULL_REQUEST',
      `PR #${created.number} ${created.repoFullName} (${created.sourceBranch} → ${created.baseBranch})`
    );
    if (db.githubConfig.autoNotifyGeneral) {
      notifyGeneralInformation(
        db,
        user,
        `GitHub PR #${created.number} dibuka pada "${created.repoFullName}": "${created.title}" (${created.sourceBranch} → ${created.baseBranch}).`,
        `PR #${created.number}`
      );
    }
    writeDb(db);
    return { ...created };
  },

  async approvePullRequest(prId: string): Promise<GitHubPullRequest> {
    await delay(110);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user || !canAccessTerminal(user.role)) {
      throw new ApiError('Role Viewer tidak dapat melakukan review PR.', 403);
    }
    if (!isManagerRole(user.role) && user.role !== 'qa') {
      throw new ApiError(
        'Approval Pull Request dilakukan oleh Superadmin, Project Manager, Admin, atau QA Engineer.',
        403
      );
    }

    const pr = db.githubPullRequests.find((p) => p.id === prId);
    if (!pr) throw new ApiError('Pull Request tidak ditemukan.', 404);
    if (pr.status === 'merged') {
      throw new ApiError(`PR #${pr.number} sudah di-merge.`, 400);
    }

    pr.status = 'approved';
    pr.reviewerUsername = user.username;
    pr.updatedAt = new Date().toISOString();

    appendAudit(
      db,
      user,
      'APPROVE_PULL_REQUEST',
      `PR #${pr.number} ${pr.repoFullName}`
    );
    if (db.githubConfig.autoNotifyGeneral) {
      notifyGeneralInformation(
        db,
        user,
        `GitHub PR #${pr.number} ("${pr.title}") telah DI-APPROVE untuk merge ke base branch "${pr.baseBranch}".`,
        `PR #${pr.number}`
      );
    }
    writeDb(db);
    return { ...pr };
  },

  async mergePullRequest(
    prId: string,
    strategy?: GitHubMergeStrategy
  ): Promise<GitHubPullRequest> {
    await delay(160);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user || !canAccessTerminal(user.role)) {
      throw new ApiError('Role Viewer tidak dapat melakukan merge.', 403);
    }

    const pr = db.githubPullRequests.find((p) => p.id === prId);
    if (!pr) throw new ApiError('Pull Request tidak ditemukan.', 404);
    if (pr.status === 'merged') {
      throw new ApiError(`PR #${pr.number} sudah di-merge sebelumnya.`, 400);
    }

    const repo = db.githubRepos.find((r) => r.id === pr.repoRuleId);
    if (repo && !repo.enabled) {
      throw new ApiError(
        `Project "${repo.projectName}" dinonaktifkan oleh Superadmin untuk fitur merge.`,
        403
      );
    }
    if (repo?.requirePrReview && pr.status !== 'approved' && user.role !== 'superadmin') {
      throw new ApiError(
        `Aturan "${repo.repoFullName}" mewajibkan PR di-Approve terlebih dahulu sebelum Merge.`,
        403
      );
    }

    const method = strategy ?? repo?.mergeStrategy ?? db.githubConfig.defaultMergeStrategy;
    pr.status = 'merged';
    pr.mergeMethod = method;
    pr.reviewerUsername = pr.reviewerUsername ?? user.username;
    pr.updatedAt = new Date().toISOString();

    appendAudit(
      db,
      user,
      'MERGE_PULL_REQUEST',
      `PR #${pr.number} → ${pr.baseBranch} via ${method.toUpperCase()} (${pr.repoFullName})`
    );
    notifyGeneralInformation(
      db,
      user,
      `MERGED · PR #${pr.number} "${pr.title}" (${pr.sourceBranch} → ${pr.baseBranch}) di ${pr.repoFullName} berhasil di-merge via ${method.toUpperCase()} oleh @${user.username}.`,
      `PR #${pr.number}`
    );
    writeDb(db);
    return { ...pr };
  },
};

