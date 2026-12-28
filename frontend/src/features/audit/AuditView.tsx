/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useState } from 'react';
import { FileText, RefreshCw } from 'lucide-react';
import { ROLE_LABELS } from '../../shared/config/constants';
import { useAppStore } from '../../shared/store/useAppStore';

export function AuditView() {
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
            <h1 className="page-title">Audit Log Aktivitas</h1>
            <p className="page-subtitle">
              Catatan akses login, sesi tmux, Plain Bash, peluncuran AI Agent, perubahan PC/user,
              dan aksi yang ditolak oleh RBAC.
            </p>
          </div>
          <div className="page-header-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => void refreshAuditLogs()}
              disabled={auditLoading}
            >
              <RefreshCw size={14} className={auditLoading ? 'spin' : ''} />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        <section className="panel-card">
          <div className="filter-bar">
            <input
              type="text"
              className="text-input filter-search"
              placeholder="Filter user, aksi, node, atau target..."
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
            />
            <select
              className="text-input filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'ok' | 'denied')}
              aria-label="Filter status audit"
            >
              <option value="all">Semua Status</option>
              <option value="ok">OK</option>
              <option value="denied">Ditolak (Denied)</option>
            </select>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Aktor</th>
                  <th>Aksi</th>
                  <th>PC / Node</th>
                  <th>Target</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="empty-cell">
                      <FileText size={16} aria-hidden="true" /> Tidak ada catatan audit yang cocok.
                    </td>
                  </tr>
                ) : (
                  filtered.map((entry) => (
                    <tr key={entry.id}>
                      <td className="mono-cell">
                        {new Date(entry.timestamp).toLocaleString('id-ID')}
                      </td>
                      <td>
                        <code>{entry.actorUsername}</code>{' '}
                        <span className={`role-badge role-${entry.actorRole}`}>
                          {ROLE_LABELS[entry.actorRole]}
                        </span>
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

