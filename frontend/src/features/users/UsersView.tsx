/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useState, type SyntheticEvent } from 'react';
import { Shield, UserPlus, Users } from 'lucide-react';
import { ROLE_LABELS } from '../../shared/config/constants';
import { ApiError } from '../../shared/services/mockApi';
import { useAppStore } from '../../shared/store/useAppStore';
import type { UserRole } from '../../shared/types';

export function UsersView() {
  const currentUser = useAppStore((s) => s.user);
  const users = useAppStore((s) => s.users);
  const nodes = useAppStore((s) => s.nodes);
  const createUser = useAppStore((s) => s.createUser);
  const updateUserAssignment = useAppStore((s) => s.updateUserAssignment);

  const isSuperadmin = currentUser?.role === 'superadmin';
  const availableRoles: UserRole[] = isSuperadmin
    ? ['developer', 'admin', 'viewer', 'superadmin']
    : ['developer', 'viewer'];

  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('developer');
  const [assignedNodeIds, setAssignedNodeIds] = useState<string[]>(() =>
    nodes.slice(0, 1).map((n) => n.id)
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleNewUserNode(nodeId: string) {
    setAssignedNodeIds((prev) =>
      prev.includes(nodeId) ? prev.filter((id) => id !== nodeId) : [...prev, nodeId]
    );
  }

  async function handleCreateUser(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await createUser({
        username,
        displayName,
        password,
        role,
        assignedNodeIds,
      });
      setUsername('');
      setDisplayName('');
      setPassword('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal membuat user.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleToggleAssignedNode(userId: string, currentIds: string[], nodeId: string) {
    const next = currentIds.includes(nodeId)
      ? currentIds.filter((id) => id !== nodeId)
      : [...currentIds, nodeId];
    void updateUserAssignment(userId, { assignedNodeIds: next });
  }

  return (
    <div className="page-scroll">
      <div className="page-container">
        <header className="page-header">
          <div>
            <h1 className="page-title">Users &amp; Assignment Akses PC</h1>
            <p className="page-subtitle">
              Buat akun SDA (username &amp; password), atur role, dan tentukan PC mana saja yang
              boleh dipakai oleh user tersebut. User baru bisa langsung dicoba login di mode dummy.
            </p>
          </div>
        </header>

        <section className="panel-card">
          <h2 className="panel-title">
            <UserPlus size={16} aria-hidden="true" />
            <span>Tambah User Baru</span>
          </h2>

          <form className="admin-form" onSubmit={handleCreateUser} noValidate>
            <div className="form-grid-4">
              <div className="field">
                <label htmlFor="new-user-username" className="field-label">
                  Username
                </label>
                <input
                  id="new-user-username"
                  className="text-input"
                  placeholder="mis. andi_dev"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="new-user-display" className="field-label">
                  Nama Tampilan
                </label>
                <input
                  id="new-user-display"
                  className="text-input"
                  placeholder="mis. Andi Wijaya"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="new-user-pass" className="field-label">
                  Password SDA
                </label>
                <input
                  id="new-user-pass"
                  type="password"
                  className="text-input"
                  placeholder="Minimal 4 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="new-user-role" className="field-label">
                  Role
                </label>
                <select
                  id="new-user-role"
                  className="text-input"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                >
                  {availableRoles.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {role !== 'superadmin' && (
              <div className="field">
                <span className="field-label">Assign PC yang Diizinkan</span>
                <div className="checkbox-chip-grid">
                  {nodes.map((node) => {
                    const checked = assignedNodeIds.includes(node.id);
                    return (
                      <label
                        key={node.id}
                        className={`checkbox-chip ${checked ? 'is-checked' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleNewUserNode(node.id)}
                        />
                        <span>{node.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Users size={15} />
                <span>{submitting ? 'Membuat User...' : 'Buat Akun User'}</span>
              </button>
            </div>
          </form>
        </section>

        <section className="panel-card">
          <h2 className="panel-title">
            <Shield size={16} aria-hidden="true" />
            <span>Daftar User &amp; Matriks PC ({users.length})</span>
          </h2>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>PC yang Di-assign</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  const canEditRole = isSuperadmin && !isSelf;

                  return (
                    <tr key={u.id}>
                      <td>
                        <div className="table-primary">
                          {u.displayName} {isSelf && <span className="mini-tag">Anda</span>}
                        </div>
                        <div className="table-secondary">
                          <code>{u.username}</code>
                        </div>
                      </td>
                      <td>
                        {canEditRole ? (
                          <select
                            className="compact-select"
                            value={u.role}
                            onChange={(e) =>
                              void updateUserAssignment(u.id, {
                                role: e.target.value as UserRole,
                              })
                            }
                            aria-label={`Ubah role untuk ${u.username}`}
                          >
                            {availableRoles.map((r) => (
                              <option key={r} value={r}>
                                {ROLE_LABELS[r]}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className={`role-badge role-${u.role}`}>
                            {ROLE_LABELS[u.role]}
                          </span>
                        )}
                      </td>
                      <td>
                        {u.role === 'superadmin' ? (
                          <span className="muted-text">Semua PC (Akses Global)</span>
                        ) : (
                          <div className="checkbox-chip-grid compact">
                            {nodes.map((node) => {
                              const assigned = u.assignedNodeIds.includes(node.id);
                              return (
                                <label
                                  key={node.id}
                                  className={`checkbox-chip compact ${assigned ? 'is-checked' : ''}`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={assigned}
                                    onChange={() =>
                                      handleToggleAssignedNode(
                                        u.id,
                                        u.assignedNodeIds,
                                        node.id
                                      )
                                    }
                                  />
                                  <span>{node.hostname}</span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-sm ${u.active ? 'btn-secondary' : 'btn-danger'}`}
                          disabled={isSelf}
                          onClick={() =>
                            void updateUserAssignment(u.id, { active: !u.active })
                          }
                        >
                          {u.active ? 'Aktif' : 'Nonaktif'}
                        </button>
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

