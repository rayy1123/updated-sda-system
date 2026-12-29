/**
 * Created by Rayvanes Arrasyid
 * 28/12/2026 - rayvanesarrasyid@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useMemo, useRef, useState, type MouseEvent, type SyntheticEvent } from 'react';
import { GitBranch, Play, Server, X } from 'lucide-react';
import { useI18n } from '../../shared/i18n/languages';
import { ApiError } from '../../shared/services/mockApi';
import { useAppStore } from '../../shared/store/useAppStore';

interface CreatePipelineModalProps {
  open: boolean;
  onClose: () => void;
}

export function CreatePipelineModal({ open, onClose }: CreatePipelineModalProps) {
  const { t } = useI18n();
  const nodes = useAppStore((s) => s.nodes);
  const tasks = useAppStore((s) => s.tasks);
  const pipelineConfig = useAppStore((s) => s.pipelineConfig);
  const triggerPipeline = useAppStore((s) => s.triggerPipeline);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const branchInputRef = useRef<HTMLInputElement | null>(null);

  const onlineNodes = useMemo(
    () => nodes.filter((n) => n.status === 'online'),
    [nodes]
  );

  const [branch, setBranch] = useState('feat/release-candidate');
  const [summary, setSummary] = useState('');
  const [linkedTaskCode, setLinkedTaskCode] = useState('');
  const [ciNodeId, setCiNodeId] = useState('');
  const [stagingNodeId, setStagingNodeId] = useState('');
  const [deployTargetLabel, setDeployTargetLabel] = useState('prod-web-01 (Ubuntu + Rust Hub)');
  const [autoDeployStaging, setAutoDeployStaging] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      const defaultCi = onlineNodes[0]?.id ?? '';
      const defaultStaging =
        onlineNodes.find((n) => n.id === 'node-vps')?.id ??
        onlineNodes[onlineNodes.length - 1]?.id ??
        defaultCi;
      setBranch('feat/release-candidate');
      setSummary('');
      setLinkedTaskCode(tasks[0]?.code ?? '');
      setCiNodeId(defaultCi);
      setStagingNodeId(defaultStaging);
      setDeployTargetLabel('prod-web-01 (Ubuntu + Rust Hub)');
      setAutoDeployStaging(pipelineConfig?.autoDeployStaging ?? true);
      setError(null);
      if (!dialog.open) dialog.showModal();
      window.requestAnimationFrame(() => branchInputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function handleBackdropClick(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current && !submitting) onClose();
  }

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!branch.trim()) {
      setError('Nama branch wajib diisi.');
      return;
    }
    if (!ciNodeId || !stagingNodeId) {
      setError('Pilih PC server untuk Continuous Integration dan Staging.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await triggerPipeline({
        branch,
        summary,
        linkedTaskCode: linkedTaskCode || undefined,
        ciNodeId,
        stagingNodeId,
        deployTargetLabel,
        autoDeployStaging,
      });
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menjalankan pipeline.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal-dialog modal-dialog-lg"
      aria-labelledby="trigger-pipe-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!submitting) onClose();
      }}
      onClick={handleBackdropClick}
    >
      {open && (
        <div className="modal-card">
          <div className="modal-header">
            <div className="modal-title-wrap">
              <span className="modal-accent-icon" aria-hidden="true">
                <GitBranch size={18} />
              </span>
              <h2 id="trigger-pipe-title" className="modal-title">
                {t('modal.pipeTitle')}
              </h2>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              disabled={submitting}
              aria-label="Tutup modal"
            >
              <X size={16} />
            </button>
          </div>

          <form className="create-session-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="pipe-branch" className="field-label">
                  {t('modal.pipeBranch')}
                </label>
                <input
                  ref={branchInputRef}
                  id="pipe-branch"
                  className="text-input mono-input"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="main / feat/task-board"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="pipe-task" className="field-label">
                  {t('gh.prTaskLabel')}
                </label>
                <select
                  id="pipe-task"
                  className="text-input"
                  value={linkedTaskCode}
                  onChange={(e) => setLinkedTaskCode(e.target.value)}
                >
                  <option value="">{t('gh.prNoTask')}</option>
                  {tasks.map((t) => (
                    <option key={t.id} value={t.code}>
                      {t.code} · {t.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="pipe-summary" className="field-label">
                {t('modal.pipeSummary')}
              </label>
              <input
                id="pipe-summary"
                className="text-input"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder={t('modal.pipeSummary')}
              />
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="pipe-ci-node" className="field-label">
                  <Server size={12} aria-hidden="true" /> Server Continuous Integration (CI)
                </label>
                <select
                  id="pipe-ci-node"
                  className="text-input"
                  value={ciNodeId}
                  onChange={(e) => setCiNodeId(e.target.value)}
                >
                  {onlineNodes.length === 0 ? (
                    <option value="">Tidak ada PC Online</option>
                  ) : (
                    onlineNodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.code} · {n.hostname} (CPU {n.metrics.cpuPercent}%)
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="field">
                <label htmlFor="pipe-stg-node" className="field-label">
                  <Server size={12} aria-hidden="true" /> Server Staging Target
                </label>
                <select
                  id="pipe-stg-node"
                  className="text-input"
                  value={stagingNodeId}
                  onChange={(e) => setStagingNodeId(e.target.value)}
                >
                  {onlineNodes.length === 0 ? (
                    <option value="">Tidak ada PC Online</option>
                  ) : (
                    onlineNodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.code} · {n.hostname}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="pipe-deploy-target" className="field-label">
                Target Environment Production Deploy
              </label>
              <input
                id="pipe-deploy-target"
                className="text-input mono-input"
                value={deployTargetLabel}
                onChange={(e) => setDeployTargetLabel(e.target.value)}
              />
            </div>

            <label className={`checkbox-chip ${autoDeployStaging ? 'is-checked' : ''}`}>
              <input
                type="checkbox"
                checked={autoDeployStaging}
                onChange={(e) => setAutoDeployStaging(e.target.checked)}
              />
              <span>{t('cicd.autoStaging')}</span>
            </label>

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
                disabled={submitting}
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || onlineNodes.length === 0}
              >
                <Play size={14} />
                <span>{submitting ? t('common.saving') : t('modal.pipeSubmit')}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </dialog>
  );
}
