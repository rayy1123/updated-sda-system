/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useState, type PointerEvent } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ClipboardPaste,
  CornerDownLeft,
} from 'lucide-react';
import { useAppStore } from '../../../shared/store/useAppStore';
import { terminalManager } from '../engine/terminalManager';

interface MobileKeybarProps {
  visible: boolean;
}

export function MobileKeybar({ visible }: MobileKeybarProps) {
  const showToast = useAppStore((s) => s.showToast);
  const [ctrlArmed, setCtrlArmed] = useState(false);
  const [altArmed, setAltArmed] = useState(false);

  if (!visible) return null;

  function keepFocus(e: PointerEvent<HTMLButtonElement>) {
    // Prevent button tap from dismissing the mobile virtual keyboard
    e.preventDefault();
  }

  function sendKey(seq: string, letterForCtrl?: string) {
    let payload = seq;
    if (ctrlArmed && letterForCtrl) {
      const code = letterForCtrl.toUpperCase().charCodeAt(0) - 64;
      if (code >= 1 && code <= 26) {
        payload = String.fromCharCode(code);
      }
      setCtrlArmed(false);
    } else if (altArmed) {
      payload = `\x1b${seq}`;
      setAltArmed(false);
    }
    terminalManager.sendInput(payload);
  }

  async function handlePaste() {
    if (!navigator.clipboard?.readText) {
      showToast('Clipboard API tidak tersedia di browser ini.');
      return;
    }
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        terminalManager.sendInput(text);
      }
    } catch {
      showToast('Izin baca clipboard ditolak browser.');
    }
  }

  return (
    <div className="mobile-keybar" role="toolbar" aria-label="Tombol bantu terminal mobile">
      <div className="mobile-keybar-row">
        <button
          type="button"
          className="key-btn"
          onPointerDown={keepFocus}
          onClick={() => sendKey('\x1b')}
        >
          ESC
        </button>
        <button
          type="button"
          className="key-btn"
          onPointerDown={keepFocus}
          onClick={() => sendKey('\t')}
        >
          TAB
        </button>
        <button
          type="button"
          className={`key-btn ${ctrlArmed ? 'is-armed' : ''}`}
          onPointerDown={keepFocus}
          onClick={() => setCtrlArmed((prev) => !prev)}
          aria-pressed={ctrlArmed}
        >
          CTRL
        </button>
        <button
          type="button"
          className={`key-btn ${altArmed ? 'is-armed' : ''}`}
          onPointerDown={keepFocus}
          onClick={() => setAltArmed((prev) => !prev)}
          aria-pressed={altArmed}
        >
          ALT
        </button>
        <button
          type="button"
          className="key-btn key-danger"
          onPointerDown={keepFocus}
          onClick={() => terminalManager.sendInput('\x03')}
          title="Ctrl+C (Interrupt)"
        >
          ^C
        </button>
        <button
          type="button"
          className="key-btn"
          onPointerDown={keepFocus}
          onClick={() => terminalManager.sendInput('\x0c')}
          title="Ctrl+L (Clear)"
        >
          ^L
        </button>
        <button
          type="button"
          className="key-btn key-accent"
          onPointerDown={keepFocus}
          onClick={() => terminalManager.sendInput('\x02')}
          title="Ctrl+B (tmux prefix)"
        >
          tmux
        </button>
        <button
          type="button"
          className="key-btn"
          onPointerDown={keepFocus}
          onClick={() => void handlePaste()}
          title="Tempel dari clipboard"
          aria-label="Tempel dari clipboard"
        >
          <ClipboardPaste size={14} />
        </button>
      </div>

      <div className="mobile-keybar-row">
        <button
          type="button"
          className="key-btn"
          onPointerDown={keepFocus}
          onClick={() => sendKey('\x1b[D')}
          aria-label="Panah kiri"
        >
          <ArrowLeft size={14} />
        </button>
        <button
          type="button"
          className="key-btn"
          onPointerDown={keepFocus}
          onClick={() => sendKey('\x1b[B')}
          aria-label="Panah bawah"
        >
          <ArrowDown size={14} />
        </button>
        <button
          type="button"
          className="key-btn"
          onPointerDown={keepFocus}
          onClick={() => sendKey('\x1b[A')}
          aria-label="Panah atas"
        >
          <ArrowUp size={14} />
        </button>
        <button
          type="button"
          className="key-btn"
          onPointerDown={keepFocus}
          onClick={() => sendKey('\x1b[C')}
          aria-label="Panah kanan"
        >
          <ArrowRight size={14} />
        </button>
        <button
          type="button"
          className="key-btn"
          onPointerDown={keepFocus}
          onClick={() => sendKey('|')}
        >
          |
        </button>
        <button
          type="button"
          className="key-btn"
          onPointerDown={keepFocus}
          onClick={() => sendKey('/')}
        >
          /
        </button>
        <button
          type="button"
          className="key-btn"
          onPointerDown={keepFocus}
          onClick={() => sendKey('-')}
        >
          -
        </button>
        <button
          type="button"
          className="key-btn"
          onPointerDown={keepFocus}
          onClick={() => sendKey('~')}
        >
          ~
        </button>
        <button
          type="button"
          className="key-btn key-accent"
          onPointerDown={keepFocus}
          onClick={() => sendKey('\r')}
          aria-label="Enter"
        >
          <CornerDownLeft size={14} />
        </button>
      </div>
    </div>
  );
}

