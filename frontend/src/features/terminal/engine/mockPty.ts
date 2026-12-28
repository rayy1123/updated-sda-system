/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { makeSessionKey } from '../../../shared/config/constants';
import { getDummySessionsForNodeSnapshot } from '../../../shared/services/mockApi';
import type {
  AiCliId,
  ConnectionStatus,
  TerminalMode,
  TerminalSize,
} from '../../../shared/types';

const ANSI = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  cyan: '\x1b[36m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  red: '\x1b[31m',
};

const BUILTIN_COMMANDS = [
  'help',
  'ls',
  'll',
  'pwd',
  'whoami',
  'hostname',
  'uname',
  'date',
  'tmux',
  'status',
  'neofetch',
  'echo',
  'clear',
  'exit',
];

export interface MockPtySessionContext {
  nodeId: string;
  nodeName: string;
  hostname: string;
  targetLinuxUser: string;
  sdaUsername: string;
  mode: TerminalMode;
  sessionName: string;
  launcher: AiCliId;
  launcherLabel: string;
  startupCommand?: string;
  cwd: string;
}

interface PersistedSessionState {
  scrollback: string;
  history: string[];
  cwd: string;
  initialized: boolean;
}

const persistedPtyMemory = new Map<string, PersistedSessionState>();

export function clearPersistedMockPty(sessionKey?: string): void {
  if (sessionKey) {
    persistedPtyMemory.delete(sessionKey);
  } else {
    persistedPtyMemory.clear();
  }
}

export function renamePersistedMockPty(oldKey: string, newKey: string): void {
  if (oldKey === newKey) return;
  const existing = persistedPtyMemory.get(oldKey);
  if (existing) {
    persistedPtyMemory.set(newKey, existing);
    persistedPtyMemory.delete(oldKey);
  }
}

export interface MockPtyCallbacks {
  onOutput: (chunk: string) => void;
  onStatus: (status: ConnectionStatus) => void;
  onPlainShellExit?: (currentSessionName: string) => void;
}

export class MockPtyConnection {
  private readonly ctx: MockPtySessionContext;
  private readonly callbacks: MockPtyCallbacks;
  private readonly state: PersistedSessionState;

  private connected = false;
  private disposed = false;
  private connectTimer: number | null = null;
  private lineBuffer = '';
  private historyIndex = -1;
  private size: TerminalSize = { cols: 80, rows: 24 };

  constructor(ctx: MockPtySessionContext, callbacks: MockPtyCallbacks) {
    this.ctx = ctx;
    this.callbacks = callbacks;

    const key = makeSessionKey(ctx.nodeId, ctx.mode, ctx.sessionName);
    let existing = persistedPtyMemory.get(key);
    if (!existing) {
      existing = {
        scrollback: '',
        history: [],
        cwd: ctx.cwd || '~/projects/sda-web',
        initialized: false,
      };
      persistedPtyMemory.set(key, existing);
    }
    this.state = existing;
  }

  connect(): void {
    if (this.disposed) return;
    this.clearTimers();
    this.connected = false;
    this.callbacks.onStatus('connecting');

    this.connectTimer = window.setTimeout(() => {
      if (this.disposed) return;
      this.connected = true;
      this.callbacks.onStatus('connected');

      if (!this.state.initialized) {
        this.state.initialized = true;
        this.emitAndRecord(this.buildInitialBanner());
      } else if (this.state.scrollback) {
        this.callbacks.onOutput(this.state.scrollback);
      } else {
        this.emitAndRecord(this.buildPrompt());
      }
    }, 140);
  }

  sendInput(data: string): void {
    if (!this.connected || this.disposed) return;

    if (data === '\x1b[A') {
      this.navigateHistory(-1);
      return;
    }
    if (data === '\x1b[B') {
      this.navigateHistory(1);
      return;
    }
    if (data.startsWith('\x1b')) {
      return;
    }

    for (const ch of data) {
      if (ch === '\r' || ch === '\n') {
        const cmd = this.lineBuffer.trim();
        this.emitAndRecord('\r\n');
        this.lineBuffer = '';
        this.historyIndex = -1;
        this.executeCommand(cmd);
      } else if (ch === '\x7f' || ch === '\b') {
        if (this.lineBuffer.length > 0) {
          this.lineBuffer = this.lineBuffer.slice(0, -1);
          this.emitAndRecord('\b \b');
        }
      } else if (ch === '\x03') {
        this.lineBuffer = '';
        this.historyIndex = -1;
        this.emitAndRecord('^C\r\n' + this.buildPrompt());
      } else if (ch === '\x0c') {
        this.state.scrollback = '';
        this.callbacks.onOutput('\x1b[2J\x1b[H');
        this.emitAndRecord(this.buildPrompt() + this.lineBuffer);
      } else if (ch === '\t') {
        this.handleTabCompletion();
      } else if (ch >= ' ') {
        this.lineBuffer += ch;
        this.emitAndRecord(ch);
      }
    }
  }

  resize(cols: number, rows: number): void {
    this.size = { cols, rows };
  }

  updateSessionName(newName: string): void {
    this.ctx.sessionName = newName;
  }

  close(markIdle = false): void {
    this.clearTimers();
    this.connected = false;
    this.disposed = true;
    this.callbacks.onStatus(markIdle ? 'idle' : 'disconnected');
  }

  private clearTimers(): void {
    if (this.connectTimer !== null) {
      window.clearTimeout(this.connectTimer);
      this.connectTimer = null;
    }
  }

  private emitAndRecord(text: string): void {
    this.state.scrollback += text;
    if (this.state.scrollback.length > 64_000) {
      this.state.scrollback = this.state.scrollback.slice(-48_000);
    }
    this.callbacks.onOutput(text);
  }

  private buildPrompt(): string {
    if (this.ctx.mode === 'tmux' && this.ctx.launcher !== 'shell') {
      return `${ANSI.magenta}${ANSI.bold}${this.ctx.launcher}${ANSI.reset}${ANSI.dim}@${this.ctx.hostname}${ANSI.reset} ${ANSI.cyan}>${ANSI.reset} `;
    }
    const modeTag =
      this.ctx.mode === 'tmux'
        ? `${ANSI.blue}[tmux:${this.ctx.sessionName}]${ANSI.reset}`
        : `${ANSI.green}[bash:${this.ctx.sessionName}]${ANSI.reset}`;
    return `${ANSI.green}${ANSI.bold}${this.ctx.targetLinuxUser}@${this.ctx.hostname}${ANSI.reset}:${ANSI.blue}${ANSI.bold}${this.state.cwd}${ANSI.reset} ${modeTag}$ `;
  }

  private buildInitialBanner(): string {
    const isAi = this.ctx.mode === 'tmux' && this.ctx.launcher !== 'shell';
    const modeDesc =
      this.ctx.mode === 'tmux'
        ? 'tmux Mode — Persisten di OS (tahan logout & agent restart)'
        : 'Plain Bash Mode — Persisten di RAM agent (tetap ada saat refresh/logout hingga exit/ditutup)';

    const lines = [
      `${ANSI.cyan}${ANSI.bold}SDA — Software Development AI${ANSI.reset} ${ANSI.dim}(${modeDesc})${ANSI.reset}`,
      `${ANSI.dim}Node:${ANSI.reset} ${ANSI.bold}${this.ctx.nodeName}${ANSI.reset} (${this.ctx.hostname})  ${ANSI.dim}| OS User:${ANSI.reset} ${ANSI.green}${this.ctx.targetLinuxUser}${ANSI.reset}  ${ANSI.dim}| SDA User:${ANSI.reset} ${this.ctx.sdaUsername}`,
      `${ANSI.dim}Session:${ANSI.reset} ${ANSI.bold}${this.ctx.sessionName}${ANSI.reset}  ${ANSI.dim}| Launcher:${ANSI.reset} ${ANSI.magenta}${this.ctx.launcherLabel}${ANSI.reset}  ${ANSI.dim}| CWD:${ANSI.reset} ${this.state.cwd}`,
      '',
    ];

    if (isAi) {
      lines.push(
        `${ANSI.magenta}● ${this.ctx.launcherLabel}${ANSI.reset} aktif di dalam sesi tmux ${ANSI.bold}${this.ctx.sessionName}${ANSI.reset}${this.ctx.startupCommand ? ` ${ANSI.dim}(${this.ctx.startupCommand})${ANSI.reset}` : ''}.`,
        `${ANSI.dim}Ketik prompt AI bebas untuk simulasi respons, atau ketik "help", "status", "tmux ls", "exit".${ANSI.reset}`,
        ''
      );
    } else if (this.ctx.startupCommand) {
      lines.push(
        `${ANSI.cyan}▸ Auto-running startup command:${ANSI.reset} ${ANSI.bold}${this.ctx.startupCommand}${ANSI.reset}`,
        `${ANSI.green}✓${ANSI.reset} Perintah berjalan di dalam sesi tmux ${ANSI.bold}${this.ctx.sessionName}${ANSI.reset} (simulasi dummy).`,
        ''
      );
    } else {
      lines.push(
        `${ANSI.dim}Ketik "help" untuk daftar perintah demo shell.${ANSI.reset}`,
        ''
      );
    }

    lines.push(this.buildPrompt());
    return lines.join('\r\n');
  }

  private replaceCurrentLine(nextLine: string): void {
    if (this.lineBuffer.length > 0) {
      this.emitAndRecord('\b \b'.repeat(this.lineBuffer.length));
    }
    this.lineBuffer = nextLine;
    if (nextLine) {
      this.emitAndRecord(nextLine);
    }
  }

  private navigateHistory(direction: -1 | 1): void {
    const history = this.state.history;
    if (history.length === 0) return;

    if (direction === -1) {
      const nextIdx =
        this.historyIndex === -1
          ? history.length - 1
          : Math.max(0, this.historyIndex - 1);
      this.historyIndex = nextIdx;
      this.replaceCurrentLine(history[nextIdx]);
    } else {
      if (this.historyIndex === -1) return;
      if (this.historyIndex >= history.length - 1) {
        this.historyIndex = -1;
        this.replaceCurrentLine('');
      } else {
        this.historyIndex += 1;
        this.replaceCurrentLine(history[this.historyIndex]);
      }
    }
  }

  private handleTabCompletion(): void {
    const current = this.lineBuffer.trim();
    if (!current || current.includes(' ')) return;
    const match = BUILTIN_COMMANDS.find((cmd) => cmd.startsWith(current));
    if (match && match !== current) {
      const suffix = match.slice(current.length);
      this.lineBuffer += suffix;
      this.emitAndRecord(suffix);
    }
  }

  private executeCommand(rawCmd: string): void {
    if (!rawCmd) {
      this.emitAndRecord(this.buildPrompt());
      return;
    }

    const last = this.state.history[this.state.history.length - 1];
    if (last !== rawCmd) {
      this.state.history.push(rawCmd);
    }

    const [cmd, ...args] = rawCmd.split(/\s+/);

    switch (cmd) {
      case 'help': {
        this.emitAndRecord(
          [
            `${ANSI.bold}Perintah Demo SDA (Mock PTY):${ANSI.reset}`,
            `  ${ANSI.cyan}help${ANSI.reset}          Tampilkan bantuan ini`,
            `  ${ANSI.cyan}tmux ls${ANSI.reset}       Lihat daftar sesi tmux pada PC ${this.ctx.hostname}`,
            `  ${ANSI.cyan}status${ANSI.reset}        Info node, mode (${this.ctx.mode}), launcher, & dimensi (${this.size.cols}x${this.size.rows})`,
            `  ${ANSI.cyan}ls / ll${ANSI.reset}       Daftar file direktori aktif`,
            `  ${ANSI.cyan}pwd / whoami${ANSI.reset}  Info direktori & OS user target`,
            `  ${ANSI.cyan}neofetch${ANSI.reset}      Ringkasan sistem node SDA`,
            `  ${ANSI.cyan}clear${ANSI.reset}         Bersihkan layar (atau Ctrl+L)`,
            `  ${ANSI.cyan}exit${ANSI.reset}          Simulasikan keluar / koneksi terputus`,
            ...(this.ctx.mode === 'tmux' && this.ctx.launcher !== 'shell'
              ? [
                  `  ${ANSI.magenta}<prompt bebas>${ANSI.reset} Simulasikan instruksi ke ${this.ctx.launcherLabel}`,
                ]
              : []),
            '',
          ].join('\r\n')
        );
        break;
      }

      case 'ls': {
        this.emitAndRecord(
          `${ANSI.blue}backend/${ANSI.reset}  ${ANSI.blue}deploy/${ANSI.reset}  ${ANSI.blue}frontend/${ANSI.reset}  README.md  LICENSE\r\n`
        );
        break;
      }

      case 'll': {
        this.emitAndRecord(
          [
            `drwxr-xr-x 2 ${this.ctx.targetLinuxUser} ${this.ctx.targetLinuxUser} 4096 Dec 28 15:55 ${ANSI.blue}backend${ANSI.reset}`,
            `drwxr-xr-x 2 ${this.ctx.targetLinuxUser} ${this.ctx.targetLinuxUser} 4096 Dec 28 15:55 ${ANSI.blue}deploy${ANSI.reset}`,
            `drwxr-xr-x 5 ${this.ctx.targetLinuxUser} ${this.ctx.targetLinuxUser} 4096 Dec 28 15:55 ${ANSI.blue}frontend${ANSI.reset}`,
            `-rw-r--r-- 1 ${this.ctx.targetLinuxUser} ${this.ctx.targetLinuxUser} 10240 Dec 28 15:55 README.md`,
            `-rw-r--r-- 1 ${this.ctx.targetLinuxUser} ${this.ctx.targetLinuxUser} 1072 Dec 28 15:55 LICENSE`,
            '',
          ].join('\r\n')
        );
        break;
      }

      case 'pwd': {
        this.emitAndRecord(`${this.state.cwd}\r\n`);
        break;
      }

      case 'whoami': {
        this.emitAndRecord(
          `${this.ctx.targetLinuxUser} ${ANSI.dim}(mapped from SDA user: ${this.ctx.sdaUsername})${ANSI.reset}\r\n`
        );
        break;
      }

      case 'hostname': {
        this.emitAndRecord(`${this.ctx.hostname}\r\n`);
        break;
      }

      case 'uname': {
        this.emitAndRecord(
          args.includes('-a')
            ? `Linux ${this.ctx.hostname} 6.8.0-49-generic #49-Ubuntu SMP PREEMPT_DYNAMIC x86_64 GNU/Linux\r\n`
            : `Linux\r\n`
        );
        break;
      }

      case 'date': {
        this.emitAndRecord(`${new Date().toString()}\r\n`);
        break;
      }

      case 'tmux': {
        if (args[0] === 'ls' || args[0] === 'list-sessions') {
          const list = getDummySessionsForNodeSnapshot(this.ctx.nodeId, 'tmux');
          if (list.length === 0) {
            this.emitAndRecord('no server running on /tmp/tmux-1000/default\r\n');
          } else {
            const lines = list.map((s) => {
              const attached =
                this.ctx.mode === 'tmux' && s.name === this.ctx.sessionName
                  ? ` ${ANSI.green}(attached)${ANSI.reset}`
                  : '';
              return `${ANSI.bold}${s.name}${ANSI.reset}: ${s.windows} windows [${ANSI.magenta}${s.launcherLabel}${ANSI.reset}] owner=${s.ownerUsername}${attached}`;
            });
            this.emitAndRecord(lines.join('\r\n') + '\r\n');
          }
        } else {
          this.emitAndRecord(
            `tmux mock: gunakan "tmux ls" untuk melihat sesi tmux di ${this.ctx.hostname}.\r\n`
          );
        }
        break;
      }

      case 'status': {
        this.emitAndRecord(
          [
            `Node      : ${ANSI.bold}${this.ctx.nodeName}${ANSI.reset} (${this.ctx.hostname})`,
            `Mode      : ${this.ctx.mode === 'tmux' ? `${ANSI.blue}tmux (OS Persistent)${ANSI.reset}` : `${ANSI.green}Plain Bash (Session RAM)${ANSI.reset}`}`,
            `Session   : ${ANSI.bold}${this.ctx.sessionName}${ANSI.reset} (${ANSI.magenta}${this.ctx.launcherLabel}${ANSI.reset})`,
            `OS User   : ${ANSI.green}${this.ctx.targetLinuxUser}${ANSI.reset}  (SDA Actor: ${this.ctx.sdaUsername})`,
            `Directory : ${this.state.cwd}`,
            `Viewport  : ${ANSI.cyan}${this.size.cols} cols × ${this.size.rows} rows${ANSI.reset}`,
            '',
          ].join('\r\n')
        );
        break;
      }

      case 'neofetch': {
        this.emitAndRecord(
          [
            `${ANSI.cyan}   _____ ____  ___  ${ANSI.reset}   ${ANSI.bold}${this.ctx.targetLinuxUser}@${this.ctx.hostname}${ANSI.reset}`,
            `${ANSI.cyan}  / ___// __ \\/   | ${ANSI.reset}   --------------------------`,
            `${ANSI.cyan}  \\__ \\/ / / / /| | ${ANSI.reset}   ${ANSI.blue}Platform:${ANSI.reset} SDA (Software Development AI)`,
            `${ANSI.cyan} ___/ / /_/ / ___ | ${ANSI.reset}   ${ANSI.blue}Node:${ANSI.reset}     ${this.ctx.nodeName}`,
            `${ANSI.cyan}/____/_____/_/  |_| ${ANSI.reset}   ${ANSI.blue}Mode:${ANSI.reset}     ${this.ctx.mode === 'tmux' ? 'tmux' : 'Plain Bash'} (${this.ctx.launcherLabel})`,
            `                       ${ANSI.blue}Session:${ANSI.reset}  ${this.ctx.sessionName}`,
            `                       ${ANSI.blue}Viewport:${ANSI.reset} ${this.size.cols}x${this.size.rows}`,
            '',
          ].join('\r\n')
        );
        break;
      }

      case 'echo': {
        this.emitAndRecord(`${args.join(' ')}\r\n`);
        break;
      }

      case 'clear': {
        this.state.scrollback = '';
        this.callbacks.onOutput('\x1b[2J\x1b[H');
        break;
      }

      case 'exit': {
        if (this.ctx.mode === 'shell') {
          this.emitAndRecord(
            `${ANSI.yellow}[exited]${ANSI.reset} Plain Bash "${this.ctx.sessionName}" selesai (exit code 0). Menutup tab...\r\n`
          );
          this.connected = false;
          this.callbacks.onStatus('disconnected');
          window.setTimeout(() => {
            if (!this.disposed) {
              this.callbacks.onPlainShellExit?.(this.ctx.sessionName);
            }
          }, 420);
          return;
        }
        this.emitAndRecord(
          `${ANSI.yellow}[disconnected]${ANSI.reset} Sesi tmux "${this.ctx.sessionName}" terputus dari tampilan. Klik ${ANSI.bold}Reconnect${ANSI.reset} di topbar.\r\n`
        );
        this.connected = false;
        this.callbacks.onStatus('disconnected');
        return;
      }

      default: {
        if (this.ctx.mode === 'tmux' && this.ctx.launcher !== 'shell') {
          this.emitAndRecord(
            [
              `${ANSI.dim}[${this.ctx.launcherLabel} · ${this.ctx.hostname}] Memproses instruksi: "${rawCmd}"${ANSI.reset}`,
              `${ANSI.green}✓${ANSI.reset} Selesai menganalisa workspace ${ANSI.blue}${this.state.cwd}${ANSI.reset} (mode simulasi dummy).`,
              `${ANSI.dim}  Saat backend Rust + agent aktif, input ini dikirim langsung ke PTY ${this.ctx.launcher} asli.${ANSI.reset}`,
              '',
            ].join('\r\n')
          );
        } else {
          this.emitAndRecord(
            `${ANSI.red}bash: ${cmd}: command not found${ANSI.reset} ${ANSI.dim}(ketik "help" untuk daftar perintah demo)${ANSI.reset}\r\n`
          );
        }
      }
    }

    this.emitAndRecord(this.buildPrompt());
  }
}

