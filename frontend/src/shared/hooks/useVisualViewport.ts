/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect } from 'react';
import { terminalManager } from '../../features/terminal/engine/terminalManager';

/**
 * Keeps the portal & xterm.js viewport sized accurately above mobile virtual keyboards
 * using the standard Visual Viewport API.
 */
export function useVisualViewport(): void {
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    let rafId = 0;

    const applyHeight = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--app-height', `${Math.round(vv.height)}px`);
        terminalManager.fitActive();
      });
    };

    applyHeight();
    vv.addEventListener('resize', applyHeight);
    vv.addEventListener('scroll', applyHeight);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      vv.removeEventListener('resize', applyHeight);
      vv.removeEventListener('scroll', applyHeight);
      document.documentElement.style.removeProperty('--app-height');
    };
  }, []);
}

