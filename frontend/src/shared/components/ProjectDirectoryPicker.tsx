/**
 * Created by Rayvanes Arrasyid
 * 28/12/2026 - rayvanesarrasyid@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Folder,
  FolderPlus,
  FolderX,
  GitBranch,
  Search,
  Settings,
  Users,
} from 'lucide-react';
import { canAccessTerminal } from '../config/constants';
import { useI18n } from '../i18n/languages';
import { ApiError } from '../services/mockApi';
import { useAppStore } from '../store/useAppStore';

interface ProjectDirectoryPickerProps {
  nodeId: string;
  value: string;
  onChange: (nextPath: string) => void;
  inputId?: string;
  allowCreate?: boolean;
  disabled?: boolean;
}

export function ProjectDirectoryPicker({
  nodeId,
  value,
  onChange,
  inputId,
  allowCreate = true,
  disabled = false,
}: ProjectDirectoryPickerProps) {
  const { t } = useI18n();
  const user = useAppStore((s) => s.user);
  const nodes = useAppStore((s) => s.nodes);
  const projects = useAppStore((s) => s.projects);
  const teamRoster = useAppStore((s) => s.teamRoster);
  const createProject = useAppStore((s) => s.createProject);

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPath, setNewPath] = useState('');
  const [newBranch, setNewBranch] = useState('main');
  const [customPathOpen, setCustomPathOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const targetNode = nodes.find((n) => n.id === nodeId);

  const authorizedMembersCount = useMemo(
    () =>
      teamRoster.filter(
        (u) =>
          u.active &&
          (u.role === 'superadmin' || u.assignedNodeIds.includes(nodeId))
      ).length,
    [teamRoster, nodeId]
  );

  const canCreateHere = allowCreate && canAccessTerminal(user?.role);

  const nodeProjects = useMemo(
    () => projects.filter((p) => p.nodeId === nodeId),
    [projects, nodeId]
  );

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return nodeProjects;
    return nodeProjects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.path.toLowerCase().includes(q) ||
        (p.branch?.toLowerCase().includes(q) ?? false)
    );
  }, [nodeProjects, search]);

  const matchedProject = useMemo(
    () => nodeProjects.find((p) => p.path === value) ?? null,
    [nodeProjects, value]
  );

  const isNoProject = value.trim() === '~' || value.trim() === '';

  useEffect(() => {
    if (!open) return;
    function handleDocMouseDown(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleDocKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleDocMouseDown);
    document.addEventListener('keydown', handleDocKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleDocMouseDown);
      document.removeEventListener('keydown', handleDocKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => searchRef.current?.focus(), 40);
    } else {
      setCreating(false);
      setCustomPathOpen(false);
      setError(null);
    }
  }, [open]);

  function suggestPath(rawName: string): string {
    const slug = rawName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return slug ? `~/projects/${slug}` : '~/projects/';
  }

  async function handleCreateProject() {
    if (submitting || !nodeId) return;
    const cleanName = newName.trim();
    if (!cleanName) {
      setError('Nama project wajib diisi.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const resolvedPath = newPath.trim() || suggestPath(cleanName);
      const created = await createProject(nodeId, cleanName, resolvedPath, newBranch);
      onChange(created.path);
      setNewName('');
      setNewPath('');
      setNewBranch('main');
      setCreating(false);
      setOpen(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menambah project.');
    } finally {
      setSubmitting(false);
    }
  }

  const displayLabel = matchedProject
    ? matchedProject.name
    : isNoProject
      ? t('picker.noProject')
      : value.split('/').filter(Boolean).pop() || value;

  return (
    <div className="project-picker" ref={rootRef}>
      <button
        type="button"
        id={inputId}
        className={`project-picker-trigger ${open ? 'is-open' : ''}`}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="project-picker-main">
          {isNoProject ? (
            <FolderX size={14} className="project-folder-icon muted" aria-hidden="true" />
          ) : (
            <Folder size={14} className="project-folder-icon" aria-hidden="true" />
          )}
          <span className="project-picker-name">{displayLabel}</span>
          {matchedProject?.branch && (
            <span className="project-branch-tag">
              <GitBranch size={11} aria-hidden="true" />
              <span>{matchedProject.branch}</span>
            </span>
          )}
        </span>
        <span className="project-picker-right">
          <code className="project-picker-path">{value || '~'}</code>
          <ChevronDown
            size={14}
            className={`project-chevron ${open ? 'is-open' : ''}`}
            aria-hidden="true"
          />
        </span>
      </button>

      {open && (
        <div
          className="project-picker-popover"
          role="dialog"
          aria-label={`Pilih atau tambah project di ${targetNode?.code ?? 'Server PC'}`}
        >
          <div className="project-scope-banner">
            <span>{t('picker.sharedWorkspace', { code: targetNode?.code ?? 'PC' })}</span>
            <span className="project-scope-pill">
              <Users size={11} aria-hidden="true" />
              <span>{t('picker.authorizedCount', { count: authorizedMembersCount })}</span>
            </span>
          </div>

          <div className="project-search-wrap">
            <Search size={13} aria-hidden="true" />
            <input
              ref={searchRef}
              type="text"
              className="project-search-input"
              placeholder={t('picker.searchPlaceholder', { code: targetNode?.code ?? 'PC' })}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="project-list" role="listbox">
            {filteredProjects.length === 0 ? (
              <div className="project-empty">
                Tidak ada project yang cocok. Klik <strong>New Project</strong> di bawah.
              </div>
            ) : (
              filteredProjects.map((proj) => {
                const isSelected = proj.path === value;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`project-option-row ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => {
                      onChange(proj.path);
                      setOpen(false);
                    }}
                  >
                    <Folder size={14} className="project-opt-icon" aria-hidden="true" />
                    <span className="project-opt-text">
                      <span className="project-opt-name">{proj.name}</span>
                      <span className="project-opt-path">
                        {proj.path}
                        {proj.createdByUsername ? ` · @${proj.createdByUsername}` : ''}
                      </span>
                    </span>
                    {proj.branch && (
                      <span className="project-opt-branch">{proj.branch}</span>
                    )}
                    {isSelected && <Check size={14} className="project-opt-check" aria-hidden="true" />}
                  </button>
                );
              })
            )}
          </div>

          <div className="project-popover-divider" />

          {canCreateHere && !creating && (
            <button
              type="button"
              className="project-action-row"
              onClick={() => {
                setCreating(true);
                setCustomPathOpen(false);
                setError(null);
              }}
            >
              <FolderPlus size={14} aria-hidden="true" />
              <span>{t('picker.newProject')}</span>
              <span className="project-action-hint">{targetNode?.code ?? 'PC'}</span>
            </button>
          )}

          {creating && (
            <div className="project-create-box">
              <div className="project-create-head">
                <strong>{t('picker.addTitle', { code: targetNode?.code ?? 'PC' })}</strong>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => {
                    setCreating(false);
                    setError(null);
                  }}
                >
                  {t('common.cancel')}
                </button>
              </div>
              <input
                type="text"
                className="text-input project-mini-input"
                placeholder="Nama project (mis. ray-api-gateway)"
                value={newName}
                autoFocus
                onChange={(e) => {
                  const val = e.target.value;
                  setNewName(val);
                  setNewPath(suggestPath(val));
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void handleCreateProject();
                  }
                }}
              />
              <div className="project-create-subgrid">
                <input
                  type="text"
                  className="text-input mono-input project-mini-input"
                  placeholder="~/projects/nama-project"
                  value={newPath}
                  onChange={(e) => setNewPath(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void handleCreateProject();
                    }
                  }}
                />
                <input
                  type="text"
                  className="text-input mono-input project-mini-input"
                  placeholder="Branch (main)"
                  value={newBranch}
                  onChange={(e) => setNewBranch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void handleCreateProject();
                    }
                  }}
                />
              </div>
              {error && <p className="field-error-text">{error}</p>}
              <button
                type="button"
                className="btn btn-primary btn-xs btn-block"
                disabled={submitting || !newName.trim()}
                onClick={() => void handleCreateProject()}
              >
                <FolderPlus size={13} />
                <span>{submitting ? t('common.saving') : t('picker.saveAndSelect')}</span>
              </button>
            </div>
          )}

          <div className="project-footer-row">
            <button
              type="button"
              className={`project-action-row is-compact ${isNoProject ? 'is-selected' : ''}`}
              onClick={() => {
                onChange('~');
                setOpen(false);
              }}
            >
              <FolderX size={14} aria-hidden="true" />
              <span>{t('picker.noProjectHome')}</span>
              {isNoProject && <Check size={14} className="project-opt-check" aria-hidden="true" />}
            </button>

            <button
              type="button"
              className={`icon-btn ${customPathOpen ? 'is-active' : ''}`}
              onClick={() => {
                setCustomPathOpen((prev) => !prev);
                setCreating(false);
              }}
              title="Edit path direktori Linux secara manual"
              aria-label="Edit path direktori manual"
            >
              <Settings size={14} />
            </button>
          </div>

          {customPathOpen && (
            <div className="project-custom-row">
              <input
                type="text"
                className="text-input mono-input project-mini-input"
                placeholder="Path custom (mis. /srv/sda/custom)"
                value={value}
                onChange={(e) => onChange(e.target.value)}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
