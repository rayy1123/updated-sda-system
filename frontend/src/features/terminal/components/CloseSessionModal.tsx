/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Trash2, TriangleAlert, Unplug, X } from 'lucide-react';
import { isEngineerRole, isManagerRole } from '../../../shared/config/constants';
import { useI18n } from '../../../shared/i18n/languages';
import { useAppStore } from '../../../shared/store/useAppStore';

export function CloseSessionModal() {
  const { t } = useI18n();
  const user = useAppStore((s) => s.user);
  const nodes = useAppStore((s) => s.nodes);
  const sessions = useAppStore((s) => s.sessions);
  const target = useAppStore((s) => s.closeModalTarget);
  const closeCloseModal = useAppStore((s) => s.closeCloseModal);
  const detachSession = useAppStore((s) => s.detachSession);
  const killSession = useAppStore((s) => s.killSession);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [killing, setKilling] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (target) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [target]);

  const targetSession = target
    ? sessions.find(
        (s) =>
          s.nodeId === target.nodeId &&
          s.mode === target.mode &&
          s.name === target.name
      )
    : null;
  const targetNode = target ? nodes.find((n) => n.id === target.nodeId) : null;
  const isTmux = target?.mode === 'tmux';

  const canKill =
    Boolean(user) &&
    (isManagerRole(user?.role) ||
      (isEngineerRole(user?.role) && targetSession?.ownerUsername === user?.username));

  function handleBackdropClick(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current && !killing) {
      closeCloseModal();
    }
  }

  async function handleKill() {
    if (!target || killing || !canKill) return;
    setKilling(true);
    try {
      await killSession(target);
    } finally {
      setKilling(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal-dialog"
      aria-labelledby="close-modal-title"
      aria-describedby="close-modal-desc"
      onCancel={(e) => {
        e.preventDefault();
        if (!killing) {
          closeCloseModal();
        }
      }}
      onClick={handleBackdropClick}
    >
      {target && (
        <div className="modal-card">
          <div className="modal-header">
            <div className="modal-title-wrap">
              <span className="modal-warning-icon" aria-hidden="true">
                <TriangleAlert size={18} />
              </span>
              <h2 id="close-modal-title" className="modal-title">
                {isTmux ? t('modal.closeTmuxTitle') : t('modal.closeBashTitle')}
              </h2>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={closeCloseModal}
              disabled={killing}
              aria-label="Tutup modal"
            >
              <X size={16} />
            </button>
          </div>

          <div id="close-modal-desc" className="modal-body">
            <p>
              Pilih tindakan untuk {isTmux ? 'sesi tmux' : 'Plain Bash'}{' '}
              <strong className="modal-session-name">{target.name}</strong>
              {targetNode ? ` di ${targetNode.hostname}` : ''}:
            </p>
            {isTmux ? (
              <ul className="modal-hints">
                <li>
                  <strong>Detach (Tutup Tab Saja):</strong> Hanya menutup tampilan browser; proses
                  di <code>tmux</code> tetap hidup di OS.
                </li>
                <li>
                  <strong>Kill (Hapus Permanen):</strong> Menjalankan{' '}
                  <code>tmux kill-session -t {target.name}</code> dan menghentikan seluruh proses
                  di dalamnya.
                </li>
              </ul>
            ) : (
              <ul className="modal-hints">
                <li>
                  <strong>Plain Bash</strong> tetap hidup otomatis saat Anda pindah tab, refresh,
                  atau logout.
                </li>
                <li>
                  <strong>Tutup Terminal:</strong> Menghentikan proses PTY Plain Bash ini secara
                  permanen dan menghapusnya dari daftar (sama seperti mengetik <code>exit</code>).
                </li>
              </ul>
            )}

            {!canKill && targetSession && (
              <div className="form-error">
                Sesi ini dimiliki oleh <strong>{targetSession.ownerUsername}</strong>. Anggota
                tim non-manager hanya diizinkan melakukan <strong>Detach</strong> pada sesi milik
                user lain.
              </div>
            )}
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={closeCloseModal}
              disabled={killing}
            >
              {t('common.cancel')}
            </button>
            {isTmux && (
              <button
                type="button"
                className="btn btn-detach"
                onClick={() => detachSession(target)}
                disabled={killing}
              >
                <Unplug size={15} />
                <span>{t('modal.detachOnly')}</span>
              </button>
            )}
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => void handleKill()}
              disabled={killing || !canKill}
              title={canKill ? t('modal.killPerm') : t('common.readOnly')}
            >
              <Trash2 size={15} />
              <span>
                {killing
                  ? t('common.saving')
                  : isTmux
                    ? t('modal.killPerm')
                    : t('modal.closeTerm')}
              </span>
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

