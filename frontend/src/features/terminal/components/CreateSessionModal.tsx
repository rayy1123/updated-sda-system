/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useRef, useState, type MouseEvent, type SyntheticEvent } from 'react';
import {
  Bot,
  Folder,
  Plus,
  Server,
  Sparkles,
  SquareTerminal,
  Terminal,
  X,
} from 'lucide-react';
import { ProjectDirectoryPicker } from '../../../shared/components/ProjectDirectoryPicker';
import { SESSION_NAME_REGEX } from '../../../shared/config/constants';
import { ApiError } from '../../../shared/services/mockApi';
import { useAppStore } from '../../../shared/store/useAppStore';
import type { AiCliId, TerminalMode } from '../../../shared/types';

export function CreateSessionModal() {
  const isOpen = useAppStore((s) => s.createModalOpen);
  const initialNodeId = useAppStore((s) => s.createModalNodeId);
  const nodes = useAppStore((s) => s.nodes);
  const closeCreateModal = useAppStore((s) => s.closeCreateModal);
  const createAndOpenSession = useAppStore((s) => s.createAndOpenSession);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const [nodeId, setNodeId] = useState<string>('');
  const [mode, setMode] = useState<TerminalMode>('tmux');
  const [name, setName] = useState('');
  const [startupCommand, setStartupCommand] = useState('');
  const [selectedCliId, setSelectedCliId] = useState<AiCliId>('shell');
  const [cwd, setCwd] = useState('~/projects/sda-web');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      const targetNode =
        initialNodeId && nodes.some((n) => n.id === initialNodeId)
          ? initialNodeId
          : (nodes.find((n) => n.status === 'online')?.id ?? nodes[0]?.id ?? '');
      setNodeId(targetNode);
      setStartupCommand('');
      setSelectedCliId('shell');
      setError(null);
      if (!dialog.open) {
        dialog.showModal();
      }
      window.requestAnimationFrame(() => nameInputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, initialNodeId, nodes]);

  const selectedNode = nodes.find((n) => n.id === nodeId) ?? null;

  // Reset selected AI chip if the newly selected PC does not have that CLI installed
  useEffect(() => {
    if (!selectedNode) {
      setSelectedCliId('shell');
      return;
    }
    if (
      selectedCliId !== 'shell' &&
      !selectedNode.installedClis.some((cli) => cli.id === selectedCliId)
    ) {
      setSelectedCliId('shell');
      setStartupCommand('');
    }
  }, [selectedNode, selectedCliId]);

  function handleBackdropClick(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current && !submitting) {
      closeCreateModal();
    }
  }

  function handleSelectPreset(cliId: AiCliId, command: string) {
    setSelectedCliId(cliId);
    setStartupCommand(command);
  }

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedNode) {
      setError('Pilih PC target terlebih dahulu.');
      return;
    }
    if (selectedNode.status !== 'online') {
      setError(`PC "${selectedNode.name}" sedang offline.`);
      return;
    }

    const trimmed = name.trim();
    if (!SESSION_NAME_REGEX.test(trimmed)) {
      setError('Nama terminal harus 1–32 karakter: huruf, angka, "-" atau "_".');
      return;
    }

    const cleanedCmd = mode === 'tmux' ? startupCommand.trim() : '';

    setError(null);
    setSubmitting(true);
    try {
      await createAndOpenSession(
        selectedNode.id,
        mode,
        trimmed,
        mode === 'shell' ? 'shell' : selectedCliId,
        cwd,
        cleanedCmd || undefined
      );
      setName('');
      setStartupCommand('');
      setSelectedCliId('shell');
      closeCreateModal();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal membuat sesi baru.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal-dialog modal-dialog-lg"
      aria-labelledby="create-session-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!submitting) closeCreateModal();
      }}
      onClick={handleBackdropClick}
    >
      {isOpen && (
        <div className="modal-card">
          <div className="modal-header">
            <div className="modal-title-wrap">
              <span className="modal-accent-icon" aria-hidden="true">
                <Plus size={18} />
              </span>
              <h2 id="create-session-title" className="modal-title">
                Buat Sesi Terminal / AI Agent Baru
              </h2>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={closeCreateModal}
              disabled={submitting}
              aria-label="Tutup modal"
            >
              <X size={16} />
            </button>
          </div>

          <form className="create-session-form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="modal-node-select" className="field-label">
                <Server size={12} aria-hidden="true" /> PC Target
              </label>
              <select
                id="modal-node-select"
                className="text-input"
                value={nodeId}
                onChange={(e) => setNodeId(e.target.value)}
                disabled={submitting || nodes.length === 0}
              >
                {nodes.length === 0 ? (
                  <option value="">Belum ada PC yang di-assign</option>
                ) : (
                  nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.status === 'online' ? '● ' : '○ '}
                      {n.code} · {n.name} ({n.hostname})
                      {n.status === 'offline' ? ' — Offline' : ''}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="field">
              <span className="field-label">Mode Terminal</span>
              <div className="mode-card-grid" role="radiogroup" aria-label="Mode terminal">
                <button
                  type="button"
                  role="radio"
                  aria-checked={mode === 'tmux'}
                  className={`mode-choice-card ${mode === 'tmux' ? 'is-selected' : ''}`}
                  onClick={() => setMode('tmux')}
                >
                  <div className="mode-choice-head">
                    <Terminal size={15} aria-hidden="true" />
                    <strong>tmux &amp; AI Agents</strong>
                  </div>
                  <span>
                    Persisten di OS (tahan tutup tab &amp; logout). Cocok untuk AI CLI &amp;
                    server dev.
                  </span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={mode === 'shell'}
                  className={`mode-choice-card ${mode === 'shell' ? 'is-selected' : ''}`}
                  onClick={() => setMode('shell')}
                >
                  <div className="mode-choice-head">
                    <SquareTerminal size={15} aria-hidden="true" />
                    <strong>Plain Bash Shell</strong>
                  </div>
                  <span>
                    Bash/Zsh biasa tanpa tmux. Tetap hidup saat refresh/logout hingga Anda ketik{' '}
                    <code>exit</code> atau menutupnya.
                  </span>
                </button>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="modal-session-name" className="field-label">
                  Nama Terminal
                </label>
                <input
                  ref={nameInputRef}
                  id="modal-session-name"
                  className="text-input mono-input"
                  placeholder={mode === 'tmux' ? 'mis. claude-api' : 'mis. quick-check'}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError(null);
                  }}
                  maxLength={32}
                  spellCheck={false}
                  disabled={submitting}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="modal-session-cwd" className="field-label">
                  <Folder size={12} aria-hidden="true" /> Project / Working Directory
                </label>
                <ProjectDirectoryPicker
                  inputId="modal-session-cwd"
                  nodeId={nodeId}
                  value={cwd}
                  onChange={setCwd}
                  allowCreate={true}
                  disabled={submitting}
                />
              </div>
            </div>

            {mode === 'tmux' && selectedNode && (
              <div className="field">
                <label htmlFor="modal-startup-cmd" className="field-label">
                  <Sparkles size={12} aria-hidden="true" /> Perintah Awal / Startup Command
                  (Opsional)
                </label>
                <input
                  id="modal-startup-cmd"
                  className="text-input mono-input"
                  placeholder="Kosongkan untuk shell biasa, atau ketik mis. claude / npm run dev"
                  value={startupCommand}
                  onChange={(e) => {
                    const val = e.target.value;
                    setStartupCommand(val);
                    const head = val.trim().split(/\s+/)[0]?.toLowerCase();
                    const matched = selectedNode.installedClis.find(
                      (c) => c.id === head || c.command.split(/\s+/)[0] === head
                    );
                    setSelectedCliId(matched ? matched.id : 'shell');
                  }}
                  spellCheck={false}
                  disabled={submitting}
                />

                {selectedNode.installedClis.length > 0 ? (
                  <div className="detected-cli-box">
                    <span className="detected-cli-label">
                      Terdeteksi otomatis di <code>{selectedNode.hostname}</code> (klik untuk
                      isi cepat):
                    </span>
                    <div className="cli-chip-list">
                      <button
                        type="button"
                        className={`cli-preset-chip ${startupCommand.trim() === '' ? 'is-selected' : ''}`}
                        onClick={() => handleSelectPreset('shell', '')}
                      >
                        <Terminal size={11} aria-hidden="true" />
                        <span>Shell Kosong</span>
                      </button>
                      {selectedNode.installedClis.map((cli) => (
                        <button
                          key={cli.id}
                          type="button"
                          className={`cli-preset-chip cli-tone-${cli.id} ${selectedCliId === cli.id ? 'is-selected' : ''}`}
                          onClick={() => handleSelectPreset(cli.id, cli.command)}
                          title={`${cli.binaryPath} (${cli.version})`}
                        >
                          <Bot size={11} aria-hidden="true" />
                          <span>{cli.name}</span>
                          <span className="cli-ver">{cli.version}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <span className="muted-text">
                    Belum ada AI CLI terdeteksi di {selectedNode.hostname}. Anda tetap bebas
                    mengetik perintah apa pun di atas atau langsung di dalam terminal.
                  </span>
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
                onClick={closeCreateModal}
                disabled={submitting}
              >
                Batal
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || !selectedNode || selectedNode.status !== 'online'}
              >
                <Plus size={15} />
                <span>{submitting ? 'Membuka...' : 'Buat & Buka Terminal'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </dialog>
  );
}
