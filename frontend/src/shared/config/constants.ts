/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import type {
  AiCliId,
  ChatProgressCategory,
  InstalledAiCli,
  InstalledAiCliId,
  PipelineStageStatus,
  TaskPriority,
  TaskStatus,
  TerminalMode,
  TerminalThemeId,
  TerminalThemePreset,
  UserRole,
} from '../types';

export const TERMINAL_THEMES: Record<TerminalThemeId, TerminalThemePreset> = {
  'github-dark': {
    id: 'github-dark',
    label: 'GitHub Dark',
    uiMode: 'dark',
    swatch: '#0d1117',
    colors: {
      background: '#0d1117',
      foreground: '#e6edf3',
      cursor: '#2f81f7',
      cursorAccent: '#0d1117',
      selectionBackground: 'rgba(47, 129, 247, 0.35)',
      black: '#484f58',
      red: '#ff7b72',
      green: '#3fb950',
      yellow: '#d29922',
      blue: '#58a6ff',
      magenta: '#bc8cff',
      cyan: '#39c5cf',
      white: '#b1bac4',
      brightBlack: '#6e7681',
      brightRed: '#ffa198',
      brightGreen: '#56d364',
      brightYellow: '#e3b341',
      brightBlue: '#79c0ff',
      brightMagenta: '#d2a8ff',
      brightCyan: '#56d4dd',
      brightWhite: '#f0f6fc',
    },
  },
  'github-light': {
    id: 'github-light',
    label: 'GitHub Light',
    uiMode: 'light',
    swatch: '#ffffff',
    colors: {
      background: '#ffffff',
      foreground: '#1f2328',
      cursor: '#0969da',
      cursorAccent: '#ffffff',
      selectionBackground: 'rgba(9, 105, 218, 0.22)',
      black: '#24292f',
      red: '#cf222e',
      green: '#116329',
      yellow: '#4d2d00',
      blue: '#0969da',
      magenta: '#8250df',
      cyan: '#1b7c83',
      white: '#6e7781',
      brightBlack: '#57606a',
      brightRed: '#a40e26',
      brightGreen: '#1a7f37',
      brightYellow: '#633c01',
      brightBlue: '#218bff',
      brightMagenta: '#a475f9',
      brightCyan: '#3192aa',
      brightWhite: '#8c959f',
    },
  },
  'tokyo-night': {
    id: 'tokyo-night',
    label: 'Tokyo Night',
    uiMode: 'dark',
    swatch: '#1a1b26',
    colors: {
      background: '#1a1b26',
      foreground: '#c0caf5',
      cursor: '#7aa2f7',
      cursorAccent: '#1a1b26',
      selectionBackground: 'rgba(122, 162, 247, 0.3)',
      black: '#15161e',
      red: '#f7768e',
      green: '#9ece6a',
      yellow: '#e0af68',
      blue: '#7aa2f7',
      magenta: '#bb9af7',
      cyan: '#7dcfff',
      white: '#a9b1d6',
      brightBlack: '#414868',
      brightRed: '#f7768e',
      brightGreen: '#9ece6a',
      brightYellow: '#e0af68',
      brightBlue: '#7aa2f7',
      brightMagenta: '#bb9af7',
      brightCyan: '#7dcfff',
      brightWhite: '#c0caf5',
    },
  },
  dracula: {
    id: 'dracula',
    label: 'Dracula',
    uiMode: 'dark',
    swatch: '#282a36',
    colors: {
      background: '#282a36',
      foreground: '#f8f8f2',
      cursor: '#bd93f9',
      cursorAccent: '#282a36',
      selectionBackground: 'rgba(189, 147, 249, 0.3)',
      black: '#21222c',
      red: '#ff5555',
      green: '#50fa7b',
      yellow: '#f1fa8c',
      blue: '#bd93f9',
      magenta: '#ff79c6',
      cyan: '#8be9fd',
      white: '#f8f8f2',
      brightBlack: '#6272a4',
      brightRed: '#ff6e6e',
      brightGreen: '#69ff94',
      brightYellow: '#ffffa5',
      brightBlue: '#d6acff',
      brightMagenta: '#ff92df',
      brightCyan: '#a4ffff',
      brightWhite: '#ffffff',
    },
  },
  monokai: {
    id: 'monokai',
    label: 'Monokai',
    uiMode: 'dark',
    swatch: '#272822',
    colors: {
      background: '#272822',
      foreground: '#f8f8f2',
      cursor: '#f92672',
      cursorAccent: '#272822',
      selectionBackground: 'rgba(249, 38, 114, 0.3)',
      black: '#272822',
      red: '#f92672',
      green: '#a6e22e',
      yellow: '#f4bf75',
      blue: '#66d9ef',
      magenta: '#ae81ff',
      cyan: '#a1efe4',
      white: '#f8f8f2',
      brightBlack: '#75715e',
      brightRed: '#f92672',
      brightGreen: '#a6e22e',
      brightYellow: '#f4bf75',
      brightBlue: '#66d9ef',
      brightMagenta: '#ae81ff',
      brightCyan: '#a1efe4',
      brightWhite: '#f9f8f5',
    },
  },
};

export const TERMINAL_THEME_LIST: TerminalThemePreset[] = Object.values(TERMINAL_THEMES);

export const AI_CLI_CATALOG: Record<InstalledAiCliId, InstalledAiCli> = {
  claude: {
    id: 'claude',
    name: 'Claude Code',
    command: 'claude',
    version: 'v1.0.24',
    binaryPath: '/usr/local/bin/claude',
  },
  gemini: {
    id: 'gemini',
    name: 'Gemini CLI',
    command: 'gemini',
    version: 'v0.4.1',
    binaryPath: '/usr/local/bin/gemini',
  },
  codex: {
    id: 'codex',
    name: 'Codex CLI',
    command: 'codex',
    version: 'v0.18.0',
    binaryPath: '/usr/local/bin/codex',
  },
  opencode: {
    id: 'opencode',
    name: 'OpenCode',
    command: 'opencode',
    version: 'v0.9.3',
    binaryPath: '/home/ubuntu/.local/bin/opencode',
  },
  aider: {
    id: 'aider',
    name: 'Aider',
    command: 'aider',
    version: 'v0.82.1',
    binaryPath: '/home/ubuntu/.local/bin/aider',
  },
  ollama: {
    id: 'ollama',
    name: 'Ollama',
    command: 'ollama run',
    version: 'v0.6.5',
    binaryPath: '/usr/local/bin/ollama',
  },
};

export const AI_CLI_CATALOG_LIST: InstalledAiCli[] = Object.values(AI_CLI_CATALOG);

export const ROLE_LABELS: Record<UserRole, string> = {
  superadmin: 'Superadmin',
  project_manager: 'Project Manager',
  admin: 'Ops Admin',
  frontend: 'Frontend',
  backend: 'Backend',
  qa: 'QA Engineer',
  developer: 'Developer',
  viewer: 'Viewer',
};

export const ROLE_LOGO_PATHS: Record<UserRole, string> = {
  superadmin: '/roles/role-superadmin.svg',
  project_manager: '/roles/role-project_manager.svg',
  admin: '/roles/role-admin.svg',
  frontend: '/roles/role-frontend.svg',
  backend: '/roles/role-backend.svg',
  qa: '/roles/role-qa.svg',
  developer: '/roles/role-developer.svg',
  viewer: '/roles/role-viewer.svg',
};

export const CLI_LOGO_PATHS: Record<AiCliId, string> = {
  claude: '/cli/claude.svg',
  gemini: '/cli/gemini.svg',
  codex: '/cli/codex.svg',
  opencode: '/cli/opencode.svg',
  aider: '/cli/aider.png',
  ollama: '/cli/ollama.svg',
  shell: '/cli/bash.svg',
};

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'Todo',
  in_progress: 'In Progress',
  in_review: 'In Review (QA)',
  done: 'Done',
};

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export const PIPELINE_STAGE_STATUS_LABELS: Record<PipelineStageStatus, string> = {
  pending: 'Menunggu',
  running: 'Berjalan',
  passed: 'Lolos',
  failed: 'Gagal',
  waiting_approval: 'Butuh Approval',
};

export const CHAT_CATEGORY_LABELS: Record<ChatProgressCategory, string> = {
  task: 'Task Progress',
  cicd: 'CI/CD & Deploy',
  qa: 'QA & Staging',
  infra: 'Server PC & tmux',
  github: 'GitHub & MCP',
};

export function isManagerRole(role?: UserRole): boolean {
  return role === 'superadmin' || role === 'project_manager' || role === 'admin';
}

export function isEngineerRole(role?: UserRole): boolean {
  return (
    role === 'frontend' ||
    role === 'backend' ||
    role === 'qa' ||
    role === 'developer'
  );
}

export function canAccessTerminal(role?: UserRole): boolean {
  return Boolean(role && role !== 'viewer');
}

export const USERNAME_REGEX = /^[a-z_][a-z0-9_-]{0,31}$/;
export const SESSION_NAME_REGEX = /^[a-zA-Z0-9_-]{1,32}$/;

export function makeSessionKey(
  nodeId: string,
  mode: TerminalMode,
  sessionName: string
): string {
  return `${nodeId}:${mode}:${sessionName}`;
}

