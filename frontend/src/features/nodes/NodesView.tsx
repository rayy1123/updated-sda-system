/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useState, type SyntheticEvent } from 'react';
import {
  Check,
  Copy,
  KeyRound,
  Plus,
  Power,
  Radar,
  RefreshCw,
  Server,
  Trash2,
} from 'lucide-react';
import { ApiError } from '../../shared/services/mockApi';
import { useAppStore } from '../../shared/store/useAppStore';
import type { NodeConnectionType } from '../../shared/types';

export function NodesView() {
  const nodes = useAppStore((s) => s.nodes);
  const createNode = useAppStore((s) => s.createNode);
  const rescanNodeClis = useAppStore((s) => s.rescanNodeClis);
  const toggleNodeStatus = useAppStore((s) => s.toggleNodeStatus);
  const deleteNode = useAppStore((s) => s.deleteNode);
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
            <h1 className="page-title">Manajemen PC / Nodes (Superadmin)</h1>
            <p className="page-subtitle">
              Tambahkan PC target beserta kredensial OS / agent token. Daftar AI CLI dipindai
              otomatis dari <code>PATH</code> masing-masing PC saat terhubung.
            </p>
          </div>
        </header>

        <section className="panel-card">
          <h2 className="panel-title">
            <Plus size={16} aria-hidden="true" />
            <span>Daftarkan PC Baru</span>
          </h2>

          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-3">
              <div className="field">
                <label htmlFor="node-name" className="field-label">
                  Nama PC
                </label>
                <input
                  id="node-name"
                  className="text-input"
                  placeholder="mis. Server Dev Jakarta"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="node-hostname" className="field-label">
                  Hostname Linux
                </label>
                <input
                  id="node-hostname"
                  className="text-input"
                  placeholder="mis. dev-jkt-01"
                  value={hostname}
                  onChange={(e) => setHostname(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="node-ip" className="field-label">
                  IP Address / Domain
                </label>
                <input
                  id="node-ip"
                  className="text-input"
                  placeholder="mis. 192.168.1.50"
                  value={ipAddress}
                  onChange={(e) => setIpAddress(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="node-os" className="field-label">
                  OS / Spesifikasi Singkat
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
                  Lokasi / Label Jaringan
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
                  Target Linux User (Non-Root)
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
                  Metode Koneksi PC
                </label>
                <select
                  id="node-conn-type"
                  className="text-input"
                  value={connectionType}
                  onChange={(e) => setConnectionType(e.target.value as NodeConnectionType)}
                >
                  <option value="agent">
                    SDA Agent Daemon (Outbound TLS + Token — Direkomendasikan)
                  </option>
                  <option value="ssh">
                    SSH Target (Username + Password Linux Terenkripsi)
                  </option>
                </select>
              </div>

              {connectionType === 'ssh' ? (
                <div className="field">
                  <label htmlFor="node-ssh-pass" className="field-label">
                    Password SSH / Linux User (Terenkripsi di Backend)
                  </label>
                  <input
                    id="node-ssh-pass"
                    type="password"
                    className="text-input"
                    placeholder="Password tidak pernah ditampilkan lagi ke UI"
                    value={sshPassword}
                    onChange={(e) => setSshPassword(e.target.value)}
                  />
                </div>
              ) : (
                <div className="field">
                  <span className="field-label">Enrollment Token</span>
                  <div className="info-inline-box">
                    <KeyRound size={14} aria-hidden="true" />
                    <span>
                      Token pendaftaran sekali pakai akan otomatis dibuat setelah disimpan.
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="info-inline-box">
              <Radar size={15} aria-hidden="true" />
              <span>
                <strong>Auto-Detect AI CLI:</strong> Saat PC terhubung, agent otomatis memindai{' '}
                <code>PATH</code> untuk mendeteksi binary seperti <code>claude</code>,{' '}
                <code>gemini</code>, <code>codex</code>, <code>opencode</code>, <code>aider</code>,
                dan <code>ollama</code> tanpa perlu dipilih manual.
              </span>
            </div>

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Server size={15} />
                <span>{submitting ? 'Mendaftarkan & Memindai...' : 'Daftarkan PC'}</span>
              </button>
            </div>
          </form>
        </section>

        <section className="panel-card">
          <h2 className="panel-title">Daftar PC Terdaftar ({nodes.length})</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>PC &amp; Host</th>
                  <th>Koneksi &amp; OS User</th>
                  <th>AI CLI Terdeteksi (Auto-Scan)</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {nodes.map((node) => {
                  const isScanning = scanningId === node.id;
                  return (
                    <tr key={node.id}>
                      <td>
                        <div className="table-primary">{node.name}</div>
                        <div className="table-secondary">
                          <code>{node.hostname}</code> · {node.ipAddress} · {node.os}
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
                              <span>Salin perintah join agent</span>
                            </button>
                          </div>
                        )}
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
                          {node.status === 'online' ? 'Online' : 'Offline'}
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
                            <span>{isScanning ? 'Scanning...' : 'Scan CLI'}</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => void toggleNodeStatus(node.id)}
                            title="Simulasikan PC Online / Offline"
                          >
                            <Power size={13} />
                            <span>{node.status === 'online' ? 'Offline' : 'Online'}</span>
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
