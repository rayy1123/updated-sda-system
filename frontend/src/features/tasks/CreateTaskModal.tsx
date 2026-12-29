/**
 * Created by Rayvanes Arrasyid
 * 28/12/2026 - rayvanesarrasyid@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useMemo, useRef, useState, type MouseEvent, type SyntheticEvent } from 'react';
import {
  Bot,
  Folder,
  ListChecks,
  Plus,
  Server,
  Terminal,
  User,
  X,
} from 'lucide-react';
import { ProjectDirectoryPicker } from '../../shared/components/ProjectDirectoryPicker';
import { SESSION_NAME_REGEX } from '../../shared/config/constants';
import { useI18n, type TranslationKey } from '../../shared/i18n/languages';
import { ApiError } from '../../shared/services/mockApi';
import { useAppStore } from '../../shared/store/useAppStore';
import type { AiCliId, TaskPriority, UserRole } from '../../shared/types';

const TASK_PRIORITY_KEYS: Record<TaskPriority, TranslationKey> = {
  urgent: 'priority.urgent',
  high: 'priority.high',
  medium: 'priority.medium',
  low: 'priority.low',
};

interface CreateTaskModalProps {
  open: boolean;
  onClose: () => void;
}

const ASSIGNABLE_ROLES: UserRole[] = ['frontend', 'backend', 'qa', 'developer'];
const PRIORITIES: TaskPriority[] = ['urgent', 'high', 'medium', 'low'];

export function CreateTaskModal({ open, onClose }: CreateTaskModalProps) {
  const { t, tRole } = useI18n();
  const nodes = useAppStore((s) => s.nodes);
  const sessions = useAppStore((s) => s.sessions);
  const teamRoster = useAppStore((s) => s.teamRoster);
  const createTask = useAppStore((s) => s.createTask);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  const assignableUsers = useMemo(
    () => teamRoster.filter((u) => u.active && u.role !== 'viewer'),
    [teamRoster]
  );

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('high');
  const [targetRole, setTargetRole] = useState<UserRole>('frontend');
  const [assigneeUsername, setAssigneeUsername] = useState('');
  const [nodeId, setNodeId] = useState('');
  const [tmuxSessionName, setTmuxSessionName] = useState('');
  const [launcher, setLauncher] = useState<AiCliId>('shell');
  const [cwd, setCwd] = useState('~/projects/sda-web');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onlineNodes = useMemo(
    () => nodes.filter((n) => n.status === 'online'),
    [nodes]
  );

  function suggestNextTmuxName(targetNodeId: string): string {
    const existingNames = new Set(
      sessions
        .filter((s) => s.nodeId === targetNodeId && s.mode === 'tmux')
        .map((s) => s.name)
    );
    let idx = 1;
    while (existingNames.has(`tmux-${idx}`)) {
      idx += 1;
    }
    return `tmux-${idx}`;
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      const defaultNode = onlineNodes[0]?.id ?? nodes[0]?.id ?? '';
      const defaultUser =
        assignableUsers.find((u) => u.role === 'frontend') ?? assignableUsers[0];
      setTitle('');
      setDescription('');
      setPriority('high');
      setTargetRole(defaultUser?.role ?? 'frontend');
      setAssigneeUsername(defaultUser?.username ?? '');
      setNodeId(defaultNode);
      setTmuxSessionName(defaultNode ? suggestNextTmuxName(defaultNode) : 'tmux-1');
      setLauncher('shell');
      setCwd('~/projects/sda-web');
      setError(null);
      if (!dialog.open) {
        dialog.showModal();
      }
      window.requestAnimationFrame(() => titleInputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const selectedNode = nodes.find((n) => n.id === nodeId) ?? null;
  const nodeTmuxSessions = useMemo(
    () => sessions.filter((s) => s.nodeId === nodeId && s.mode === 'tmux'),
    [sessions, nodeId]
  );

  function handleRoleChange(nextRole: UserRole) {
    setTargetRole(nextRole);
    const matchingUser = assignableUsers.find((u) => u.role === nextRole);
    if (matchingUser) {
      setAssigneeUsername(matchingUser.username);
    }
  }

  function handleNodeChange(nextNodeId: string) {
    setNodeId(nextNodeId);
    setTmuxSessionName(suggestNextTmuxName(nextNodeId));
    const target = nodes.find((n) => n.id === nextNodeId);
    if (
      target &&
      launcher !== 'shell' &&
      !target.installedClis.some((c) => c.id === launcher)
    ) {
      setLauncher('shell');
    }
  }

  function handleBackdropClick(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current && !submitting) {
      onClose();
    }
  }

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Judul task wajib diisi.');
      return;
    }
    if (!selectedNode) {
      setError('Pilih PC server yang tersedia terlebih dahulu.');
      return;
    }
    if (selectedNode.status !== 'online') {
      setError(`${selectedNode.code} (${selectedNode.hostname}) sedang offline. Pilih PC yang online.`);
      return;
    }
    const cleanTmux = tmuxSessionName.trim();
    if (!SESSION_NAME_REGEX.test(cleanTmux)) {
      setError('Nama sesi tmux harus 1–32 karakter: huruf, angka, "-" atau "_".');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await createTask({
        title,
        description,
        priority,
        targetRole,
        assigneeUsername,
        nodeId: selectedNode.id,
        tmuxSessionName: cleanTmux,
        launcher,
        cwd,
      });
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal membuat task baru.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal-dialog modal-dialog-lg"
      aria-labelledby="create-task-title"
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
                <ListChecks size={18} />
              </span>
              <h2 id="create-task-title" className="modal-title">
                {t('modal.taskTitle')}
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
              <label htmlFor="task-title" className="field-label">
                {t('modal.taskNameLabel')}
              </label>
              <input
                ref={titleInputRef}
                id="task-title"
                className="text-input"
                placeholder={t('modal.taskNameLabel')}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError(null);
                }}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="task-desc" className="field-label">
                {t('modal.taskDescLabel')}
              </label>
              <textarea
                id="task-desc"
                className="text-input text-area-input"
                rows={2}
                placeholder={t('modal.taskDescLabel')}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-grid-3">
              <div className="field">
                <label htmlFor="task-role" className="field-label">
                  {t('modal.taskRoleLabel')}
                </label>
                <select
                  id="task-role"
                  className="text-input"
                  value={targetRole}
                  onChange={(e) => handleRoleChange(e.target.value as UserRole)}
                >
                  {ASSIGNABLE_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {tRole(r)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="task-assignee" className="field-label">
                  <User size={12} aria-hidden="true" /> {t('modal.taskAssigneeLabel')}
                </label>
                <select
                  id="task-assignee"
                  className="text-input"
                  value={assigneeUsername}
                  onChange={(e) => setAssigneeUsername(e.target.value)}
                >
                  {assignableUsers.map((u) => (
                    <option key={u.id} value={u.username}>
                      {u.displayName} ({tRole(u.role)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="task-priority" className="field-label">
                  {t('modal.taskPriorityLabel')}
                </label>
                <select
                  id="task-priority"
                  className="text-input"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {t(TASK_PRIORITY_KEYS[p])}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <span className="field-label">
                <Server size={12} aria-hidden="true" /> {t('modal.taskPcAllocLabel')}
              </span>
              <div className="pc-picker-grid">
                {nodes.map((node) => {
                  const isOnline = node.status === 'online';
                  const usedSlots = sessions.filter(
                    (s) => s.nodeId === node.id && s.mode === 'tmux'
                  ).length;
                  const isSelected = node.id === nodeId;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      disabled={!isOnline}
                      className={`pc-picker-card ${isSelected ? 'is-selected' : ''} ${!isOnline ? 'is-offline' : ''}`}
                      onClick={() => handleNodeChange(node.id)}
                    >
                      <div className="pc-picker-top">
                        <span className="pc-code-tag">{node.code}</span>
                        <span
                          className={`status-badge ${isOnline ? 'status-connected' : 'status-disconnected'}`}
                        >
                          {isOnline ? t('common.online') : t('common.offline')}
                        </span>
                      </div>
                      <strong className="pc-picker-name">{node.hostname}</strong>
                      <div className="pc-picker-meta">
                        <span>CPU {node.metrics.cpuPercent}%</span>
                        <span>·</span>
                        <span>
                          {usedSlots}/{node.maxTmuxSlots} tmux
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="task-tmux" className="field-label">
                  <Terminal size={12} aria-hidden="true" /> {t('modal.taskTmuxLabel')}
                </label>
                <input
                  id="task-tmux"
                  className="text-input mono-input"
                  placeholder="tmux-1"
                  value={tmuxSessionName}
                  onChange={(e) => setTmuxSessionName(e.target.value)}
                  maxLength={32}
                  spellCheck={false}
                />
              </div>

              <div className="field">
                <label htmlFor="task-cwd" className="field-label">
                  <Folder size={12} aria-hidden="true" /> {t('modal.taskDirLabel')}
                </label>
                <ProjectDirectoryPicker
                  inputId="task-cwd"
                  nodeId={nodeId}
                  value={cwd}
                  onChange={setCwd}
                  allowCreate={true}
                />
              </div>
            </div>

            {selectedNode && (
              <div className="detected-cli-box">
                <span className="detected-cli-label">
                  Slot tmux aktif di <code>{selectedNode.code}</code> (pilih slot tersedia atau buat baru):
                </span>
                <div className="cli-chip-list">
                  <button
                    type="button"
                    className={`cli-preset-chip ${tmuxSessionName === suggestNextTmuxName(selectedNode.id) ? 'is-selected' : ''}`}
                    onClick={() => setTmuxSessionName(suggestNextTmuxName(selectedNode.id))}
                  >
                    <Plus size={11} aria-hidden="true" />
                    <span>Slot Baru ({suggestNextTmuxName(selectedNode.id)})</span>
                  </button>
                  {nodeTmuxSessions.map((s) => (
                    <button
                      key={s.name}
                      type="button"
                      className={`cli-preset-chip ${tmuxSessionName === s.name ? 'is-selected' : ''}`}
                      onClick={() => setTmuxSessionName(s.name)}
                    >
                      <Terminal size={11} aria-hidden="true" />
                      <span>{s.name}</span>
                      <span className="cli-ver">{s.ownerUsername}</span>
                    </button>
                  ))}
                </div>

                {selectedNode.installedClis.length > 0 && (
                  <>
                    <span className="detected-cli-label" style={{ marginTop: 6 }}>
                      AI Coding Agent opsional di <code>{selectedNode.code}</code>:
                    </span>
                    <div className="cli-chip-list">
                      <button
                        type="button"
                        className={`cli-preset-chip ${launcher === 'shell' ? 'is-selected' : ''}`}
                        onClick={() => setLauncher('shell')}
                      >
                        <Terminal size={11} aria-hidden="true" />
                        <span>tmux Shell</span>
                      </button>
                      {selectedNode.installedClis.map((cli) => (
                        <button
                          key={cli.id}
                          type="button"
                          className={`cli-preset-chip cli-tone-${cli.id} ${launcher === cli.id ? 'is-selected' : ''}`}
                          onClick={() => setLauncher(cli.id)}
                        >
                          <Bot size={11} aria-hidden="true" />
                          <span>{cli.name}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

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
                <Plus size={15} />
                <span>{submitting ? t('common.saving') : t('modal.taskSubmit')}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </dialog>
  );
}
