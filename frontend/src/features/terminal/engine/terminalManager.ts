/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { SearchAddon } from '@xterm/addon-search';
import { WebLinksAddon } from '@xterm/addon-web-links';
import { makeSessionKey, TERMINAL_THEMES } from '../../../shared/config/constants';
import type {
  ConnectionStatus,
  TerminalMode,
  TerminalSize,
  TerminalThemeId,
} from '../../../shared/types';
import {
  clearPersistedMockPty,
  MockPtyConnection,
  renamePersistedMockPty,
  type MockPtySessionContext,
} from './mockPty';

interface ManagedTerminal {
  key: string;
  ctx: MockPtySessionContext;
  term: Terminal;
  fitAddon: FitAddon;
  searchAddon: SearchAddon;
  element: HTMLDivElement;
  pty: MockPtyConnection;
  opened: boolean;
  onStatusChange: (status: ConnectionStatus) => void;
  onPlainShellExit?: (currentSessionName: string) => void;
}

/**
 * Non-React terminal pool manager keyed by `${nodeId}:${mode}:${sessionName}`.
 * Keeps xterm.js instances and PTY streams outside React state for 0 re-renders on I/O.
 */
class TerminalManager {
  private readonly pool = new Map<string, ManagedTerminal>();
  private activeKey: string | null = null;
  private hostElement: HTMLElement | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private onSizeChange: ((size: TerminalSize) => void) | null = null;

  private currentThemeId: TerminalThemeId = 'github-dark';
  private currentFontSize = 14;

  attachHost(hostEl: HTMLElement, onSizeChange: (size: TerminalSize) => void): void {
    this.detachHost();
    this.hostElement = hostEl;
    this.onSizeChange = onSizeChange;

    this.resizeObserver = new ResizeObserver(() => {
      this.fitActive();
    });
    this.resizeObserver.observe(hostEl);

    if (this.activeKey) {
      const entry = this.pool.get(this.activeKey);
      if (entry) {
        this.mountEntryToHost(entry);
      }
    }
  }

  detachHost(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    this.hostElement = null;
    this.onSizeChange = null;
  }

  openSession(
    ctx: MockPtySessionContext,
    onStatusChange: (status: ConnectionStatus) => void,
    onPlainShellExit?: (currentSessionName: string) => void
  ): void {
    const key = makeSessionKey(ctx.nodeId, ctx.mode, ctx.sessionName);
    let entry = this.pool.get(key);

    if (!entry) {
      const element = document.createElement('div');
      element.className = 'xterm-session-slot';

      const term = new Terminal({
        cursorBlink: true,
        fontSize: this.currentFontSize,
        fontFamily:
          'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
        theme: TERMINAL_THEMES[this.currentThemeId].colors,
        scrollback: 5000,
        convertEol: false,
      });

      const fitAddon = new FitAddon();
      const searchAddon = new SearchAddon();
      const webLinksAddon = new WebLinksAddon();

      term.loadAddon(fitAddon);
      term.loadAddon(searchAddon);
      term.loadAddon(webLinksAddon);

      const pty = new MockPtyConnection(ctx, {
        onOutput: (chunk) => {
          term.write(chunk);
        },
        onStatus: (status) => {
          onStatusChange(status);
        },
        onPlainShellExit: (currentName) => {
          entry?.onPlainShellExit?.(currentName);
        },
      });

      term.onData((data) => {
        entry?.pty.sendInput(data);
      });

      entry = {
        key,
        ctx,
        term,
        fitAddon,
        searchAddon,
        element,
        pty,
        opened: false,
        onStatusChange,
        onPlainShellExit,
      };

      this.pool.set(key, entry);
      pty.connect();
    } else {
      entry.ctx = ctx;
      entry.onStatusChange = onStatusChange;
      entry.onPlainShellExit = onPlainShellExit;
    }

    this.activeKey = key;
    this.mountEntryToHost(entry);
  }

  reconnect(nodeId: string, mode: TerminalMode, sessionName: string): void {
    const key = makeSessionKey(nodeId, mode, sessionName);
    const entry = this.pool.get(key);
    if (!entry) return;

    entry.pty.close(false);
    entry.term.reset();

    const nextPty = new MockPtyConnection(entry.ctx, {
      onOutput: (chunk) => entry.term.write(chunk),
      onStatus: (status) => entry.onStatusChange(status),
      onPlainShellExit: (currentName) => entry.onPlainShellExit?.(currentName),
    });

    entry.pty = nextPty;
    nextPty.connect();
    this.fitActive();
    entry.term.focus();
  }

  detachSession(nodeId: string, mode: TerminalMode, sessionName: string): void {
    const key = makeSessionKey(nodeId, mode, sessionName);
    const entry = this.pool.get(key);
    if (!entry) return;

    entry.pty.close(true);
    entry.term.dispose();
    entry.element.remove();
    this.pool.delete(key);

    if (this.activeKey === key) {
      this.activeKey = null;
    }
  }

  killSession(nodeId: string, mode: TerminalMode, sessionName: string): void {
    const key = makeSessionKey(nodeId, mode, sessionName);
    this.detachSession(nodeId, mode, sessionName);
    clearPersistedMockPty(key);
  }

  renameSession(
    nodeId: string,
    mode: TerminalMode,
    oldName: string,
    newName: string
  ): void {
    const oldKey = makeSessionKey(nodeId, mode, oldName);
    const newKey = makeSessionKey(nodeId, mode, newName);
    if (oldKey === newKey) return;

    renamePersistedMockPty(oldKey, newKey);

    const entry = this.pool.get(oldKey);
    if (!entry) return;

    entry.key = newKey;
    entry.ctx = { ...entry.ctx, sessionName: newName };
    entry.pty.updateSessionName(newName);

    this.pool.delete(oldKey);
    this.pool.set(newKey, entry);

    if (this.activeKey === oldKey) {
      this.activeKey = newKey;
    }
  }

  disposeAllForNode(nodeId: string): void {
    for (const [key, entry] of this.pool.entries()) {
      if (entry.ctx.nodeId === nodeId) {
        entry.pty.close(false);
        entry.term.dispose();
        entry.element.remove();
        this.pool.delete(key);
        if (this.activeKey === key) {
          this.activeKey = null;
        }
      }
    }
  }

  disposeAll(): void {
    for (const entry of this.pool.values()) {
      entry.pty.close(false);
      entry.term.dispose();
      entry.element.remove();
    }
    this.pool.clear();
    this.activeKey = null;
  }

  setTheme(themeId: TerminalThemeId): void {
    this.currentThemeId = themeId;
    const colors = TERMINAL_THEMES[themeId].colors;
    for (const entry of this.pool.values()) {
      entry.term.options.theme = colors;
    }
  }

  setFontSize(fontSize: number): void {
    this.currentFontSize = fontSize;
    for (const entry of this.pool.values()) {
      entry.term.options.fontSize = fontSize;
    }
    this.fitActive();
  }

  fitActive(): void {
    if (!this.activeKey || !this.hostElement) return;
    const entry = this.pool.get(this.activeKey);
    if (!entry || !entry.opened) return;
    if (this.hostElement.clientWidth === 0 || this.hostElement.clientHeight === 0) {
      return;
    }

    try {
      entry.fitAddon.fit();
      const cols = entry.term.cols;
      const rows = entry.term.rows;
      entry.pty.resize(cols, rows);
      this.onSizeChange?.({ cols, rows });
    } catch {
      // ignore transient resize errors
    }
  }

  focusActive(): void {
    if (!this.activeKey) return;
    this.pool.get(this.activeKey)?.term.focus();
  }

  sendInput(data: string): void {
    if (!this.activeKey || !data) return;
    const entry = this.pool.get(this.activeKey);
    if (!entry) return;
    entry.pty.sendInput(data);
    entry.term.focus();
  }

  findNext(query: string): boolean {
    if (!this.activeKey || !query) return false;
    return this.pool.get(this.activeKey)?.searchAddon.findNext(query) ?? false;
  }

  findPrevious(query: string): boolean {
    if (!this.activeKey || !query) return false;
    return this.pool.get(this.activeKey)?.searchAddon.findPrevious(query) ?? false;
  }

  clearSearch(): void {
    if (!this.activeKey) return;
    this.pool.get(this.activeKey)?.searchAddon.clearDecorations();
  }

  private mountEntryToHost(entry: ManagedTerminal): void {
    if (!this.hostElement) return;

    for (const other of this.pool.values()) {
      if (other.key !== entry.key && other.element.parentNode === this.hostElement) {
        other.element.classList.remove('is-active');
      }
    }

    if (entry.element.parentNode !== this.hostElement) {
      this.hostElement.appendChild(entry.element);
    }
    entry.element.classList.add('is-active');

    if (!entry.opened) {
      entry.term.open(entry.element);
      entry.opened = true;
    }

    window.requestAnimationFrame(() => {
      this.fitActive();
      entry.term.focus();
    });
  }
}

export const terminalManager = new TerminalManager();

