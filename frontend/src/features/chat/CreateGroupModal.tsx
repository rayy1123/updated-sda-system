/**
 * Created by Rayvanes Arrasyid
 * 28/12/2026 - rayvanesarrasyid@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useRef, useState, type MouseEvent, type SyntheticEvent } from 'react';
import { Hash, Plus, X } from 'lucide-react';
import { useI18n, type TranslationKey } from '../../shared/i18n/languages';
import { ApiError } from '../../shared/services/mockApi';
import { useAppStore } from '../../shared/store/useAppStore';
import type { ChatProgressCategory } from '../../shared/types';

const CHAT_CATEGORY_KEYS: Record<ChatProgressCategory, TranslationKey> = {
  task: 'cat.task',
  cicd: 'cat.cicd',
  qa: 'cat.qa',
  infra: 'cat.infra',
  github: 'cat.github',
};

interface CreateGroupModalProps {
  open: boolean;
  onClose: () => void;
}

const ALL_CATEGORIES: ChatProgressCategory[] = ['task', 'cicd', 'qa', 'infra', 'github'];

export function CreateGroupModal({ open, onClose }: CreateGroupModalProps) {
  const { t } = useI18n();
  const createChatGroup = useAppStore((s) => s.createChatGroup);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categories, setCategories] = useState<ChatProgressCategory[]>(['task', 'cicd']);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setName('');
      setDescription('');
      setCategories(['task', 'cicd']);
      setError(null);
      if (!dialog.open) dialog.showModal();
      window.requestAnimationFrame(() => nameInputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  function toggleCategory(cat: ChatProgressCategory) {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function handleBackdropClick(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current && !submitting) onClose();
  }

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Nama grup wajib diisi.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await createChatGroup({
        name,
        description,
        autoNotifyCategories: categories,
      });
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal membuat grup.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal-dialog"
      aria-labelledby="create-group-title"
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
                <Hash size={18} />
              </span>
              <h2 id="create-group-title" className="modal-title">
                {t('modal.groupTitle')}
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
            <div className="field">
              <label htmlFor="chat-group-name" className="field-label">
                {t('modal.groupName')}
              </label>
              <input
                ref={nameInputRef}
                id="chat-group-name"
                className="text-input mono-input"
                placeholder="release-v2"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="chat-group-desc" className="field-label">
                {t('modal.groupDesc')}
              </label>
              <input
                id="chat-group-desc"
                className="text-input"
                placeholder={t('modal.groupDesc')}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="field">
              <span className="field-label">{t('modal.groupNotifyLabel')}</span>
              <div className="checkbox-chip-grid">
                {ALL_CATEGORIES.map((cat) => {
                  const checked = categories.includes(cat);
                  return (
                    <label
                      key={cat}
                      className={`checkbox-chip ${checked ? 'is-checked' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCategory(cat)}
                      />
                      <span>{t(CHAT_CATEGORY_KEYS[cat])}</span>
                    </label>
                  );
                })}
              </div>
            </div>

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
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Plus size={14} />
                <span>{submitting ? t('common.saving') : t('modal.groupSubmit')}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </dialog>
  );
}
