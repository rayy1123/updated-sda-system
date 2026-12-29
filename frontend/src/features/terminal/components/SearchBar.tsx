/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { useI18n } from '../../../shared/i18n/languages';
import { useAppStore } from '../../../shared/store/useAppStore';
import { terminalManager } from '../engine/terminalManager';

export function SearchBar() {
  const { t } = useI18n();
  const searchOpen = useAppStore((s) => s.searchOpen);
  const setSearchOpen = useAppStore((s) => s.setSearchOpen);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (searchOpen) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [searchOpen]);

  if (!searchOpen) return null;

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      e.preventDefault();
      setSearchOpen(false);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (e.shiftKey) {
        terminalManager.findPrevious(query);
      } else {
        terminalManager.findNext(query);
      }
    }
  }

  return (
    <div className="search-bar" role="search" aria-label="Cari di output terminal">
      <input
        ref={inputRef}
        type="text"
        className="search-input"
        placeholder={t('search.placeholder')}
        value={query}
        onChange={(e) => {
          const val = e.target.value;
          setQuery(val);
          if (val) {
            terminalManager.findNext(val);
          } else {
            terminalManager.clearSearch();
          }
        }}
        onKeyDown={handleKeyDown}
      />
      <button
        type="button"
        className="icon-btn"
        onClick={() => terminalManager.findPrevious(query)}
        title="Sebelumnya (Shift+Enter)"
        aria-label="Hasil sebelumnya"
      >
        <ChevronUp size={15} />
      </button>
      <button
        type="button"
        className="icon-btn"
        onClick={() => terminalManager.findNext(query)}
        title="Berikutnya (Enter)"
        aria-label="Hasil berikutnya"
      >
        <ChevronDown size={15} />
      </button>
      <button
        type="button"
        className="icon-btn"
        onClick={() => setSearchOpen(false)}
        title="Tutup pencarian (Esc)"
        aria-label="Tutup pencarian"
      >
        <X size={15} />
      </button>
    </div>
  );
}

