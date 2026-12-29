/**
 * Created by Rayvanes Arrasyid
 * 28/12/2026 - rayvanesarrasyid@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  CircleDot,
  Clock,
  Folder,
  Kanban,
  List,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  Server,
  Terminal,
  Trash2,
  User,
} from 'lucide-react';
import {
  canAccessTerminal,
  isManagerRole,
  ROLE_LOGO_PATHS,
} from '../../shared/config/constants';
import { useI18n, type TranslationKey } from '../../shared/i18n/languages';
import { useAppStore } from '../../shared/store/useAppStore';
import type { TaskPriority, TaskStatus, TeamTask, UserRole } from '../../shared/types';
import { CreateTaskModal } from './CreateTaskModal';

const TASK_STATUS_KEYS: Record<TaskStatus, TranslationKey> = {
  todo: 'taskStatus.todo',
  in_progress: 'taskStatus.in_progress',
  in_review: 'taskStatus.in_review',
  done: 'taskStatus.done',
};

const TASK_PRIORITY_KEYS: Record<TaskPriority, TranslationKey> = {
  urgent: 'priority.urgent',
  high: 'priority.high',
  medium: 'priority.medium',
  low: 'priority.low',
};

const BOARD_COLUMN_IDS: TaskStatus[] = ['todo', 'in_progress', 'in_review', 'done'];

export function TasksView() {
  const { t, tRole } = useI18n();
  const user = useAppStore((s) => s.user);
  const nodes = useAppStore((s) => s.nodes);
  const sessions = useAppStore((s) => s.sessions);
  const tasks = useAppStore((s) => s.tasks);

  const updateTask = useAppStore((s) => s.updateTask);
  const deleteTask = useAppStore((s) => s.deleteTask);
  const openTaskWorkspace = useAppStore((s) => s.openTaskWorkspace);

  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');
  const [nodeFilter, setNodeFilter] = useState<string>('all');
  const [onlyMine, setOnlyMine] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [noteEditingId, setNoteEditingId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const isMgr = isManagerRole(user?.role);
  const isQa = user?.role === 'qa';
  const isViewer = !canAccessTerminal(user?.role);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      if (onlyMine && user && t.assigneeUsername !== user.username) return false;
      if (roleFilter !== 'all' && t.targetRole !== roleFilter) return false;
      if (nodeFilter !== 'all' && t.nodeId !== nodeFilter) return false;
      if (!q) return true;
      const node = nodes.find((n) => n.id === t.nodeId);
      return (
        t.code.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.assigneeUsername.toLowerCase().includes(q) ||
        t.tmuxSessionName.toLowerCase().includes(q) ||
        (node?.code.toLowerCase().includes(q) ?? false) ||
        (node?.hostname.toLowerCase().includes(q) ?? false)
      );
    });
  }, [tasks, nodes, user, onlyMine, roleFilter, nodeFilter, searchQuery]);

  function canUpdateTask(task: TeamTask): boolean {
    if (!user || isViewer) return false;
    return isMgr || isQa || task.assigneeUsername === user.username;
  }

  function startNoteEdit(task: TeamTask) {
    setNoteEditingId(task.id);
    setNoteDraft(task.qaNote ?? '');
  }

  function saveNote(taskId: string) {
    void updateTask(taskId, { qaNote: noteDraft });
    setNoteEditingId(null);
  }

  function renderTaskCard(task: TeamTask) {
    const node = nodes.find((n) => n.id === task.nodeId);
    const isOnline = node?.status === 'online';
    const hasSession = sessions.some(
      (s) =>
        s.nodeId === task.nodeId &&
        s.mode === 'tmux' &&
        s.name === task.tmuxSessionName
    );
    const editable = canUpdateTask(task);
    const isMine = user?.username === task.assigneeUsername;

    return (
      <article key={task.id} className={`task-card priority-${task.priority}`}>
        <div className="task-card-head">
          <div className="task-code-group">
            <span className="task-code">{task.code}</span>
            <span className={`priority-pill prio-${task.priority}`}>
              {t(TASK_PRIORITY_KEYS[task.priority])}
            </span>
            {isMine && <span className="mini-tag">{t('tasks.youTag')}</span>}
          </div>

          {isMgr && (
            <button
              type="button"
              className="icon-btn danger-hover"
              onClick={() => void deleteTask(task.id)}
              title={`Hapus ${task.code}`}
              aria-label={`Hapus ${task.code}`}
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>

        <h3 className="task-card-title">{task.title}</h3>
        <p className="task-card-desc">{task.description}</p>

        <div className="task-meta-row">
          <button
            type="button"
            className={`task-role-pill role-${task.targetRole} ${
              roleFilter === task.targetRole ? 'is-filtered' : ''
            }`}
            onClick={() =>
              setRoleFilter((prev) =>
                prev === task.targetRole ? 'all' : task.targetRole
              )
            }
            title={
              roleFilter === task.targetRole
                ? t('tasks.allRoles')
                : tRole(task.targetRole)
            }
          >
            <img
              src={ROLE_LOGO_PATHS[task.targetRole]}
              alt=""
              className="task-role-logo"
              aria-hidden="true"
            />
            <span>{tRole(task.targetRole)}</span>
          </button>
          <span className="task-assignee">
            <User size={11} aria-hidden="true" />
            <span>{task.assigneeUsername}</span>
          </span>
        </div>

        <div className={`task-server-bind ${isOnline ? 'is-online' : 'is-offline'}`}>
          <div className="task-server-line">
            <span
              className={`status-dot ${isOnline ? 'status-connected' : 'status-disconnected'}`}
              aria-hidden="true"
            />
            <Server size={12} aria-hidden="true" />
            <strong>{node ? `${node.code} · ${node.hostname}` : 'PC Unassigned'}</strong>
          </div>
          <div className="task-tmux-line">
            <span className="mode-pill mode-tmux">tmux</span>
            <code>{task.tmuxSessionName}</code>
            {task.launcher !== 'shell' && (
              <span className="task-cli-tag">
                <Bot size={10} aria-hidden="true" />
                {task.launcher}
              </span>
            )}
            <span className="task-slot-state">
              {hasSession
                ? t('common.active')
                : isOnline
                  ? t('tasks.slotReady')
                  : t('common.offline')}
            </span>
          </div>
          <div className="task-cwd-line">
            <Folder size={11} aria-hidden="true" />
            <code>{task.cwd}</code>
          </div>
        </div>

        {task.qaNote && noteEditingId !== task.id && (
          <div className="task-qa-note">
            <MessageSquare size={12} aria-hidden="true" />
            <span>{task.qaNote}</span>
          </div>
        )}

        {noteEditingId === task.id && (
          <div className="task-note-editor">
            <input
              type="text"
              className="text-input"
              placeholder={t('tasks.qaNotePlaceholder')}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
            />
            <div className="task-note-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setNoteEditingId(null)}
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => saveNote(task.id)}
              >
                {t('common.save')}
              </button>
            </div>
          </div>
        )}

        <div className="task-card-footer">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={!isOnline || isViewer}
            onClick={() => void openTaskWorkspace(task)}
            title={
              isOnline
                ? `Buka ${node?.code}:${task.tmuxSessionName}`
                : 'PC target sedang offline'
            }
          >
            <Terminal size={13} />
            <span>{t('tasks.openSlotBtn', { name: task.tmuxSessionName })}</span>
          </button>

          <div className="task-transition-group">
            {editable && task.status === 'todo' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => void updateTask(task.id, { status: 'in_progress' })}
              >
                <span>{t('tasks.startBtn')}</span>
                <ArrowRight size={12} />
              </button>
            )}

            {editable && task.status === 'in_progress' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => void updateTask(task.id, { status: 'in_review' })}
              >
                <span>{t('tasks.sendQaBtn')}</span>
                <ArrowRight size={12} />
              </button>
            )}

            {editable && task.status === 'in_review' && (isQa || isMgr) && (
              <>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => void updateTask(task.id, { status: 'in_progress' })}
                  title="Kembalikan ke developer"
                >
                  <RotateCcw size={12} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => void updateTask(task.id, { status: 'done' })}
                >
                  <CheckCircle2 size={12} />
                  <span>{t('common.approve')}</span>
                </button>
              </>
            )}

            {editable && task.status === 'done' && (isQa || isMgr) && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => void updateTask(task.id, { status: 'todo' })}
              >
                <RotateCcw size={12} />
                <span>{t('common.reopen')}</span>
              </button>
            )}

            {editable && noteEditingId !== task.id && (
              <button
                type="button"
                className="icon-btn"
                onClick={() => startNoteEdit(task)}
                title="Tambah / ubah catatan QA"
                aria-label="Tambah catatan QA"
              >
                <MessageSquare size={13} />
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="page-scroll">
      <div className="page-container">
        <header className="page-header">
          <div>
            <h1 className="page-title">{t('tasks.title')}</h1>
            <p className="page-subtitle">{t('tasks.subtitle')}</p>
          </div>
          <div className="page-header-actions">
            <div className="view-toggle" role="group" aria-label="Tampilan Board atau List">
              <button
                type="button"
                className={`view-toggle-btn ${viewMode === 'board' ? 'is-active' : ''}`}
                onClick={() => setViewMode('board')}
              >
                <Kanban size={14} />
                <span>Board</span>
              </button>
              <button
                type="button"
                className={`view-toggle-btn ${viewMode === 'list' ? 'is-active' : ''}`}
                onClick={() => setViewMode('list')}
              >
                <List size={14} />
                <span>List</span>
              </button>
            </div>

            {isMgr && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setCreateOpen(true)}
              >
                <Plus size={14} />
                <span>{t('tasks.createBtn')}</span>
              </button>
            )}
          </div>
        </header>

        {/* Server Resource Pool Strip */}
        <section className="pool-strip" aria-label="Status Pool Server PC">
          <button
            type="button"
            className={`pool-node-pill ${nodeFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => setNodeFilter('all')}
          >
            <Server size={13} aria-hidden="true" />
            <span>{t('dock.allPcs', { count: nodes.length })}</span>
          </button>

          {nodes.map((node) => {
            const usedTmux = sessions.filter(
              (s) => s.nodeId === node.id && s.mode === 'tmux'
            ).length;
            const boundTasks = tasks.filter(
              (t) => t.nodeId === node.id && t.status !== 'done'
            ).length;
            const isOnline = node.status === 'online';
            return (
              <button
                key={node.id}
                type="button"
                className={`pool-node-pill ${nodeFilter === node.id ? 'is-active' : ''} ${!isOnline ? 'is-offline' : ''}`}
                onClick={() =>
                  setNodeFilter((prev) => (prev === node.id ? 'all' : node.id))
                }
              >
                <span
                  className={`status-dot ${isOnline ? 'status-connected' : 'status-disconnected'}`}
                  aria-hidden="true"
                />
                <strong>{node.code}</strong>
                <span className="pool-node-meta">
                  {usedTmux}/{node.maxTmuxSlots} tmux · {boundTasks} task
                </span>
              </button>
            );
          })}
        </section>

        {/* Filter Toolbar */}
        <section className="dash-toolbar" aria-label="Filter Task">
          <div className="dash-search-box">
            <Search size={14} aria-hidden="true" />
            <input
              type="text"
              placeholder={t('tasks.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <button
            type="button"
            className={`filter-pill ${onlyMine ? 'is-active' : ''}`}
            onClick={() => setOnlyMine((prev) => !prev)}
          >
            {t('tasks.mineFilter', {
              count: tasks.filter((item) => item.assigneeUsername === user?.username).length,
            })}
          </button>

          <select
            className="text-input filter-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as UserRole | 'all')}
            aria-label="Filter role target task"
          >
            <option value="all">{t('tasks.allRoles')}</option>
            <option value="frontend">{tRole('frontend')}</option>
            <option value="backend">{tRole('backend')}</option>
            <option value="qa">{tRole('qa')}</option>
            <option value="developer">{tRole('developer')}</option>
          </select>
        </section>

        {/* Board or List View */}
        {viewMode === 'board' ? (
          <div className="kanban-grid">
            {BOARD_COLUMN_IDS.map((colId) => {
              const colLabel = t(TASK_STATUS_KEYS[colId]);
              const colTasks = filteredTasks.filter((item) => item.status === colId);
              return (
                <section key={colId} className="kanban-col" aria-label={colLabel}>
                  <header className="kanban-col-head">
                    <div className="kanban-col-title">
                      {colId === 'todo' && <CircleDot size={14} aria-hidden="true" />}
                      {colId === 'in_progress' && <Clock size={14} aria-hidden="true" />}
                      {colId === 'in_review' && <Search size={14} aria-hidden="true" />}
                      {colId === 'done' && <CheckCircle2 size={14} aria-hidden="true" />}
                      <h2>{colLabel}</h2>
                    </div>
                    <span className="count-pill">{colTasks.length}</span>
                  </header>

                  <div className="kanban-col-body">
                    {colTasks.length === 0 ? (
                      <div className="kanban-empty">{t('tasks.emptyCol')}</div>
                    ) : (
                      colTasks.map(renderTaskCard)
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <section className="panel-card">
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID &amp; Task</th>
                    <th>Role / Assignee</th>
                    <th>Server PC &amp; tmux</th>
                    <th>{t('audit.colStatus')}</th>
                    <th>{t('audit.colAction')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="empty-cell">
                        {t('tasks.colEmptyFilter')}
                      </td>
                    </tr>
                  ) : (
                    filteredTasks.map((task) => {
                      const node = nodes.find((n) => n.id === task.nodeId);
                      const isOnline = node?.status === 'online';
                      const editable = canUpdateTask(task);
                      return (
                        <tr key={task.id}>
                          <td>
                            <div className="table-primary">
                              <span className="task-code">{task.code}</span> {task.title}
                            </div>
                            <div className="table-secondary">{task.description}</div>
                          </td>
                          <td>
                            <span className={`role-badge role-${task.targetRole}`}>
                              {tRole(task.targetRole)}
                            </span>{' '}
                            <code>{task.assigneeUsername}</code>
                          </td>
                          <td>
                            <div className="mono-cell">
                              {node?.code ?? '—'} · <code>{task.tmuxSessionName}</code>
                            </div>
                            <div className="table-secondary">
                              {isOnline ? 'Online' : 'Offline'} · {task.cwd}
                            </div>
                          </td>
                          <td>
                            {editable ? (
                              <select
                                className="compact-select"
                                value={task.status}
                                onChange={(e) =>
                                  void updateTask(task.id, {
                                    status: e.target.value as TaskStatus,
                                  })
                                }
                                aria-label={`Ubah status ${task.code}`}
                              >
                                <option value="todo">{t('taskStatus.todo')}</option>
                                <option value="in_progress">{t('taskStatus.in_progress')}</option>
                                <option value="in_review">{t('taskStatus.in_review')}</option>
                                {(isQa || isMgr) && (
                                  <option value="done">{t('taskStatus.done')}</option>
                                )}
                              </select>
                            ) : (
                              <span className="mini-tag">
                                {t(TASK_STATUS_KEYS[task.status])}
                              </span>
                            )}
                          </td>
                          <td>
                            <div className="row-actions">
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                disabled={!isOnline || isViewer}
                                onClick={() => void openTaskWorkspace(task)}
                              >
                                <Terminal size={12} />
                                <span>{task.tmuxSessionName}</span>
                              </button>
                              {isMgr && (
                                <button
                                  type="button"
                                  className="icon-btn danger-hover"
                                  onClick={() => void deleteTask(task.id)}
                                  aria-label={`Hapus ${task.code}`}
                                >
                                  <Trash2 size={13} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      <CreateTaskModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}
