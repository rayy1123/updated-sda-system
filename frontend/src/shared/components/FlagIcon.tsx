/**
 * Created by Rayvanes Arrasyid
 * 29/12/2026 - rayvanesarrasyid@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import type { LanguageId } from '../types';

interface FlagIconProps {
  lang: LanguageId;
  size?: number;
}

/**
 * Crisp vector flag emblems for all 10 supported languages.
 * Rendered inline (CSP 'self' safe) instead of OS-dependent emoji flags.
 */
export function FlagIcon({ lang, size = 18 }: FlagIconProps) {
  const height = Math.round((size * 3) / 4);

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 24 18"
      className="lang-flag-svg"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={`flag-clip-${lang}`}>
          <rect x="0.5" y="0.5" width="23" height="17" rx="3" />
        </clipPath>
      </defs>

      <g clipPath={`url(#flag-clip-${lang})`}>
        {lang === 'id' && (
          <>
            <rect width="24" height="9" fill="#E11D48" />
            <rect y="9" width="24" height="9" fill="#F8FAFC" />
          </>
        )}

        {lang === 'en' && (
          <>
            <rect width="24" height="18" fill="#0F2A6B" />
            <path d="M0 0 L24 18 M24 0 L0 18" stroke="#FFFFFF" strokeWidth="3.2" />
            <path d="M0 0 L24 18 M24 0 L0 18" stroke="#E11D48" strokeWidth="1.6" />
            <rect x="10" width="4" height="18" fill="#FFFFFF" />
            <rect y="7" width="24" height="4" fill="#FFFFFF" />
            <rect x="10.8" width="2.4" height="18" fill="#E11D48" />
            <rect y="7.8" width="24" height="2.4" fill="#E11D48" />
          </>
        )}

        {lang === 'jp' && (
          <>
            <rect width="24" height="18" fill="#FFFFFF" />
            <circle cx="12" cy="9" r="4.6" fill="#DC2626" />
          </>
        )}

        {lang === 'kr' && (
          <>
            <rect width="24" height="18" fill="#FFFFFF" />
            <circle cx="12" cy="9" r="4.2" fill="#DC2626" />
            <path d="M7.8 9 A4.2 4.2 0 0 0 16.2 9 A2.1 2.1 0 0 1 12 9 A2.1 2.1 0 0 0 7.8 9 Z" fill="#1D4ED8" />
            <g stroke="#0F172A" strokeWidth="1" strokeLinecap="round">
              <line x1="4" y1="3.5" x2="6.2" y2="5.7" />
              <line x1="3" y1="4.7" x2="5.2" y2="6.9" />
              <line x1="17.8" y1="5.7" x2="20" y2="3.5" />
              <line x1="18.8" y1="6.9" x2="21" y2="4.7" />
              <line x1="3" y1="13.3" x2="5.2" y2="11.1" />
              <line x1="4" y1="14.5" x2="6.2" y2="12.3" />
              <line x1="17.8" y1="12.3" x2="20" y2="14.5" />
              <line x1="18.8" y1="11.1" x2="21" y2="13.3" />
            </g>
          </>
        )}

        {lang === 'zh' && (
          <>
            <rect width="24" height="18" fill="#DC2626" />
            <polygon points="5,2.5 5.7,4.5 7.8,4.5 6.1,5.7 6.7,7.7 5,6.5 3.3,7.7 3.9,5.7 2.2,4.5 4.3,4.5" fill="#FACC15" />
            <circle cx="9.6" cy="2.6" r="0.7" fill="#FACC15" />
            <circle cx="10.8" cy="4.2" r="0.7" fill="#FACC15" />
            <circle cx="10.6" cy="6.4" r="0.7" fill="#FACC15" />
            <circle cx="9.2" cy="7.9" r="0.7" fill="#FACC15" />
          </>
        )}

        {lang === 'de' && (
          <>
            <rect width="24" height="6" fill="#111827" />
            <rect y="6" width="24" height="6" fill="#DC2626" />
            <rect y="12" width="24" height="6" fill="#FACC15" />
          </>
        )}

        {lang === 'fr' && (
          <>
            <rect width="8" height="18" fill="#1D4ED8" />
            <rect x="8" width="8" height="18" fill="#F8FAFC" />
            <rect x="16" width="8" height="18" fill="#DC2626" />
          </>
        )}

        {lang === 'es' && (
          <>
            <rect width="24" height="4.5" fill="#DC2626" />
            <rect y="4.5" width="24" height="9" fill="#FACC15" />
            <rect y="13.5" width="24" height="4.5" fill="#DC2626" />
            <rect x="5" y="7" width="3" height="4" rx="1" fill="#B91C1C" />
          </>
        )}

        {lang === 'pt' && (
          <>
            <rect width="24" height="18" fill="#16A34A" />
            <polygon points="12,2.2 21,9 12,15.8 3,9" fill="#FACC15" />
            <circle cx="12" cy="9" r="3.4" fill="#1D4ED8" />
            <path d="M8.8 8.7 Q12 7.6 15.2 9.4" stroke="#F8FAFC" strokeWidth="0.9" fill="none" />
          </>
        )}

        {lang === 'ar' && (
          <>
            <rect width="24" height="18" fill="#15803D" />
            <path d="M6.5 6.8 Q12 5.4 17.5 6.8" stroke="#F8FAFC" strokeWidth="1.4" strokeLinecap="round" fill="none" />
            <line x1="6.5" y1="11.2" x2="17.5" y2="11.2" stroke="#F8FAFC" strokeWidth="1.4" strokeLinecap="round" />
            <polygon points="15.5,10 17.5,11.2 15.5,12.4" fill="#F8FAFC" />
          </>
        )}
      </g>

      <rect
        x="0.5"
        y="0.5"
        width="23"
        height="17"
        rx="3"
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1"
      />
    </svg>
  );
}
