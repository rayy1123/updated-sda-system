/**
 * Created by Rayvanes Arrasyid
 * 28/12/2026 - rayvanesarrasyid@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  GitBranch,
  GitCommitHorizontal,
  Play,
  Rocket,
  RotateCcw,
  Server,
  ShieldCheck,
  Terminal,
  TriangleAlert,
} from 'lucide-react';
import { canAccessTerminal, isManagerRole } from '../../shared/config/constants';
import { useI18n, type TranslationKey } from '../../shared/i18n/languages';
import { useAppStore } from '../../shared/store/useAppStore';
import type {
  PipelineOverallStatus,
  PipelineStageId,
  PipelineStageStatus,
} from '../../shared/types';
import { CreatePipelineModal } from './CreatePipelineModal';

const OVERALL_KEYS: Record<PipelineOverallStatus, TranslationKey> = {
  running: 'stage.running',
  awaiting_approval: 'cicd.overallAwaiting',
  deployed: 'cicd.overallDeployed',
  failed: 'stage.failed',
};

const STAGE_STATUS_KEYS: Record<PipelineStageStatus, TranslationKey> = {
  pending: 'stage.pending',
  running: 'stage.running',
  passed: 'stage.passed',
  failed: 'stage.failed',
  waiting_approval: 'stage.waiting_approval',
};

export function CicdView() {
  const { t } = useI18n();
  const user = useAppStore((s) => s.user);
  const nodes = useAppStore((s) => s.nodes);
  const pipelines = useAppStore((s) => s.pipelines);
  const pipelineConfig = useAppStore((s) => s.pipelineConfig);

  const advancePipelineStage = useAppStore((s) => s.advancePipelineStage);
  const rollbackPipeline = useAppStore((s) => s.rollbackPipeline);
  const updatePipelineConfig = useAppStore((s) => s.updatePipelineConfig);
  const setActiveView = useAppStore((s) => s.setActiveView);

  const [statusFilter, setStatusFilter] = useState<'all' | PipelineOverallStatus>('all');
  const [selectedLogs, setSelectedLogs] = useState<
    Record<string, PipelineStageId>
  >({});
  const [triggerOpen, setTriggerOpen] = useState(false);

  const isMgr = isManagerRole(user?.role);
  const isQa = user?.role === 'qa';
  const canOperate = canAccessTerminal(user?.role);
  const canApproveDeploy =
    !pipelineConfig?.requireQaApprovalForProd || isMgr || isQa;

  const filteredPipelines = useMemo(() => {
    if (statusFilter === 'all') return pipelines;
    return pipelines.filter((p) => p.overallStatus === statusFilter);
  }, [pipelines, statusFilter]);

  function getActiveStageId(pipelineId: string, fallback: PipelineStageId): PipelineStageId {
    return selectedLogs[pipelineId] ?? fallback;
  }

  return (
    <div className="page-scroll">
      <div className="page-container">
        <header className="page-header">
          <div>
            <h1 className="page-title">{t('cicd.title')}</h1>
            <p className="page-subtitle">{t('cicd.subtitle')}</p>
          </div>
          <div className="page-header-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setActiveView('chat')}
            >
              {t('nav.chat')}
            </button>
            {canOperate && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setTriggerOpen(true)}
              >
                <Play size={14} />
                <span>{t('cicd.triggerBtn')}</span>
              </button>
            )}
          </div>
        </header>

        {/* Pipeline Rules & Governance Card */}
        {pipelineConfig && (
          <section className="panel-card cicd-rules-card">
            <div className="cicd-rules-head">
              <div>
                <h2 className="panel-title">
                  <ShieldCheck size={16} aria-hidden="true" />
                  <span>{t('cicd.rulesTitle')}</span>
                </h2>
                <p className="muted-text">{t('cicd.rulesSub')}</p>
              </div>
              <div className="cicd-flow-legend" aria-hidden="true">
                <span className="mini-tag">1. Continuous Integration</span>
                <ArrowRight size={13} />
                <span className="mini-tag">2. Staging Verification</span>
                <ArrowRight size={13} />
                <span className="mini-tag">3. Production Deploy</span>
              </div>
            </div>

            <div className="cicd-rules-grid">
              <label
                className={`checkbox-chip ${pipelineConfig.autoDeployStaging ? 'is-checked' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={pipelineConfig.autoDeployStaging}
                  disabled={!isMgr}
                  onChange={(e) =>
                    void updatePipelineConfig({ autoDeployStaging: e.target.checked })
                  }
                />
                <span>{t('cicd.autoStaging')}</span>
              </label>

              <label
                className={`checkbox-chip ${pipelineConfig.requireQaApprovalForProd ? 'is-checked' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={pipelineConfig.requireQaApprovalForProd}
                  disabled={!isMgr}
                  onChange={(e) =>
                    void updatePipelineConfig({
                      requireQaApprovalForProd: e.target.checked,
                    })
                  }
                />
                <span>{t('cicd.requireQaProd')}</span>
              </label>

              <div className="cicd-cmd-pill">
                <span>Test:</span>
                <code>{pipelineConfig.testCommand}</code>
              </div>

              <div className="cicd-cmd-pill">
                <span>Build:</span>
                <code>{pipelineConfig.buildCommand}</code>
              </div>
            </div>
          </section>
        )}

        {/* Filter Bar */}
        <section className="dash-toolbar" aria-label="Filter pipeline">
          <div className="dash-filter-pills" role="group" aria-label="Filter status pipeline">
            <button
              type="button"
              className={`filter-pill ${statusFilter === 'all' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              {t('common.all')} ({pipelines.length})
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === 'awaiting_approval' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter('awaiting_approval')}
            >
              {t('cicd.awaitingFilter', {
                count: pipelines.filter((p) => p.overallStatus === 'awaiting_approval').length,
              })}
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === 'running' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter('running')}
            >
              {t('cicd.runningFilter', {
                count: pipelines.filter((p) => p.overallStatus === 'running').length,
              })}
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === 'deployed' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter('deployed')}
            >
              {t('cicd.deployedFilter', {
                count: pipelines.filter((p) => p.overallStatus === 'deployed').length,
              })}
            </button>
          </div>
        </section>

        {/* Pipeline List */}
        <div className="cicd-list">
          {filteredPipelines.map((run) => {
            const ciStage = run.stages.find((s) => s.id === 'ci');
            const stgStage = run.stages.find((s) => s.id === 'staging');
            const depStage = run.stages.find((s) => s.id === 'deploy');

            const defaultFocus: PipelineStageId =
              depStage?.status === 'waiting_approval' || depStage?.status === 'passed'
                ? 'deploy'
                : stgStage?.status !== 'pending'
                  ? 'staging'
                  : 'ci';
            const activeStageId = getActiveStageId(run.id, defaultFocus);
            const activeStage =
              run.stages.find((s) => s.id === activeStageId) ?? run.stages[0];

            const canPromoteStaging =
              canOperate &&
              ciStage?.status === 'passed' &&
              (stgStage?.status === 'pending' || stgStage?.status === 'running');
            const canTriggerDeploy =
              canOperate &&
              canApproveDeploy &&
              stgStage?.status === 'passed' &&
              depStage?.status === 'waiting_approval';

            return (
              <article key={run.id} className="panel-card cicd-run-card">
                <div className="cicd-run-header">
                  <div className="cicd-run-title-block">
                    <div className="cicd-run-meta-top">
                      <span className="task-code">{run.code}</span>
                      {run.linkedTaskCode && (
                        <span className="mini-tag">{run.linkedTaskCode}</span>
                      )}
                      <span className={`cicd-overall-pill status-${run.overallStatus}`}>
                        {t(OVERALL_KEYS[run.overallStatus])}
                      </span>
                    </div>
                    <h3 className="cicd-run-summary">{run.summary}</h3>
                    <div className="cicd-run-sub">
                      <span>
                        <GitBranch size={12} aria-hidden="true" /> <code>{run.branch}</code>
                      </span>
                      <span>
                        <GitCommitHorizontal size={12} aria-hidden="true" />{' '}
                        <code>{run.commitHash}</code>
                      </span>
                      <span>
                        {t('cicd.byLabel')}: {run.triggeredByUsername}
                      </span>
                      <span>
                        {t('cicd.targetLabel')}: {run.deployTargetLabel}
                      </span>
                    </div>
                  </div>

                  <div className="cicd-run-actions">
                    {canPromoteStaging && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => void advancePipelineStage(run.id, 'staging')}
                      >
                        <Server size={13} />
                        <span>{t('cicd.deployStagingBtn')}</span>
                      </button>
                    )}

                    {depStage?.status === 'waiting_approval' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={!canTriggerDeploy}
                        onClick={() => void advancePipelineStage(run.id, 'deploy')}
                      >
                        <Rocket size={13} />
                        <span>
                          {canTriggerDeploy ? t('cicd.approveProdBtn') : t('cicd.waitingQaBtn')}
                        </span>
                      </button>
                    )}

                    {run.overallStatus === 'deployed' && (isMgr || isQa) && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => void rollbackPipeline(run.id)}
                      >
                        <RotateCcw size={13} />
                        <span>{t('cicd.rollback')}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* 3-Stage Stepper */}
                <div className="cicd-stepper" role="tablist" aria-label={`Stage ${run.code}`}>
                  {run.stages.map((stage, idx) => {
                    const node = nodes.find((n) => n.id === stage.nodeId);
                    const isSelected = activeStageId === stage.id;
                    return (
                      <div key={stage.id} className="cicd-step-wrap">
                        <button
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          className={`cicd-step-btn stage-${stage.status} ${isSelected ? 'is-selected' : ''}`}
                          onClick={() =>
                            setSelectedLogs((prev) => ({ ...prev, [run.id]: stage.id }))
                          }
                        >
                          <div className="cicd-step-top">
                            <span className="cicd-step-index">0{idx + 1}</span>
                            <span className={`cicd-stage-badge stage-${stage.status}`}>
                              {stage.status === 'passed' && (
                                <CheckCircle2 size={11} aria-hidden="true" />
                              )}
                              {stage.status === 'running' && (
                                <Clock size={11} aria-hidden="true" />
                              )}
                              {stage.status === 'waiting_approval' && (
                                <ShieldCheck size={11} aria-hidden="true" />
                              )}
                              {stage.status === 'failed' && (
                                <TriangleAlert size={11} aria-hidden="true" />
                              )}
                              <span>{t(STAGE_STATUS_KEYS[stage.status])}</span>
                            </span>
                          </div>
                          <strong className="cicd-step-label">{stage.label}</strong>
                          <span className="cicd-step-node">
                            {stage.id === 'deploy'
                              ? run.deployTargetLabel
                              : `${node?.code ?? 'PC'} · ${node?.hostname ?? stage.nodeId}`}
                            {typeof stage.durationSec === 'number'
                              ? ` · ${stage.durationSec}s`
                              : ''}
                          </span>
                        </button>
                        {idx < run.stages.length - 1 && (
                          <ArrowRight className="cicd-step-arrow" size={14} aria-hidden="true" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Stage Console Log Output */}
                {activeStage && (
                  <div className="cicd-log-box">
                    <div className="cicd-log-head">
                      <span>
                        <Terminal size={12} aria-hidden="true" /> Log Output:{' '}
                        <strong>{activeStage.label}</strong>
                      </span>
                      {run.approvedByUsername && activeStage.id === 'deploy' && (
                        <span>Approved by {run.approvedByUsername}</span>
                      )}
                    </div>
                    <div className="cicd-log-lines">
                      {activeStage.logs.map((line, i) => (
                        <div key={`${activeStage.id}-${i}`} className="cicd-log-line">
                          {line}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>

      <CreatePipelineModal open={triggerOpen} onClose={() => setTriggerOpen(false)} />
    </div>
  );
}
