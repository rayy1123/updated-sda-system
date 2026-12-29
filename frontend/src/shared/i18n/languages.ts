/**
 * Created by Muhamad Syafii
 * 29/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useAppStore } from '../store/useAppStore';
import type { LanguageId } from '../types';
import { DICTIONARY, type TranslationKey } from './dictionary';

export type { TranslationKey } from './dictionary';

export interface LanguageOption {
  id: LanguageId;
  initial: string;
  name: string;
  nativeLabel: string;
  locale: string;
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { id: 'id', initial: 'ID', name: 'Indonesian', nativeLabel: 'Bahasa Indonesia', locale: 'id-ID' },
  { id: 'en', initial: 'EN', name: 'English', nativeLabel: 'English', locale: 'en-US' },
  { id: 'jp', initial: 'JP', name: 'Japanese', nativeLabel: '日本語', locale: 'ja-JP' },
  { id: 'kr', initial: 'KR', name: 'Korean', nativeLabel: '한국어', locale: 'ko-KR' },
  { id: 'zh', initial: 'ZH', name: 'Chinese', nativeLabel: '中文 (简体)', locale: 'zh-CN' },
  { id: 'de', initial: 'DE', name: 'German', nativeLabel: 'Deutsch', locale: 'de-DE' },
  { id: 'fr', initial: 'FR', name: 'French', nativeLabel: 'Français', locale: 'fr-FR' },
  { id: 'es', initial: 'ES', name: 'Spanish', nativeLabel: 'Español', locale: 'es-ES' },
  { id: 'pt', initial: 'PT', name: 'Portuguese', nativeLabel: 'Português', locale: 'pt-BR' },
  { id: 'ar', initial: 'AR', name: 'Arabic', nativeLabel: 'العربية', locale: 'ar-SA' },
];

export const LANGUAGE_MAP: Record<LanguageId, LanguageOption> = Object.fromEntries(
  LANGUAGE_OPTIONS.map((opt) => [opt.id, opt])
) as Record<LanguageId, LanguageOption>;

export function translate(
  language: LanguageId,
  key: TranslationKey,
  vars?: Record<string, string | number>
): string {
  const entry = DICTIONARY[key];
  let text: string = entry?.[language] ?? entry?.id ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }
  return text;
}

export function useI18n() {
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const option = LANGUAGE_MAP[language] ?? LANGUAGE_MAP.id;

  function t(key: TranslationKey, vars?: Record<string, string | number>): string {
    return translate(language, key, vars);
  }

  return {
    language,
    option,
    locale: option.locale,
    setLanguage,
    t,
  };
}
