/**
 * Created by Rayvanes Arrasyid
 * 29/12/2026 - rayvanesarrasyid@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { LANGUAGE_OPTIONS, useI18n } from '../i18n/languages';
import type { LanguageId } from '../types';
import { FlagIcon } from './FlagIcon';

interface LanguageSwitcherProps {
  align?: 'left' | 'right';
}

export function LanguageSwitcher({ align = 'right' }: LanguageSwitcherProps) {
  const { language, option, setLanguage, t } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  function handleSelect(id: LanguageId) {
    setLanguage(id);
    setOpen(false);
  }

  return (
    <div ref={rootRef} className="lang-switcher">
      <button
        type="button"
        className={`lang-trigger ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t('lang.title')}: ${option.initial} (${option.nativeLabel})`}
        title={`${option.initial} · ${option.nativeLabel}`}
      >
        <FlagIcon lang={option.id} size={18} />
        <span className="lang-initial-chip">{option.initial}</span>
        <ChevronDown size={13} className={`lang-chevron ${open ? 'is-rotated' : ''}`} />
      </button>

      {open && (
        <div
          className={`lang-popover align-${align}`}
          role="listbox"
          aria-label={t('lang.title')}
        >
          <div className="lang-popover-head">
            <strong>{t('lang.title')}</strong>
            <span>{t('lang.subtitle')}</span>
          </div>

          <div className="lang-grid">
            {LANGUAGE_OPTIONS.map((item) => {
              const active = item.id === language;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={`lang-option ${active ? 'is-active' : ''}`}
                  onClick={() => handleSelect(item.id)}
                >
                  <FlagIcon lang={item.id} size={20} />
                  <span className="lang-option-initial">{item.initial}</span>
                  <span className="lang-option-names">
                    <strong>{item.nativeLabel}</strong>
                    <small>{item.name}</small>
                  </span>
                  {active && <Check size={13} className="lang-option-check" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
