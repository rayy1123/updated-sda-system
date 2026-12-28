/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useState, type SyntheticEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, Shield, Terminal, User } from 'lucide-react';
import { ApiError } from '../../shared/services/mockApi';
import { useAppStore } from '../../shared/store/useAppStore';

const QUICK_DEMO_ACCOUNTS = [
  { username: 'superadmin', password: 'superadmin', label: 'Superadmin', desc: 'Semua PC + Kelola PC & User' },
  { username: 'admin', password: 'admin', label: 'Admin', desc: '3 PC + Kelola Dev & Audit' },
  { username: 'budi', password: 'budi', label: 'Developer', desc: '2 PC Assigned + AI Agents' },
  { username: 'viewer', password: 'viewer', label: 'Viewer', desc: 'Dashboard Read-Only' },
] as const;

export function LoginPage() {
  const login = useAppStore((s) => s.login);
  const navigate = useAppStore((s) => s.navigate);

  const [username, setUsername] = useState('superadmin');
  const [password, setPassword] = useState('superadmin');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function doLogin(userVal: string, passVal: string) {
    setError(null);
    setSubmitting(true);
    try {
      await login(userVal, passVal);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Terjadi kesalahan saat memverifikasi akun.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    void doLogin(username, password);
  }

  return (
    <main className="login-page">
      <section className="login-card login-card-wide" aria-labelledby="login-title">
        <div className="login-top-nav">
          <button
            type="button"
            className="link-btn"
            onClick={() => navigate('landing')}
          >
            <ArrowLeft size={14} />
            <span>Kembali ke Landing Page</span>
          </button>
        </div>

        <header className="login-header">
          <div className="brand-mark" aria-hidden="true">
            <Terminal size={24} />
          </div>
          <div>
            <div className="login-title-row">
              <h1 id="login-title" className="login-title">
                Portal SDA
              </h1>
              <span className="pill-badge">Dummy Mode</span>
            </div>
            <p className="login-subtitle">
              Software Development AI · Masuk untuk mengakses portal multi-PC
            </p>
          </div>
        </header>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="sda-username" className="field-label">
              Username SDA
            </label>
            <div className="input-wrap">
              <User size={16} className="input-icon" aria-hidden="true" />
              <input
                id="sda-username"
                name="username"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                required
                placeholder="contoh: superadmin / admin / budi"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={submitting}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="sda-password" className="field-label">
              Password
            </label>
            <div className="input-wrap">
              <Lock size={16} className="input-icon" aria-hidden="true" />
              <input
                id="sda-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
              />
              <button
                type="button"
                className="input-trailing-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Memverifikasi akses...' : 'Masuk ke Portal SDA'}
          </button>
        </form>

        <div className="quick-login-section">
          <div className="quick-login-heading">
            <Shield size={13} aria-hidden="true" />
            <span>Quick Demo Login (Uji Hak Akses RBAC)</span>
          </div>
          <div className="quick-login-grid">
            {QUICK_DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.username}
                type="button"
                className="quick-login-btn"
                disabled={submitting}
                onClick={() => {
                  setUsername(acc.username);
                  setPassword(acc.password);
                  void doLogin(acc.username, acc.password);
                }}
              >
                <span className="quick-login-role">{acc.label}</span>
                <span className="quick-login-desc">{acc.desc}</span>
              </button>
            ))}
          </div>
        </div>

        <footer className="login-hint">
          Role di bawah <strong>Superadmin</strong> tinggal login dan memakai PC yang di-assign
          atasannya (mode <code>tmux</code> + <code>Plain Bash</code> + AI CLI) tanpa tahu password
          SSH/Ubuntu PC target. Masukkan password <code>wrong</code> untuk uji rate-limit.
        </footer>
      </section>
    </main>
  );
}

