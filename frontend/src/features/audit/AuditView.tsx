/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useState } from 'react';
import { FileText, RefreshCw } from 'lucide-react';
import { ROLE_LABELS, ROLE_LOGO_PATHS } from '../../shared/config/constants';
import { useI18n } from '../../shared/i18n/languages';
import { useAppStore } from '../../shared/store/useAppStore';

export function AuditView() {
  const { t, locale } = useI18n();
  const auditLogs = useAppStore((s) => s.auditLogs);
  const auditLoading = useAppStore((s) => s.auditLoading);
  const refreshAuditLogs = useAppStore((s) => s.refreshAuditLogs);

  const [filterText, setFilterText] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'ok' | 'denied'>('all');

  const filtered = auditLogs.filter((entry) => {
    if (statusFilter !== 'all' && entry.status !== statusFilter) return false;
    if (!filterText.trim()) return true;
    const q = filterText.toLowerCase();
    return (
      entry.actorUsername.toLowerCase().includes(q) ||
      entry.action.toLowerCase().includes(q) ||
      entry.target.toLowerCase().includes(q) ||
      (entry.nodeName?.toLowerCase().includes(q) ?? false)
    );
  });

  return (
    <div className="page-scroll">
      <div className="page-container">
        <header className="page-header">
          <div>
            <h1 className="page-title">{t('audit.title')}</h1>
            <p className="page-subtitle">{t('audit.subtitle')}</p>
          </div>
          <div className="page-header-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => void refreshAuditLogs()}
              disabled={auditLoading}
            >
              <RefreshCw size={14} className={auditLoading ? 'spin' : ''} />
              <span>{t('common.refresh')}</span>
            </button>
          </div>
        </header>

        <section className="panel-card">
          <div className="filter-bar">
            <input
              type="text"
              className="text-input filter-search"
              placeholder={t('audit.filterPlaceholder')}
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
            />
            <select
              className="text-input filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'ok' | 'denied')}
              aria-label="Filter status audit"
            >
              <option value="all">{t('common.all')}</option>
              <option value="ok">OK</option>
              <option value="denied">Denied</option>
            </select>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('audit.colTime')}</th>
                  <th>{t('audit.colActor')}</th>
                  <th>{t('audit.colAction')}</th>
                  <th>{t('audit.colNode')}</th>
                  <th>{t('audit.colTarget')}</th>
                  <th>{t('audit.colStatus')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="empty-cell">
                      <FileText size={16} aria-hidden="true" /> {t('audit.emptyMsg')}
                    </td>
                  </tr>
                ) : (
                  filtered.map((entry) => (
                    <tr key={entry.id}>
                      <td className="mono-cell">
                        {new Date(entry.timestamp).toLocaleString(locale)}
                      </td>
                      <td>
                        <div className="audit-actor-cell">
                          <img
                            src={ROLE_LOGO_PATHS[entry.actorRole]}
                            alt=""
                            className="role-logo-xs"
                            aria-hidden="true"
                          />
                          <code>{entry.actorUsername}</code>
                          <span className={`role-badge role-${entry.actorRole}`}>
                            {ROLE_LABELS[entry.actorRole]}
                          </span>
                        </div>
                      </td>
                      <td>
                        <code>{entry.action}</code>
                      </td>
                      <td>{entry.nodeName ?? '—'}</td>
                      <td>{entry.target}</td>
                      <td>
                        <span
                          className={`status-badge ${entry.status === 'ok' ? 'status-connected' : 'status-disconnected'}`}
                        >
                          {entry.status === 'ok' ? 'OK' : 'DENIED'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

