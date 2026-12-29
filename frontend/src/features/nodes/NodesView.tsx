/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useState, type SyntheticEvent } from 'react';
import {
  Check,
  Copy,
  KeyRound,
  Plus,
  Power,
  Radar,
  RefreshCw,
  Server,
  Terminal,
  Trash2,
} from 'lucide-react';
import { ProjectDirectoryPicker } from '../../shared/components/ProjectDirectoryPicker';
import { ROLE_LABELS, SESSION_NAME_REGEX } from '../../shared/config/constants';
import { useI18n } from '../../shared/i18n/languages';
import { ApiError } from '../../shared/services/mockApi';
import { useAppStore } from '../../shared/store/useAppStore';
import type { AiCliId, NodeConnectionType } from '../../shared/types';

export function NodesView() {
  const { t } = useI18n();
  const nodes = useAppStore((s) => s.nodes);
  const projects = useAppStore((s) => s.projects);
  const sessions = useAppStore((s) => s.sessions);
  const teamRoster = useAppStore((s) => s.teamRoster);
  const createNode = useAppStore((s) => s.createNode);
  const provisionTmuxSlot = useAppStore((s) => s.provisionTmuxSlot);
  const rescanNodeClis = useAppStore((s) => s.rescanNodeClis);
  const toggleNodeStatus = useAppStore((s) => s.toggleNodeStatus);
  const deleteNode = useAppStore((s) => s.deleteNode);
  const selectSession = useAppStore((s) => s.selectSession);
  const showToast = useAppStore((s) => s.showToast);

  const [name, setName] = useState('');
  const [hostname, setHostname] = useState('');
  const [ipAddress, setIpAddress] = useState('');
  const [os, setOs] = useState('Ubuntu 24.04 LTS');
  const [region, setRegion] = useState('Local LAN');
  const [connectionType, setConnectionType] = useState<NodeConnectionType>('agent');
  const [targetLinuxUser, setTargetLinuxUser] = useState('ubuntu');
  const [sshPassword, setSshPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [scanningId, setScanningId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Superadmin tmux slot provisioning state (PC-1 -> tmux-1, tmux-2, ...)
  const onlineNodes = nodes.filter((n) => n.status === 'online');
  const [tmuxNodeId, setTmuxNodeId] = useState(() => onlineNodes[0]?.id ?? '');
  const [tmuxName, setTmuxName] = useState('tmux-1');
  const [tmuxOwner, setTmuxOwner] = useState('rina_fe');
  const [tmuxLauncher, setTmuxLauncher] = useState<AiCliId>('shell');
  const [tmuxCwd, setTmuxCwd] = useState('~/projects/sda-web');
  const [tmuxSubmitting, setTmuxSubmitting] = useState(false);
  const [tmuxError, setTmuxError] = useState<string | null>(null);

  useEffect(() => {
    if (!tmuxNodeId && onlineNodes[0]?.id) {
      setTmuxNodeId(onlineNodes[0].id);
    }
  }, [tmuxNodeId, onlineNodes]);

  useEffect(() => {
    if (!tmuxNodeId) return;
    const existing = new Set(
      sessions
        .filter((s) => s.nodeId === tmuxNodeId && s.mode === 'tmux')
        .map((s) => s.name)
    );
    let idx = 1;
    while (existing.has(`tmux-${idx}`)) {
      idx += 1;
    }
    setTmuxName(`tmux-${idx}`);
  }, [tmuxNodeId, sessions]);

  async function handleProvisionTmux(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setTmuxError(null);
    const cleanName = tmuxName.trim();
    if (!tmuxNodeId) {
      setTmuxError('Pilih PC yang online terlebih dahulu.');
      return;
    }
    if (!SESSION_NAME_REGEX.test(cleanName)) {
      setTmuxError('Nama slot tmux harus 1–32 karakter (huruf, angka, "-" atau "_").');
      return;
    }
    setTmuxSubmitting(true);
    try {
      await provisionTmuxSlot(tmuxNodeId, cleanName, tmuxLauncher, tmuxCwd, tmuxOwner);
    } catch (err) {
      setTmuxError(err instanceof ApiError ? err.message : 'Gagal menyiapkan slot tmux.');
    } finally {
      setTmuxSubmitting(false);
    }
  }

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await createNode({
        name,
        hostname,
        ipAddress,
        os,
        region,
        connectionType,
        targetLinuxUser,
        sshPassword: connectionType === 'ssh' ? sshPassword : undefined,
      });
      setName('');
      setHostname('');
      setIpAddress('');
      setSshPassword('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal mendaftarkan PC.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRescan(nodeId: string) {
    if (scanningId) return;
    setScanningId(nodeId);
    try {
      await rescanNodeClis(nodeId);
    } finally {
      setScanningId(null);
    }
  }

  function copyJoinCommand(nodeId: string, token: string) {
    const cmd = `sda agent join --hub https://sda.example.com --token ${token}`;
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(cmd).then(() => {
        setCopiedId(nodeId);
        showToast('Perintah enrollment agent disalin');
        window.setTimeout(() => setCopiedId(null), 1800);
      });
    }
  }

  return (
    <div className="page-scroll">
      <div className="page-container">
        <header className="page-header">
          <div>
            <h1 className="page-title">{t('nodes.title')}</h1>
            <p className="page-subtitle">{t('nodes.subtitle')}</p>
          </div>
        </header>

        <section className="panel-card is-featured">
          <h2 className="panel-title">
            <Terminal size={16} aria-hidden="true" />
            <span>{t('nodes.slotTitle')}</span>
          </h2>

          <form className="admin-form" onSubmit={handleProvisionTmux} noValidate>
            <div className="form-grid-4">
              <div className="field">
                <label htmlFor="prov-node" className="field-label">
                  {t('nodes.targetPc')}
                </label>
                <select
                  id="prov-node"
                  className="text-input"
                  value={tmuxNodeId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setTmuxNodeId(nextId);
                    setTmuxLauncher('shell');
                    const firstProj = projects.find((p) => p.nodeId === nextId);
                    if (firstProj) {
                      setTmuxCwd(firstProj.path);
                    }
                  }}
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

              <div className="field">
                <label htmlFor="prov-tmux-name" className="field-label">
                  {t('nodes.slotName')}
                </label>
                <input
                  id="prov-tmux-name"
                  className="text-input mono-input"
                  placeholder="mis. tmux-1"
                  value={tmuxName}
                  onChange={(e) => setTmuxName(e.target.value)}
                  maxLength={32}
                  spellCheck={false}
                />
              </div>

              <div className="field">
                <label htmlFor="prov-owner" className="field-label">
                  {t('nodes.owner')}
                </label>
                <select
                  id="prov-owner"
                  className="text-input"
                  value={tmuxOwner}
                  onChange={(e) => setTmuxOwner(e.target.value)}
                >
                  {teamRoster
                    .filter((u) => u.role !== 'viewer')
                    .map((u) => (
                      <option key={u.id} value={u.username}>
                        {u.username} ({ROLE_LABELS[u.role]})
                      </option>
                    ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="prov-launcher" className="field-label">
                  {t('nodes.cliShell')}
                </label>
                <select
                  id="prov-launcher"
                  className="text-input"
                  value={tmuxLauncher}
                  onChange={(e) => setTmuxLauncher(e.target.value as AiCliId)}
                >
                  <option value="shell">{t('nodes.emptyTmuxOption')}</option>
                  {(nodes.find((n) => n.id === tmuxNodeId)?.installedClis ?? []).map((cli) => (
                    <option key={cli.id} value={cli.id}>
                      {cli.name} ({cli.version})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="prov-cwd" className="field-label">
                  {t('nodes.workDir')}
                </label>
                <ProjectDirectoryPicker
                  inputId="prov-cwd"
                  nodeId={tmuxNodeId}
                  value={tmuxCwd}
                  onChange={setTmuxCwd}
                  allowCreate={true}
                  disabled={onlineNodes.length === 0}
                />
              </div>
              <div className="field" style={{ justifyContent: 'flex-end' }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={tmuxSubmitting || onlineNodes.length === 0}
                >
                  <Terminal size={15} />
                  <span>{tmuxSubmitting ? t('common.saving') : t('nodes.provisionBtn')}</span>
                </button>
              </div>
            </div>

            {tmuxError && (
              <div className="form-error" role="alert">
                {tmuxError}
              </div>
            )}
          </form>
        </section>

        <section className="panel-card">
          <h2 className="panel-title">
            <Plus size={16} aria-hidden="true" />
            <span>{t('nodes.registerTitle')}</span>
          </h2>

          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-3">
              <div className="field">
                <label htmlFor="node-name" className="field-label">
                  {t('nodes.pcName')}
                </label>
                <input
                  id="node-name"
                  className="text-input"
                  placeholder="Server Dev Jakarta"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="node-hostname" className="field-label">
                  {t('nodes.linuxHost')}
                </label>
                <input
                  id="node-hostname"
                  className="text-input"
                  placeholder="dev-jkt-01"
                  value={hostname}
                  onChange={(e) => setHostname(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="node-ip" className="field-label">
                  {t('nodes.ipDomain')}
                </label>
                <input
                  id="node-ip"
                  className="text-input"
                  placeholder="192.168.1.50"
                  value={ipAddress}
                  onChange={(e) => setIpAddress(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="node-os" className="field-label">
                  {t('nodes.osSpec')}
                </label>
                <input
                  id="node-os"
                  className="text-input"
                  value={os}
                  onChange={(e) => setOs(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="node-region" className="field-label">
                  {t('nodes.regionLabel')}
                </label>
                <input
                  id="node-region"
                  className="text-input"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="node-linux-user" className="field-label">
                  {t('nodes.linuxUser')}
                </label>
                <input
                  id="node-linux-user"
                  className="text-input"
                  placeholder="ubuntu"
                  value={targetLinuxUser}
                  onChange={(e) => setTargetLinuxUser(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="node-conn-type" className="field-label">
                  {t('nodes.connMethod')}
                </label>
                <select
                  id="node-conn-type"
                  className="text-input"
                  value={connectionType}
                  onChange={(e) => setConnectionType(e.target.value as NodeConnectionType)}
                >
                  <option value="agent">{t('nodes.connAgent')}</option>
                  <option value="ssh">{t('nodes.connSsh')}</option>
                </select>
              </div>

              {connectionType === 'ssh' ? (
                <div className="field">
                  <label htmlFor="node-ssh-pass" className="field-label">
                    SSH Password
                  </label>
                  <input
                    id="node-ssh-pass"
                    type="password"
                    className="text-input"
                    placeholder="••••••"
                    value={sshPassword}
                    onChange={(e) => setSshPassword(e.target.value)}
                  />
                </div>
              ) : (
                <div className="field">
                  <span className="field-label">{t('nodes.enrollToken')}</span>
                  <div className="info-inline-box">
                    <KeyRound size={14} aria-hidden="true" />
                    <span>{t('nodes.enrollHint')}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="info-inline-box">
              <Radar size={15} aria-hidden="true" />
              <span>{t('nodes.autoDetectNote')}</span>
            </div>

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Server size={15} />
                <span>{submitting ? t('common.saving') : t('nodes.registerBtn')}</span>
              </button>
            </div>
          </form>
        </section>

        <section className="panel-card">
          <h2 className="panel-title">{t('nodes.listTitle', { count: nodes.length })}</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('nodes.colHost')}</th>
                  <th>{t('nodes.colConn')}</th>
                  <th>{t('nodes.colTmux')}</th>
                  <th>{t('nodes.colClis')}</th>
                  <th>{t('audit.colStatus')}</th>
                  <th>{t('audit.colAction')}</th>
                </tr>
              </thead>
              <tbody>
                {nodes.map((node) => {
                  const isScanning = scanningId === node.id;
                  const nodeTmux = sessions.filter(
                    (s) => s.nodeId === node.id && s.mode === 'tmux'
                  );
                  const nodeProjects = projects.filter((p) => p.nodeId === node.id);
                  return (
                    <tr key={node.id}>
                      <td>
                        <div className="table-primary">
                          <span className="pc-code-tag">{node.code}</span> {node.name}
                        </div>
                        <div className="table-secondary">
                          <code>{node.hostname}</code> · {node.ipAddress} · {node.os}
                        </div>
                        <div className="node-projects-summary">
                          <span>{t('nodes.sharedProjects', { count: nodeProjects.length })}</span>
                          {nodeProjects.slice(0, 3).map((p) => (
                            <code key={p.id}>{p.name}</code>
                          ))}
                          {nodeProjects.length > 3 && (
                            <span className="muted-text">+{nodeProjects.length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className="conn-pill">{node.connectionType.toUpperCase()}</span>{' '}
                        <code>{node.targetLinuxUser}</code>
                        {node.enrollmentToken && (
                          <div className="token-row">
                            <button
                              type="button"
                              className="link-btn"
                              onClick={() => copyJoinCommand(node.id, node.enrollmentToken!)}
                            >
                              {copiedId === node.id ? <Check size={12} /> : <Copy size={12} />}
                              <span>{t('nodes.copyJoin')}</span>
                            </button>
                          </div>
                        )}
                      </td>
                      <td>
                        <div className="inline-tag-list">
                          {nodeTmux.length === 0 ? (
                            <span className="muted-text">0/{node.maxTmuxSlots} slot</span>
                          ) : (
                            nodeTmux.map((s) => (
                              <button
                                key={s.name}
                                type="button"
                                className="mini-tag mini-tag-btn"
                                disabled={node.status !== 'online'}
                                onClick={() =>
                                  selectSession({
                                    nodeId: node.id,
                                    mode: 'tmux',
                                    name: s.name,
                                  })
                                }
                                title={`Buka ${s.name} (${s.ownerUsername})`}
                              >
                                {s.name} · {s.ownerUsername}
                              </button>
                            ))
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="inline-tag-list">
                          {node.installedClis.length === 0 ? (
                            <span className="muted-text">tmux + Plain Bash</span>
                          ) : (
                            node.installedClis.map((c) => (
                              <span
                                key={c.id}
                                className="mini-tag"
                                title={`${c.binaryPath} (${c.version})`}
                              >
                                {c.name} {c.version}
                              </span>
                            ))
                          )}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`status-badge ${node.status === 'online' ? 'status-connected' : 'status-disconnected'}`}
                        >
                          {node.status === 'online' ? t('common.online') : t('common.offline')}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={node.status !== 'online' || isScanning}
                            onClick={() => void handleRescan(node.id)}
                            title="Pindai ulang PATH PC ini untuk mendeteksi AI CLI terpasang"
                          >
                            <RefreshCw size={13} className={isScanning ? 'spin' : ''} />
                            <span>{isScanning ? '...' : t('nodes.scanCli')}</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => void toggleNodeStatus(node.id)}
                            title="Simulasikan PC Online / Offline"
                          >
                            <Power size={13} />
                            <span>
                              {node.status === 'online' ? t('common.offline') : t('common.online')}
                            </span>
                          </button>
                          <button
                            type="button"
                            className="icon-btn danger-hover"
                            onClick={() => void deleteNode(node.id)}
                            title={`Hapus PC ${node.name}`}
                            aria-label={`Hapus PC ${node.name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
