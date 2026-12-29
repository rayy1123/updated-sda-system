/**
 * Created by Rayvanes Arrasyid
 * 29/12/2026 - rayvanesarrasyid@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useI18n } from '../i18n/languages';

export function LoadingScreen() {
  const { t } = useI18n();

  return (
    <div className="boot-screen" role="status" aria-live="polite" aria-label={t('boot.subtitle')}>
      <div className="boot-ambient-glow" aria-hidden="true" />

      <div className="boot-stack">
        <div className="boot-emblem-wrap" aria-hidden="true">
          <div className="boot-ring-outer" />
          <div className="boot-logo-frame">
            <img
              src="/sda-brand-logo.jpg"
              alt=""
              className="boot-logo-img"
              width={56}
              height={56}
            />
          </div>
        </div>

        <h1 className="boot-title">SDA Workspace</h1>
        <p className="boot-subtitle">{t('boot.subtitle')}</p>

        <div className="boot-progress-track" aria-hidden="true">
          <div className="boot-progress-fill" />
        </div>
      </div>
    </div>
  );
}
