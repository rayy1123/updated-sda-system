/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import {
  AI_CLI_CATALOG,
  AI_CLI_CATALOG_LIST,
  SESSION_NAME_REGEX,
  USERNAME_REGEX,
} from '../config/constants';
import type {
  AiCliId,
  AuditLogEntry,
  AuthUser,
  CreateNodePayload,
  CreateSessionPayload,
  CreateUserPayload,
  PcNode,
  SdaUser,
  SessionInfo,
  TerminalMode,
  UserRole,
} from '../types';

const STORAGE_DB_KEY = 'sda.dummy.fleet.v3';
const STORAGE_AUTH_KEY = 'sda.dummy.auth.v3';
const MAX_LOGIN_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;

interface DummyUserRecord extends SdaUser {
  demoPassword: string;
}

interface DummyDatabase {
  users: DummyUserRecord[];
  nodes: PcNode[];
  sessions: SessionInfo[];
  auditLogs: AuditLogEntry[];
}

function buildInitialDb(): DummyDatabase {
  const nodes: PcNode[] = [
    {
      id: 'node-laptop',
      name: 'Ubuntu Laptop Utama',
      hostname: 'ubuntu-laptop',
      ipAddress: '192.168.1.24',
      os: 'Ubuntu 24.04.2 LTS',
      region: 'Local LAN',
      connectionType: 'agent',
      targetLinuxUser: 'kupil',
      status: 'online',
      metrics: {
        cpuPercent: 18,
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
      enrollmentToken: 'sda_tok_laptop_9a72e1c4',
      createdAt: '2026-12-20T08:00:00+07:00',
    },
    {
      id: 'node-gpu',
      name: 'Workstation AI GPU',
      hostname: 'workstation-gpu',
      ipAddress: '10.10.2.15',
      os: 'Ubuntu 24.04.2 LTS · RTX 4090',
      region: 'Office Rack',
      connectionType: 'agent',
      targetLinuxUser: 'devteam',
      status: 'online',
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
      enrollmentToken: 'sda_tok_gpu_4f81bc20',
      createdAt: '2026-12-21T10:30:00+07:00',
    },
    {
      id: 'node-vps',
      name: 'VPS Staging SG',
      hostname: 'vps-staging-01',
      ipAddress: '103.150.22.41',
      os: 'Ubuntu 22.04.5 LTS',
      region: 'Singapore',
      connectionType: 'ssh',
      targetLinuxUser: 'deploy',
      status: 'online',
      metrics: {
        cpuPercent: 12,
        ramUsedGb: 2.3,
        ramTotalGb: 8,
        diskUsedPercent: 39,
        loadAvg: '0.24, 0.31, 0.28',
        uptime: '47d 14h 05m',
      },
      installedClis: [AI_CLI_CATALOG.gemini],
      hasCredentials: true,
      createdAt: '2026-12-22T14:15:00+07:00',
    },
    {
      id: 'node-lab',
      name: 'Mini PC Home Lab',
      hostname: 'mini-pc-lab',
      ipAddress: '192.168.1.88',
      os: 'Ubuntu 24.04 LTS',
      region: 'Local LAN',
      connectionType: 'agent',
      targetLinuxUser: 'labuser',
      status: 'offline',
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
      enrollmentToken: 'sda_tok_lab_7d10aa89',
      createdAt: '2026-12-24T09:00:00+07:00',
    },
  ];

  const users: DummyUserRecord[] = [
    {
      id: 'usr-superadmin',
      username: 'superadmin',
      displayName: 'Owner SDA (Superadmin)',
      role: 'superadmin',
      active: true,
      assignedNodeIds: nodes.map((n) => n.id),
      demoPassword: 'superadmin',
      createdAt: '2026-12-20T07:00:00+07:00',
      lastLoginAt: '2026-12-28T15:05:00+07:00',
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
      id: 'usr-dev',
      username: 'budi',
      displayName: 'Budi Santoso (Developer)',
      role: 'developer',
      active: true,
      assignedNodeIds: ['node-gpu', 'node-vps'],
      demoPassword: 'budi',
      createdAt: '2026-12-22T11:00:00+07:00',
      lastLoginAt: '2026-12-28T13:45:00+07:00',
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
    // --- Ubuntu Laptop Utama: tmux + Plain Bash ---
    {
      nodeId: 'node-laptop',
      mode: 'tmux',
      name: 'claude-refactor',
      launcher: 'claude',
      launcherLabel: 'Claude Code',
      cwd: '~/projects/sda-web',
      ownerUsername: 'superadmin',
      createdAt: '2026-12-28T09:10:00+07:00',
      windows: 2,
      activity: 'running',
    },
    {
      nodeId: 'node-laptop',
      mode: 'tmux',
      name: 'gemini-review',
      launcher: 'gemini',
      launcherLabel: 'Gemini CLI',
      cwd: '~/projects/sda-web',
      ownerUsername: 'admin',
      createdAt: '2026-12-28T10:05:00+07:00',
      windows: 1,
      activity: 'waiting_input',
    },
    {
      nodeId: 'node-laptop',
      mode: 'tmux',
      name: 'dev-server',
      launcher: 'shell',
      launcherLabel: 'tmux Shell',
      cwd: '~/projects/sda-web',
      ownerUsername: 'superadmin',
      createdAt: '2026-12-28T11:20:00+07:00',
      windows: 1,
      activity: 'idle',
    },
    {
      nodeId: 'node-laptop',
      mode: 'shell',
      name: 'quick-bash',
      launcher: 'shell',
      launcherLabel: 'Plain Bash',
      cwd: '~/projects/sda-web',
      ownerUsername: 'superadmin',
      createdAt: '2026-12-28T14:00:00+07:00',
      windows: 1,
      activity: 'idle',
    },
    // --- Workstation AI GPU: tmux + Plain Bash ---
    {
      nodeId: 'node-gpu',
      mode: 'tmux',
      name: 'opencode-api',
      launcher: 'opencode',
      launcherLabel: 'OpenCode',
      cwd: '~/workspace/backend-service',
      ownerUsername: 'budi',
      createdAt: '2026-12-28T12:00:00+07:00',
      windows: 2,
      activity: 'running',
    },
    {
      nodeId: 'node-gpu',
      mode: 'tmux',
      name: 'aider-tests',
      launcher: 'aider',
      launcherLabel: 'Aider',
      cwd: '~/workspace/ml-pipeline',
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
    // --- VPS Staging SG: tmux + Plain Bash ---
    {
      nodeId: 'node-vps',
      mode: 'tmux',
      name: 'staging-gemini',
      launcher: 'gemini',
      launcherLabel: 'Gemini CLI',
      cwd: '/srv/sda',
      ownerUsername: 'budi',
      createdAt: '2026-12-28T13:15:00+07:00',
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
      ownerUsername: 'budi',
      createdAt: '2026-12-28T13:30:00+07:00',
      windows: 1,
      activity: 'idle',
    },
  ];

  const auditLogs: AuditLogEntry[] = [
    {
      id: 'aud-1',
      timestamp: '2026-12-28T15:05:00+07:00',
      actorUsername: 'superadmin',
      actorRole: 'superadmin',
      action: 'LOGIN',
      target: 'SDA Portal',
      status: 'ok',
    },
    {
      id: 'aud-2',
      timestamp: '2026-12-28T14:42:00+07:00',
      actorUsername: 'budi',
      actorRole: 'developer',
      action: 'LAUNCH_AI_AGENT',
      target: 'tmux:opencode-api (OpenCode)',
      nodeName: 'Workstation AI GPU',
      status: 'ok',
    },
    {
      id: 'aud-3',
      timestamp: '2026-12-28T14:20:00+07:00',
      actorUsername: 'budi',
      actorRole: 'developer',
      action: 'OPEN_PLAIN_SHELL',
      target: 'shell:gpu-bash (Plain Bash)',
      nodeName: 'Workstation AI GPU',
      status: 'ok',
    },
    {
      id: 'aud-4',
      timestamp: '2026-12-28T13:50:00+07:00',
      actorUsername: 'budi',
      actorRole: 'developer',
      action: 'KILL_SESSION_DENIED',
      target: 'tmux:aider-tests (milik admin)',
      nodeName: 'Workstation AI GPU',
      status: 'denied',
    },
    {
      id: 'aud-5',
      timestamp: '2026-12-28T11:10:00+07:00',
      actorUsername: 'superadmin',
      actorRole: 'superadmin',
      action: 'REGISTER_NODE',
      target: 'VPS Staging SG (103.150.22.41)',
      nodeName: 'VPS Staging SG',
      status: 'ok',
    },
  ];

  return { users, nodes, sessions, auditLogs };
}

let failedLoginTimestamps: number[] = [];

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function readDb(): DummyDatabase {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_DB_KEY);
    if (raw) {
      return JSON.parse(raw) as DummyDatabase;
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
    window.sessionStorage.setItem(STORAGE_DB_KEY, JSON.stringify(db));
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

    const newNode: PcNode = {
      id,
      name,
      hostname,
      ipAddress,
      os: payload.os.trim() || 'Ubuntu 24.04 LTS',
      region: payload.region.trim() || 'Local LAN',
      connectionType: payload.connectionType,
      targetLinuxUser,
      status: 'online',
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
    writeDb(db);
    return newNode;
  },

  async rescanNodeClis(nodeId: string): Promise<PcNode> {
    await delay(320);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user || (user.role !== 'superadmin' && user.role !== 'admin')) {
      throw new ApiError('Hanya Superadmin/Admin yang dapat memindai ulang AI CLI PC.', 403);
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
    db.sessions = db.sessions.filter((s) => s.nodeId !== nodeId);
    for (const u of db.users) {
      u.assignedNodeIds = u.assignedNodeIds.filter((id) => id !== nodeId);
    }

    appendAudit(db, user, 'DELETE_NODE', `${node.name} (${node.hostname})`, node.name);
    writeDb(db);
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

    const created: SessionInfo = {
      nodeId: payload.nodeId,
      mode: payload.mode,
      name,
      launcher: effectiveLauncher,
      launcherLabel,
      startupCommand,
      cwd: payload.cwd.trim() || '~/projects/sda-web',
      ownerUsername: user.username,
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

    if (user.role === 'developer' && session.ownerUsername !== user.username) {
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
        `Developer hanya bisa Kill sesi miliknya sendiri (sesi ini milik "${session.ownerUsername}"). Gunakan Detach saja.`,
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

    if (user.role === 'developer' && session.ownerUsername !== user.username) {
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
        `Developer hanya bisa mengganti nama sesi miliknya sendiri (sesi ini milik "${session.ownerUsername}").`,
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
    if (!user || (user.role !== 'superadmin' && user.role !== 'admin')) {
      throw new ApiError('Akses ditolak.', 403);
    }

    return db.users
      .filter((u) => {
        if (user.role === 'superadmin') return true;
        return u.role === 'developer' || u.role === 'viewer';
      })
      .map(toPublicUser);
  },

  async createUser(payload: CreateUserPayload): Promise<SdaUser> {
    await delay(150);
    const db = readDb();
    const actor = getCurrentAuthUserFromStorage(db);
    if (!actor || (actor.role !== 'superadmin' && actor.role !== 'admin')) {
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
      actor.role === 'admin' &&
      (payload.role === 'superadmin' || payload.role === 'admin')
    ) {
      throw new ApiError('Admin hanya dapat membuat akun Developer atau Viewer.', 403);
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
    if (!actor || (actor.role !== 'superadmin' && actor.role !== 'admin')) {
      throw new ApiError('Anda tidak memiliki izin mengubah akses user.', 403);
    }

    const target = db.users.find((u) => u.id === userId);
    if (!target) throw new ApiError('User tidak ditemukan.', 404);

    if (target.id === actor.id && updates.active === false) {
      throw new ApiError('Anda tidak bisa menonaktifkan akun sendiri.', 400);
    }
    if (
      actor.role === 'admin' &&
      (target.role === 'superadmin' || target.role === 'admin')
    ) {
      throw new ApiError(
        'Admin tidak dapat mengubah akun Superadmin atau Admin lain.',
        403
      );
    }

    if (updates.role) {
      if (
        actor.role === 'admin' &&
        (updates.role === 'superadmin' || updates.role === 'admin')
      ) {
        throw new ApiError('Admin hanya dapat mengatur role Developer atau Viewer.', 403);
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

  async listAuditLogs(): Promise<AuditLogEntry[]> {
    await delay(80);
    const db = readDb();
    const user = getCurrentAuthUserFromStorage(db);
    if (!user || (user.role !== 'superadmin' && user.role !== 'admin')) {
      throw new ApiError(
        'Hanya Superadmin dan Admin yang dapat melihat Audit Log.',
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
};

