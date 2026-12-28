/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import type { ITheme } from '@xterm/xterm';

export type AppRoute = 'landing' | 'login' | 'portal';

export type PortalView = 'dashboard' | 'terminal' | 'nodes' | 'users' | 'audit';

export type TerminalMode = 'tmux' | 'shell';

export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'idle';

export type UserRole = 'superadmin' | 'admin' | 'developer' | 'viewer';

export type AiCliId =
  | 'shell'
  | 'claude'
  | 'gemini'
  | 'codex'
  | 'opencode'
  | 'aider'
  | 'ollama';

export type InstalledAiCliId = Exclude<AiCliId, 'shell'>;

export interface InstalledAiCli {
  id: InstalledAiCliId;
  name: string;
  command: string;
  version: string;
  binaryPath: string;
}

export type NodeConnectionType = 'agent' | 'ssh';
export type NodeStatus = 'online' | 'offline';

export interface NodeMetrics {
  cpuPercent: number;
  ramUsedGb: number;
  ramTotalGb: number;
  diskUsedPercent: number;
  loadAvg: string;
  uptime: string;
}

export interface PcNode {
  id: string;
  name: string;
  hostname: string;
  ipAddress: string;
  os: string;
  region: string;
  connectionType: NodeConnectionType;
  targetLinuxUser: string;
  status: NodeStatus;
  metrics: NodeMetrics;
  installedClis: InstalledAiCli[];
  hasCredentials: boolean;
  enrollmentToken?: string;
  createdAt: string;
}

export interface SdaUser {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
  active: boolean;
  assignedNodeIds: string[];
  createdAt: string;
  lastLoginAt?: string;
}

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
  assignedNodeIds: string[];
  mode: 'dummy' | 'live';
}

export type SessionActivity = 'running' | 'waiting_input' | 'idle';

export interface SessionInfo {
  nodeId: string;
  mode: TerminalMode;
  name: string;
  launcher: AiCliId;
  launcherLabel: string;
  startupCommand?: string;
  cwd: string;
  ownerUsername: string;
  createdAt: string;
  windows: number;
  activity: SessionActivity;
}

export interface SessionRef {
  nodeId: string;
  mode: TerminalMode;
  name: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorUsername: string;
  actorRole: UserRole;
  action: string;
  target: string;
  nodeName?: string;
  status: 'ok' | 'denied';
}

export type TerminalThemeId =
  | 'github-dark'
  | 'github-light'
  | 'tokyo-night'
  | 'dracula'
  | 'monokai';

export interface TerminalThemePreset {
  id: TerminalThemeId;
  label: string;
  uiMode: 'dark' | 'light';
  swatch: string;
  colors: ITheme;
}

export interface TerminalSize {
  cols: number;
  rows: number;
}

export interface CreateNodePayload {
  name: string;
  hostname: string;
  ipAddress: string;
  os: string;
  region: string;
  connectionType: NodeConnectionType;
  targetLinuxUser: string;
  sshPassword?: string;
}

export interface CreateUserPayload {
  username: string;
  displayName: string;
  password: string;
  role: UserRole;
  assignedNodeIds: string[];
}

export interface CreateSessionPayload {
  nodeId: string;
  mode: TerminalMode;
  name: string;
  launcher?: AiCliId;
  startupCommand?: string;
  cwd: string;
}

