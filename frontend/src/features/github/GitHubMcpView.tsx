/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useMemo, useState, type SyntheticEvent } from 'react';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Cpu,
  FolderGit2,
  GitBranch,
  GitMerge,
  GitPullRequest,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  canAccessTerminal,
  isManagerRole,
  ROLE_LABELS,
  ROLE_LOGO_PATHS,
} from '../../shared/config/constants';
import { useI18n, type TranslationKey } from '../../shared/i18n/languages';
import { ApiError } from '../../shared/services/mockApi';
import { useAppStore } from '../../shared/store/useAppStore';
import type {
  GitHubMcpTransport,
  GitHubMergeStrategy,
  GitHubPrStatus,
} from '../../shared/types';

const PR_STATUS_KEYS: Record<GitHubPrStatus, TranslationKey> = {
  open: 'pr.open',
  approved: 'pr.approved',
  merged: 'pr.merged',
  closed: 'pr.closed',
};

const MERGE_LABELS: Record<GitHubMergeStrategy, string> = {
  squash: 'Squash & Merge',
  merge: 'Merge Commit',
  rebase: 'Rebase & Merge',
};

export function GitHubMcpView() {
  const { t } = useI18n();
  const user = useAppStore((s) => s.user);
  const nodes = useAppStore((s) => s.nodes);
  const projects = useAppStore((s) => s.projects);
  const tasks = useAppStore((s) => s.tasks);
  const githubConfig = useAppStore((s) => s.githubConfig);
  const githubRepos = useAppStore((s) => s.githubRepos);
  const githubPullRequests = useAppStore((s) => s.githubPullRequests);

  const updateGitHubConfig = useAppStore((s) => s.updateGitHubConfig);
  const saveGitHubRepoRule = useAppStore((s) => s.saveGitHubRepoRule);
  const createPullRequest = useAppStore((s) => s.createPullRequest);
  const approvePullRequest = useAppStore((s) => s.approvePullRequest);
  const mergePullRequest = useAppStore((s) => s.mergePullRequest);
  const selectChatGroup = useAppStore((s) => s.selectChatGroup);
  const setActiveView = useAppStore((s) => s.setActiveView);
  const showToast = useAppStore((s) => s.showToast);

  const isSuperadmin = user?.role === 'superadmin';
  const isMgr = isManagerRole(user?.role);
  const isQa = user?.role === 'qa';
  const canOperate = canAccessTerminal(user?.role);

  // Superadmin Organization & MCP config draft state
  const [orgInput, setOrgInput] = useState(githubConfig?.organization ?? 'NX-Dev-Team');
  const [mcpServerName, setMcpServerName] = useState(
    githubConfig?.mcpServerName ?? 'github-mcp-server'
  );
  const [mcpTransport, setMcpTransport] = useState<GitHubMcpTransport>(
    githubConfig?.mcpTransport ?? 'http_sse'
  );
  const [mcpEndpoint, setMcpEndpoint] = useState(
    githubConfig?.mcpEndpoint ?? 'https://mcp.sda.local/github/v1/sse'
  );
  const [defaultStrategy, setDefaultStrategy] = useState<GitHubMergeStrategy>(
    githubConfig?.defaultMergeStrategy ?? 'squash'
  );
  const [autoNotifyGeneral, setAutoNotifyGeneral] = useState(
    githubConfig?.autoNotifyGeneral ?? true
  );
  const [savingConfig, setSavingConfig] = useState(false);

  // Add project mapping state (Superadmin)
  const unmappedProjects = useMemo(() => {
    const mappedIds = new Set(githubRepos.map((r) => r.projectId));
    return projects.filter((p) => !mappedIds.has(p.id));
  }, [projects, githubRepos]);

  const [addProjectId, setAddProjectId] = useState('');
  const [addBaseBranch, setAddBaseBranch] = useState('main');
  const [addStrategy, setAddStrategy] = useState<GitHubMergeStrategy>('squash');
  const [savingRepo, setSavingRepo] = useState(false);

  // PR creation & filtering
  const enabledRepos = useMemo(
    () => githubRepos.filter((r) => r.enabled),
    [githubRepos]
  );
  const [prStatusFilter, setPrStatusFilter] = useState<'all' | GitHubPrStatus>('all');
  const [prFormOpen, setPrFormOpen] = useState(false);
  const [prRepoId, setPrRepoId] = useState('');
  const [prTitle, setPrTitle] = useState('');
  const [prSourceBranch, setPrSourceBranch] = useState('');
  const [prTaskCode, setPrTaskCode] = useState('');
  const [submittingPr, setSubmittingPr] = useState(false);

  useEffect(() => {
    if (!githubConfig) return;
    setOrgInput(githubConfig.organization);
    setMcpServerName(githubConfig.mcpServerName);
    setMcpTransport(githubConfig.mcpTransport);
    setMcpEndpoint(githubConfig.mcpEndpoint);
    setDefaultStrategy(githubConfig.defaultMergeStrategy);
    setAutoNotifyGeneral(githubConfig.autoNotifyGeneral);
  }, [githubConfig]);

  useEffect(() => {
    if (!addProjectId && unmappedProjects[0]?.id) {
      setAddProjectId(unmappedProjects[0].id);
    }
  }, [addProjectId, unmappedProjects]);

  useEffect(() => {
    if (!prRepoId && enabledRepos[0]?.id) {
      setPrRepoId(enabledRepos[0].id);
    }
  }, [prRepoId, enabledRepos]);

  const filteredPrs = useMemo(() => {
    if (prStatusFilter === 'all') return githubPullRequests;
    return githubPullRequests.filter((pr) => pr.status === prStatusFilter);
  }, [githubPullRequests, prStatusFilter]);

  async function handleSaveMcpConfig(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isSuperadmin || savingConfig) return;
    setSavingConfig(true);
    try {
      await updateGitHubConfig({
        organization: orgInput.trim(),
        mcpServerName: mcpServerName.trim(),
        mcpTransport,
        mcpEndpoint: mcpEndpoint.trim(),
        defaultMergeStrategy: defaultStrategy,
        autoNotifyGeneral,
      });
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Gagal menyimpan konfigurasi MCP.');
    } finally {
      setSavingConfig(false);
    }
  }

  async function handleAddRepoMapping(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isSuperadmin || !addProjectId || savingRepo) return;
    setSavingRepo(true);
    try {
      await saveGitHubRepoRule({
        projectId: addProjectId,
        baseBranch: addBaseBranch.trim() || 'main',
        enabled: true,
        requirePrReview: true,
        allowDirectPush: false,
        mergeStrategy: addStrategy,
      });
      setAddProjectId('');
      setAddBaseBranch('main');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Gagal menghubungkan project ke GitHub.');
    } finally {
      setSavingRepo(false);
    }
  }

  async function handleCreatePr(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canOperate || submittingPr) return;
    setSubmittingPr(true);
    try {
      await createPullRequest({
        repoRuleId: prRepoId,
        title: prTitle,
        sourceBranch: prSourceBranch,
        linkedTaskCode: prTaskCode || undefined,
      });
      setPrTitle('');
      setPrSourceBranch('');
      setPrTaskCode('');
      setPrFormOpen(false);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Gagal membuka Pull Request.');
    } finally {
      setSubmittingPr(false);
    }
  }

  function openGeneralInfoFeed() {
    void selectChatGroup('grp-general');
    setActiveView('chat');
  }

  return (
    <div className="page-scroll">
      <div className="page-container">
        <header className="page-header">
          <div className="gh-hero-title-row">
            <img src="/cli/github.svg" alt="" className="gh-hero-emblem" aria-hidden="true" />
            <div>
              <div className="gh-hero-kicker-row">
                <span className="nav-priority-tag is-p1">{t('gh.kicker')}</span>
                <span className="status-badge status-connected">
                  <span className="status-dot status-connected" aria-hidden="true" />
                  {githubConfig?.mcpStatus === 'connected' ? 'MCP Connected' : 'MCP Standby'}
                </span>
              </div>
              <h1 className="page-title">{t('gh.title')}</h1>
              <p className="page-subtitle">
                {t('gh.subtitle')}
              </p>
            </div>
          </div>

          <div className="page-header-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={openGeneralInfoFeed}
            >
              <Bell size={14} />
              <span>{t('gh.generalNotif')}</span>
            </button>
            {canOperate && enabledRepos.length > 0 && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setPrFormOpen((v) => !v)}
              >
                <GitPullRequest size={14} />
                <span>{prFormOpen ? t('gh.closePrForm') : t('gh.openPr')}</span>
              </button>
            )}
          </div>
        </header>

        {/* Tier 1: Superadmin Organization & MCP Context Configuration */}
        <section
          className={`panel-card ${isSuperadmin ? 'is-featured' : ''}`}
          aria-labelledby="gh-mcp-heading"
        >
          <div className="cicd-rules-head">
            <div>
              <h2 id="gh-mcp-heading" className="panel-title">
                <Cpu size={16} aria-hidden="true" />
                <span>{t('gh.orgTitle')}</span>
              </h2>
              <p className="muted-text" style={{ margin: '4px 0 0' }}>
                {isSuperadmin ? t('gh.orgSuperadminDesc') : t('gh.orgMemberDesc')}
              </p>
            </div>

            {!isSuperadmin && (
              <span className="gh-lock-pill">
                <Lock size={12} aria-hidden="true" />
                <span>{t('gh.superadminOnly')}</span>
              </span>
            )}
          </div>

          {isSuperadmin ? (
            <form className="admin-form" onSubmit={handleSaveMcpConfig}>
              <div className="form-grid-4">
                <div className="field">
                  <label htmlFor="gh-org" className="field-label">
                    {t('gh.orgField')}
                  </label>
                  <input
                    id="gh-org"
                    className="text-input mono-input"
                    value={orgInput}
                    onChange={(e) => setOrgInput(e.target.value)}
                    placeholder="mis. NX-Dev-Team"
                  />
                </div>

                <div className="field">
                  <label htmlFor="gh-mcp-server" className="field-label">
                    {t('gh.mcpServerField')}
                  </label>
                  <input
                    id="gh-mcp-server"
                    className="text-input mono-input"
                    value={mcpServerName}
                    onChange={(e) => setMcpServerName(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label htmlFor="gh-transport" className="field-label">
                    {t('gh.transportField')}
                  </label>
                  <select
                    id="gh-transport"
                    className="text-input"
                    value={mcpTransport}
                    onChange={(e) => setMcpTransport(e.target.value as GitHubMcpTransport)}
                  >
                    <option value="http_sse">HTTP SSE (Remote Hub)</option>
                    <option value="stdio">Stdio (Local Binary)</option>
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="gh-default-merge" className="field-label">
                    {t('gh.mergeDefaultField')}
                  </label>
                  <select
                    id="gh-default-merge"
                    className="text-input"
                    value={defaultStrategy}
                    onChange={(e) =>
                      setDefaultStrategy(e.target.value as GitHubMergeStrategy)
                    }
                  >
                    <option value="squash">Squash &amp; Merge</option>
                    <option value="merge">Merge Commit</option>
                    <option value="rebase">Rebase &amp; Merge</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="gh-endpoint" className="field-label">
                    {t('gh.endpointField')}
                  </label>
                  <input
                    id="gh-endpoint"
                    className="text-input mono-input"
                    value={mcpEndpoint}
                    onChange={(e) => setMcpEndpoint(e.target.value)}
                  />
                </div>

                <div className="field" style={{ justifyContent: 'flex-end' }}>
                  <div className="gh-config-footer-row">
                    <label
                      className={`checkbox-chip ${autoNotifyGeneral ? 'is-checked' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={autoNotifyGeneral}
                        onChange={(e) => setAutoNotifyGeneral(e.target.checked)}
                      />
                      <span>{t('gh.autoNotifyLabel')}</span>
                    </label>
                    <button
                      type="submit"
                      className="btn btn-primary btn-sm"
                      disabled={savingConfig}
                    >
                      <ShieldCheck size={14} />
                      <span>{savingConfig ? t('common.saving') : t('gh.saveConfig')}</span>
                    </button>
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <div className="gh-readonly-grid">
              <div className="gh-readonly-item">
                <span>Organization</span>
                <strong>{githubConfig?.organization}</strong>
              </div>
              <div className="gh-readonly-item">
                <span>MCP Endpoint</span>
                <strong>
                  {githubConfig?.mcpServerName} ({githubConfig?.mcpTransport})
                </strong>
              </div>
              <div className="gh-readonly-item">
                <span>Default Merge</span>
                <strong>{githubConfig?.defaultMergeStrategy.toUpperCase()}</strong>
              </div>
              <div className="gh-readonly-item">
                <span>Token Scope</span>
                <strong>{githubConfig?.tokenMasked}</strong>
              </div>
            </div>
          )}

          <div className="gh-tools-bar">
            <span className="gh-tools-label">
              <Sparkles size={12} aria-hidden="true" /> {t('gh.exposedTools')}
            </span>
            <div className="gh-tools-list">
              {(githubConfig?.exposedTools ?? []).map((tool) => (
                <code key={tool} className="gh-tool-pill">
                  {tool}
                </code>
              ))}
            </div>
          </div>
        </section>

        {/* Tier 1B: Project-Specific Base Branch & Merge Governance */}
        <section className="panel-card" aria-labelledby="gh-projects-heading">
          <div className="cicd-rules-head">
            <div>
              <h2 id="gh-projects-heading" className="panel-title">
                <FolderGit2 size={16} aria-hidden="true" />
                <span>
                  {t('gh.repoTitle', { count: githubRepos.length })}
                </span>
              </h2>
              <p className="muted-text" style={{ margin: '4px 0 0' }}>
                {t('gh.repoSub', { org: githubConfig?.organization ?? 'NX-Dev-Team' })}
              </p>
            </div>
          </div>

          {isSuperadmin && unmappedProjects.length > 0 && (
            <form className="gh-add-repo-bar" onSubmit={handleAddRepoMapping}>
              <select
                className="text-input"
                value={addProjectId}
                onChange={(e) => setAddProjectId(e.target.value)}
                aria-label="Pilih project PC yang akan dihubungkan ke GitHub"
              >
                {unmappedProjects.map((p) => {
                  const node = nodes.find((n) => n.id === p.nodeId);
                  return (
                    <option key={p.id} value={p.id}>
                      {p.name} ({node?.code ?? 'PC'} · {p.path})
                    </option>
                  );
                })}
              </select>
              <input
                type="text"
                className="text-input mono-input"
                value={addBaseBranch}
                onChange={(e) => setAddBaseBranch(e.target.value)}
                placeholder="Base branch (main / staging)"
                aria-label="Base branch project"
              />
              <select
                className="text-input"
                value={addStrategy}
                onChange={(e) => setAddStrategy(e.target.value as GitHubMergeStrategy)}
                aria-label="Strategi merge project"
              >
                <option value="squash">Squash</option>
                <option value="merge">Merge Commit</option>
                <option value="rebase">Rebase</option>
              </select>
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={savingRepo}
              >
                <Plus size={14} />
                <span>{t('gh.connectProject')}</span>
              </button>
            </form>
          )}

          <div className="table-wrap">
            <table className="data-table gh-governance-table">
              <thead>
                <tr>
                  <th>{t('gh.colProject')}</th>
                  <th>{t('gh.colRepo')}</th>
                  <th>{t('gh.colBase')}</th>
                  <th>{t('gh.colMerge')}</th>
                  <th>{t('gh.colReview')}</th>
                  <th>{t('gh.colStatus')}</th>
                </tr>
              </thead>
              <tbody>
                {githubRepos.map((repo) => {
                  const node = nodes.find((n) => n.id === repo.nodeId);
                  return (
                    <tr key={repo.id}>
                      <td>
                        <div className="table-primary">{repo.projectName}</div>
                        <div className="table-secondary">
                          <span className="pc-code-tag">{node?.code ?? 'PC'}</span>{' '}
                          <code>{node?.hostname ?? repo.nodeId}</code>
                        </div>
                      </td>
                      <td className="mono-cell">{repo.repoFullName}</td>
                      <td>
                        {isSuperadmin ? (
                          <select
                            className="text-input gh-inline-select mono-input"
                            value={repo.baseBranch}
                            aria-label={`Base branch ${repo.projectName}`}
                            onChange={(e) =>
                              void saveGitHubRepoRule({
                                ...repo,
                                baseBranch: e.target.value,
                              })
                            }
                          >
                            <option value="main">main</option>
                            <option value="staging">staging</option>
                            <option value="develop">develop</option>
                            <option value="feat/task-board-ui">feat/task-board-ui</option>
                          </select>
                        ) : (
                          <span className="mini-tag">
                            <GitBranch size={11} aria-hidden="true" /> {repo.baseBranch}
                          </span>
                        )}
                      </td>
                      <td>
                        {isSuperadmin ? (
                          <select
                            className="text-input gh-inline-select"
                            value={repo.mergeStrategy}
                            aria-label={`Merge method ${repo.projectName}`}
                            onChange={(e) =>
                              void saveGitHubRepoRule({
                                ...repo,
                                mergeStrategy: e.target.value as GitHubMergeStrategy,
                              })
                            }
                          >
                            <option value="squash">Squash</option>
                            <option value="merge">Merge Commit</option>
                            <option value="rebase">Rebase</option>
                          </select>
                        ) : (
                          <code>{repo.mergeStrategy.toUpperCase()}</code>
                        )}
                      </td>
                      <td>
                        {isSuperadmin ? (
                          <label
                            className={`checkbox-chip compact ${repo.requirePrReview ? 'is-checked' : ''}`}
                          >
                            <input
                              type="checkbox"
                              checked={repo.requirePrReview}
                              onChange={(e) =>
                                void saveGitHubRepoRule({
                                  ...repo,
                                  requirePrReview: e.target.checked,
                                })
                              }
                            />
                            <span>{t('gh.requirePr')}</span>
                          </label>
                        ) : (
                          <span className="muted-text">
                            {repo.requirePrReview ? t('gh.requireApprovalRo') : t('gh.directMergeOk')}
                          </span>
                        )}
                      </td>
                      <td>
                        {isSuperadmin ? (
                          <button
                            type="button"
                            className={`btn btn-xs ${repo.enabled ? 'btn-secondary is-live-btn' : 'btn-secondary'}`}
                            onClick={() =>
                              void saveGitHubRepoRule({
                                ...repo,
                                enabled: !repo.enabled,
                              })
                            }
                          >
                            {repo.enabled ? t('gh.activeMerge') : t('common.inactive')}
                          </button>
                        ) : (
                          <span
                            className={`status-badge ${repo.enabled ? 'status-connected' : 'status-disconnected'}`}
                          >
                            {repo.enabled ? t('common.active') : t('common.inactive')}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Quick Open PR Panel */}
        {prFormOpen && canOperate && (
          <section className="panel-card is-featured" aria-label="Buka Pull Request Baru">
            <h2 className="panel-title">
              <GitPullRequest size={16} aria-hidden="true" />
              <span>{t('gh.prFormTitle')}</span>
            </h2>
            <form className="admin-form" onSubmit={handleCreatePr}>
              <div className="gh-pr-form-grid">
                <div className="field">
                  <label htmlFor="pr-repo" className="field-label">
                    {t('gh.prProjectLabel')}
                  </label>
                  <select
                    id="pr-repo"
                    className="text-input"
                    value={prRepoId}
                    onChange={(e) => setPrRepoId(e.target.value)}
                  >
                    {enabledRepos.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.projectName} → base: {r.baseBranch}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="pr-src" className="field-label">
                    {t('gh.prSourceLabel')}
                  </label>
                  <input
                    id="pr-src"
                    className="text-input mono-input"
                    placeholder="feat/github-mcp-ui"
                    value={prSourceBranch}
                    onChange={(e) => setPrSourceBranch(e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="pr-title" className="field-label">
                    {t('gh.prTitleLabel')}
                  </label>
                  <input
                    id="pr-title"
                    className="text-input"
                    placeholder={t('gh.prTitleLabel')}
                    value={prTitle}
                    onChange={(e) => setPrTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="pr-task" className="field-label">
                    {t('gh.prTaskLabel')}
                  </label>
                  <select
                    id="pr-task"
                    className="text-input"
                    value={prTaskCode}
                    onChange={(e) => setPrTaskCode(e.target.value)}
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

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={submittingPr || !prTitle.trim() || !prSourceBranch.trim()}
                >
                  <GitPullRequest size={14} />
                  <span>
                    {submittingPr ? t('common.saving') : t('gh.prSubmit')}
                  </span>
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Tier 2: Pull Requests & Merge Feed */}
        <section className="panel-card" aria-labelledby="gh-prs-heading">
          <div className="cicd-rules-head">
            <div>
              <h2 id="gh-prs-heading" className="panel-title">
                <GitMerge size={16} aria-hidden="true" />
                <span>{t('gh.prQueueTitle', { count: filteredPrs.length })}</span>
              </h2>
            </div>
            <div className="dash-filter-pills">
              {(['all', 'open', 'approved', 'merged'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`filter-pill ${prStatusFilter === st ? 'is-active' : ''}`}
                  onClick={() => setPrStatusFilter(st)}
                >
                  {st === 'all' ? t('common.all') : t(PR_STATUS_KEYS[st])}
                </button>
              ))}
            </div>
          </div>

          <div className="cicd-list">
            {filteredPrs.map((pr) => {
              const canApprove = (isMgr || isQa) && pr.status === 'open';
              const repoRule = githubRepos.find((r) => r.id === pr.repoRuleId);
              const canMerge =
                canOperate &&
                pr.status !== 'merged' &&
                (!repoRule?.requirePrReview || pr.status === 'approved' || isSuperadmin);

              return (
                <article key={pr.id} className="gh-pr-card">
                  <div className="gh-pr-main">
                    <div className="cicd-run-meta-top">
                      <span className="task-code">#{pr.number}</span>
                      <span className="mini-tag">{pr.repoFullName}</span>
                      {pr.linkedTaskCode && (
                        <span className="task-code">{pr.linkedTaskCode}</span>
                      )}
                      <span className={`gh-pr-pill status-${pr.status}`}>
                        {t(PR_STATUS_KEYS[pr.status])}
                      </span>
                      <span className="status-badge status-connected">CI {pr.ciStatus}</span>
                    </div>

                    <h3 className="cicd-run-summary">{pr.title}</h3>

                    <div className="cicd-run-sub">
                      <span className="task-role-chip">
                        <img
                          src={ROLE_LOGO_PATHS[pr.authorRole]}
                          alt=""
                          className="role-logo-xs"
                          aria-hidden="true"
                        />
                        <span>
                          @{pr.authorUsername} ({ROLE_LABELS[pr.authorRole]})
                        </span>
                      </span>
                      <span className="gh-branch-flow">
                        <code>{pr.sourceBranch}</code>
                        <ArrowRight size={12} aria-hidden="true" />
                        <code>{pr.baseBranch}</code>
                      </span>
                      <span>{t('gh.commitsUnit', { count: pr.commitCount })}</span>
                      {pr.reviewerUsername && (
                        <span>Reviewer: @{pr.reviewerUsername}</span>
                      )}
                      {pr.mergeMethod && (
                        <span>{t('gh.mergedVia', { method: pr.mergeMethod.toUpperCase() })}</span>
                      )}
                    </div>
                  </div>

                  <div className="cicd-run-actions">
                    {canApprove && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => void approvePullRequest(pr.id)}
                      >
                        <CheckCircle2 size={14} />
                        <span>{t('gh.approvePr')}</span>
                      </button>
                    )}

                    {pr.status !== 'merged' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={!canMerge}
                        title={
                          !canMerge
                            ? 'Butuh approval Reviewer atau Superadmin sebelum Merge'
                            : MERGE_LABELS[repoRule?.mergeStrategy ?? 'squash']
                        }
                        onClick={() =>
                          void mergePullRequest(pr.id, repoRule?.mergeStrategy)
                        }
                      >
                        <GitMerge size={14} />
                        <span>
                          {MERGE_LABELS[repoRule?.mergeStrategy ?? 'squash']}
                        </span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
