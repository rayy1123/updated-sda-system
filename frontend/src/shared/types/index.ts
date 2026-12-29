/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import type { ITheme } from '@xterm/xterm';

export type AppRoute = 'landing' | 'login' | 'portal';

export type LanguageId =
  | 'id'
  | 'en'
  | 'jp'
  | 'kr'
  | 'zh'
  | 'de'
  | 'fr'
  | 'es'
  | 'pt'
  | 'ar';

export type PortalView =
  | 'dashboard'
  | 'tasks'
  | 'cicd'
  | 'github'
  | 'chat'
  | 'terminal'
  | 'nodes'
  | 'users'
  | 'audit';

export type TerminalMode = 'tmux' | 'shell';

export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'idle';

export type UserRole =
  | 'superadmin'
  | 'project_manager'
  | 'admin'
  | 'frontend'
  | 'backend'
  | 'qa'
  | 'developer'
  | 'viewer';

export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done';
export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low';

export interface TeamTask {
  id: string;
  code: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  targetRole: UserRole;
  assigneeUsername: string;
  createdByUsername: string;
  nodeId: string;
  tmuxSessionName: string;
  launcher: AiCliId;
  cwd: string;
  qaNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskPayload {
  title: string;
  description: string;
  priority: TaskPriority;
  targetRole: UserRole;
  assigneeUsername: string;
  nodeId: string;
  tmuxSessionName: string;
  launcher?: AiCliId;
  cwd?: string;
}

export interface UpdateTaskPayload {
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeUsername?: string;
  nodeId?: string;
  tmuxSessionName?: string;
  qaNote?: string;
}

export type PipelineStageId = 'ci' | 'staging' | 'deploy';
export type PipelineStageStatus = 'pending' | 'running' | 'passed' | 'failed' | 'waiting_approval';
export type PipelineOverallStatus = 'running' | 'awaiting_approval' | 'deployed' | 'failed';

export interface PipelineStage {
  id: PipelineStageId;
  label: string;
  nodeId: string;
  status: PipelineStageStatus;
  durationSec?: number;
  startedAt?: string;
  finishedAt?: string;
  logs: string[];
}

export interface PipelineConfig {
  autoDeployStaging: boolean;
  requireQaApprovalForProd: boolean;
  testCommand: string;
  buildCommand: string;
}

export interface PipelineRun {
  id: string;
  code: string;
  branch: string;
  commitHash: string;
  summary: string;
  linkedTaskCode?: string;
  triggeredByUsername: string;
  ciNodeId: string;
  stagingNodeId: string;
  deployTargetLabel: string;
  overallStatus: PipelineOverallStatus;
  stages: PipelineStage[];
  approvedByUsername?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePipelinePayload {
  branch: string;
  summary: string;
  linkedTaskCode?: string;
  ciNodeId: string;
  stagingNodeId: string;
  deployTargetLabel: string;
  autoDeployStaging: boolean;
}

export type ChatMessageKind = 'user' | 'system_progress';
export type ChatProgressCategory = 'task' | 'cicd' | 'infra' | 'qa' | 'github';

export interface ChatGroup {
  id: string;
  slug: string;
  name: string;
  description: string;
  autoNotifyCategories: ChatProgressCategory[];
  unreadCount: number;
  createdByUsername: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  groupId: string;
  kind: ChatMessageKind;
  category?: ChatProgressCategory;
  senderUsername: string;
  senderDisplayName: string;
  senderRole: UserRole;
  content: string;
  tag?: string;
  refLabel?: string;
  refView?: PortalView;
  createdAt: string;
}

export interface CreateChatGroupPayload {
  name: string;
  description: string;
  autoNotifyCategories: ChatProgressCategory[];
}

export interface SendChatMessagePayload {
  groupId: string;
  content: string;
  tag?: string;
  refLabel?: string;
}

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
  code: string;
  name: string;
  hostname: string;
  ipAddress: string;
  os: string;
  region: string;
  connectionType: NodeConnectionType;
  targetLinuxUser: string;
  status: NodeStatus;
  maxTmuxSlots: number;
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
  | 'monokai'
  | 'nord-frost'
  | 'emerald-ops'
  | 'solar-paper';

export interface TerminalThemePreset {
  id: TerminalThemeId;
  label: string;
  uiMode: 'dark' | 'light';
  swatch: string;
  accentSwatch: string;
  secondarySwatch: string;
  previewImage: string;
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
  ownerUsername?: string;
}

export interface PcProject {
  id: string;
  nodeId: string;
  name: string;
  path: string;
  branch?: string;
  createdByUsername?: string;
  createdByRole?: UserRole;
  createdAt: string;
}

export interface CreateProjectPayload {
  nodeId: string;
  name: string;
  path?: string;
  branch?: string;
}

export type GitHubMergeStrategy = 'squash' | 'merge' | 'rebase';
export type GitHubMcpTransport = 'stdio' | 'http_sse';
export type GitHubPrStatus = 'open' | 'approved' | 'merged' | 'closed';

export interface GitHubMcpConfig {
  organization: string;
  mcpServerName: string;
  mcpTransport: GitHubMcpTransport;
  mcpEndpoint: string;
  mcpStatus: 'connected' | 'disconnected';
  defaultMergeStrategy: GitHubMergeStrategy;
  autoNotifyGeneral: boolean;
  exposedTools: string[];
  tokenMasked: string;
  updatedByUsername: string;
  updatedAt: string;
}

export interface GitHubRepoRule {
  id: string;
  projectId: string;
  projectName: string;
  nodeId: string;
  repoFullName: string;
  baseBranch: string;
  enabled: boolean;
  requirePrReview: boolean;
  allowDirectPush: boolean;
  mergeStrategy: GitHubMergeStrategy;
  updatedAt: string;
}

export interface GitHubPullRequest {
  id: string;
  number: number;
  title: string;
  repoRuleId: string;
  repoFullName: string;
  projectName: string;
  sourceBranch: string;
  baseBranch: string;
  authorUsername: string;
  authorRole: UserRole;
  reviewerUsername?: string;
  status: GitHubPrStatus;
  mergeMethod?: GitHubMergeStrategy;
  ciStatus: 'passing' | 'pending' | 'failed';
  commitCount: number;
  linkedTaskCode?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePullRequestPayload {
  repoRuleId: string;
  title: string;
  sourceBranch: string;
  linkedTaskCode?: string;
}



