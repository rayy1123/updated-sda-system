/**
 * Created by Rayvanes Arrasyid
 * 29/12/2026 - rayvanesarrasyid@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { TERMINAL_THEME_LIST, TERMINAL_THEMES } from '../config/constants';
import { useI18n } from '../i18n/languages';
import { useAppStore } from '../store/useAppStore';

interface ThemeSwitcherProps {
  compact?: boolean;
  align?: 'left' | 'right';
}

export function ThemeSwitcher({ compact = false, align = 'right' }: ThemeSwitcherProps) {
  const themeId = useAppStore((s) => s.themeId);
  const setTheme = useAppStore((s) => s.setTheme);
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const current = TERMINAL_THEMES[themeId] ?? TERMINAL_THEMES['github-dark'];

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div className="theme-switcher" ref={rootRef}>
      <button
        type="button"
        className={`theme-trigger ${compact ? 'is-compact' : ''} ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t('theme.title')}: ${current.label}`}
        title={`${current.label} (${current.uiMode === 'dark' ? t('theme.modeDark') : t('theme.modeLight')})`}
      >
        <img
          src={current.previewImage}
          alt=""
          className="theme-trigger-thumb"
          width={20}
          height={20}
        />
        {!compact && <span className="theme-trigger-name">{current.label}</span>}
        <ChevronDown size={13} className={`theme-chevron ${open ? 'is-rotated' : ''}`} />
      </button>

      {open && (
        <div
          className={`theme-popover ${align === 'left' ? 'align-left' : 'align-right'}`}
          role="listbox"
          aria-label={t('theme.title')}
        >
          <div className="theme-popover-header">
            <span className="theme-popover-title">{t('theme.title')}</span>
            <span className="theme-popover-sub">{t('theme.subtitle')}</span>
          </div>

          <div className="theme-grid">
            {TERMINAL_THEME_LIST.map((preset) => {
              const isActive = preset.id === themeId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  className={`theme-option ${isActive ? 'is-active' : ''}`}
                  onClick={() => {
                    setTheme(preset.id);
                    setOpen(false);
                  }}
                >
                  <span className="theme-option-photo-wrap" aria-hidden="true">
                    <img
                      src={preset.previewImage}
                      alt=""
                      className="theme-option-photo"
                      width={38}
                      height={38}
                    />
                    <span
                      className="theme-option-dual-dot"
                      style={{
                        background: `linear-gradient(135deg, ${preset.accentSwatch}, ${preset.secondarySwatch})`,
                      }}
                    />
                  </span>
                  <span className="theme-option-meta">
                    <span className="theme-option-name">{preset.label}</span>
                    <span className="theme-option-mode">
                      <span
                        className="theme-mode-swatch"
                        style={{
                          background: `linear-gradient(90deg, ${preset.swatch}, ${preset.accentSwatch}, ${preset.secondarySwatch})`,
                        }}
                      />
                      {preset.uiMode === 'dark' ? t('theme.modeDark') : t('theme.modeLight')}
                    </span>
                  </span>
                  {isActive && <Check size={14} className="theme-option-check" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
