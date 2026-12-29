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
    label: 'Obsidian Indigo',
    uiMode: 'dark',
    swatch: '#0d1117',
    accentSwatch: '#5b50f6',
    secondarySwatch: '#a78bfa',
    previewImage: '/themes/github-dark.jpg',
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
    label: 'Studio Daylight',
    uiMode: 'light',
    swatch: '#f6f8fc',
    accentSwatch: '#4b3fe0',
    secondarySwatch: '#7c72ff',
    previewImage: '/themes/github-light.jpg',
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
    swatch: '#030408',
    accentSwatch: '#2563eb',
    secondarySwatch: '#60a5fa',
    previewImage: '/themes/tokyo-night.jpg',
    colors: {
      background: '#03050a',
      foreground: '#e2ecff',
      cursor: '#3b82f6',
      cursorAccent: '#03050a',
      selectionBackground: 'rgba(59, 130, 246, 0.36)',
      black: '#050811',
      red: '#f87171',
      green: '#4ade80',
      yellow: '#facc15',
      blue: '#3b82f6',
      magenta: '#818cf8',
      cyan: '#38bdf8',
      white: '#cbd5e1',
      brightBlack: '#334155',
      brightRed: '#fca5a5',
      brightGreen: '#86efac',
      brightYellow: '#fde047',
      brightBlue: '#60a5fa',
      brightMagenta: '#a5b4fc',
      brightCyan: '#7dd3fc',
      brightWhite: '#f8fafc',
    },
  },
  dracula: {
    id: 'dracula',
    label: 'Dracula Orchid',
    uiMode: 'dark',
    swatch: '#160a13',
    accentSwatch: '#e11d48',
    secondarySwatch: '#da70d6',
    previewImage: '/themes/dracula.jpg',
    colors: {
      background: '#140911',
      foreground: '#fdf2f8',
      cursor: '#ff2a5f',
      cursorAccent: '#140911',
      selectionBackground: 'rgba(225, 29, 72, 0.35)',
      black: '#1f0d1b',
      red: '#fb375e',
      green: '#50fa7b',
      yellow: '#f9a8d4',
      blue: '#e879f9',
      magenta: '#da70d6',
      cyan: '#f472b6',
      white: '#fce7f3',
      brightBlack: '#6b3b5b',
      brightRed: '#ff5c7c',
      brightGreen: '#69ff94',
      brightYellow: '#fbcfe8',
      brightBlue: '#f0abfc',
      brightMagenta: '#ec8be6',
      brightCyan: '#f9a8d4',
      brightWhite: '#ffffff',
    },
  },
  monokai: {
    id: 'monokai',
    label: 'Monokai Ember',
    uiMode: 'dark',
    swatch: '#272822',
    accentSwatch: '#f92672',
    secondarySwatch: '#a6e22e',
    previewImage: '/themes/monokai.jpg',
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
  'nord-frost': {
    id: 'nord-frost',
    label: 'Nordic Frost',
    uiMode: 'dark',
    swatch: '#2e3440',
    accentSwatch: '#5e81ac',
    secondarySwatch: '#88c0d0',
    previewImage: '/themes/nord-frost.jpg',
    colors: {
      background: '#242933',
      foreground: '#eceff4',
      cursor: '#88c0d0',
      cursorAccent: '#242933',
      selectionBackground: 'rgba(136, 192, 208, 0.28)',
      black: '#3b4252',
      red: '#bf616a',
      green: '#a3be8c',
      yellow: '#ebcb8b',
      blue: '#81a1c1',
      magenta: '#b48ead',
      cyan: '#88c0d0',
      white: '#e5e9f0',
      brightBlack: '#4c566a',
      brightRed: '#d08770',
      brightGreen: '#a3be8c',
      brightYellow: '#ebcb8b',
      brightBlue: '#5e81ac',
      brightMagenta: '#b48ead',
      brightCyan: '#8fbcbb',
      brightWhite: '#eceff4',
    },
  },
  'emerald-ops': {
    id: 'emerald-ops',
    label: 'Emerald Ops',
    uiMode: 'dark',
    swatch: '#0b1613',
    accentSwatch: '#10b981',
    secondarySwatch: '#34d399',
    previewImage: '/themes/emerald-ops.jpg',
    colors: {
      background: '#08120f',
      foreground: '#e2f5ed',
      cursor: '#10b981',
      cursorAccent: '#08120f',
      selectionBackground: 'rgba(16, 185, 129, 0.28)',
      black: '#13241f',
      red: '#f87171',
      green: '#34d399',
      yellow: '#fbbf24',
      blue: '#38bdf8',
      magenta: '#a78bfa',
      cyan: '#2dd4bf',
      white: '#d1fae5',
      brightBlack: '#4b6b61',
      brightRed: '#fca5a5',
      brightGreen: '#6ee7b7',
      brightYellow: '#fde68a',
      brightBlue: '#7dd3fc',
      brightMagenta: '#c4b5fd',
      brightCyan: '#5eead4',
      brightWhite: '#ecfdf5',
    },
  },
  'solar-paper': {
    id: 'solar-paper',
    label: 'Solar Paper',
    uiMode: 'light',
    swatch: '#fdf6e3',
    accentSwatch: '#268bd2',
    secondarySwatch: '#2aa198',
    previewImage: '/themes/solar-paper.jpg',
    colors: {
      background: '#fdf6e3',
      foreground: '#1f2b33',
      cursor: '#268bd2',
      cursorAccent: '#fdf6e3',
      selectionBackground: 'rgba(38, 139, 210, 0.22)',
      black: '#073642',
      red: '#dc322f',
      green: '#859900',
      yellow: '#b58900',
      blue: '#268bd2',
      magenta: '#d33682',
      cyan: '#2aa198',
      white: '#586e75',
      brightBlack: '#657b83',
      brightRed: '#cb4b16',
      brightGreen: '#859900',
      brightYellow: '#b58900',
      brightBlue: '#268bd2',
      brightMagenta: '#6c71c4',
      brightCyan: '#2aa198',
      brightWhite: '#002b36',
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

