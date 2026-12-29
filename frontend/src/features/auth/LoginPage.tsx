/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useMemo, useState, type SyntheticEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  Moon,
  Server,
  Shield,
  Sun,
  Terminal,
  User,
} from 'lucide-react';
import { ROLE_LOGO_PATHS, TERMINAL_THEMES } from '../../shared/config/constants';
import { LanguageSwitcher } from '../../shared/components/LanguageSwitcher';
import { useI18n } from '../../shared/i18n/languages';
import { ApiError } from '../../shared/services/mockApi';
import { useAppStore } from '../../shared/store/useAppStore';
import type { UserRole } from '../../shared/types';

interface DemoAccount {
  username: string;
  password: string;
  role: UserRole;
  badge: string;
  label: string;
  desc: string;
  pcs: string;
  tmux: string;
  clearancePct: number;
  highlights: string[];
}

const QUICK_DEMO_ACCOUNTS: readonly DemoAccount[] = [
  {
    username: 'superadmin',
    password: 'superadmin',
    role: 'superadmin',
    badge: 'SA',
    label: 'Superadmin',
    desc: 'Setup PC-1..4, tmux-1..N & Tim',
    pcs: 'PC-1 · PC-2 · PC-3 · PC-4',
    tmux: 'tmux-1 / tmux-2 (Full Access)',
    clearancePct: 100,
    highlights: [
      'Daftarkan PC & provision slot tmux-1..N',
      'Buat akun tim & atur matriks akses PC',
      'Kontrol CI/CD, Company Chat & Audit Log',
    ],
  },
  {
    username: 'sari_pm',
    password: 'sari',
    role: 'project_manager',
    badge: 'PM',
    label: 'Project Manager',
    desc: 'Buat Task & Alokasi Server PC',
    pcs: 'PC-1 · PC-2 · PC-3',
    tmux: 'Alokasi Slot Tim',
    clearancePct: 82,
    highlights: [
      'Buat & assign task ke FE / BE / QA',
      'Pilih server PC tersedia dari Server Pool',
      'Approve Production Deploy & buat grup chat',
    ],
  },
  {
    username: 'rina_fe',
    password: 'rina',
    role: 'frontend',
    badge: 'FE',
    label: 'Frontend',
    desc: 'Task UI @ PC-1 · tmux-1',
    pcs: 'PC-1 · PC-3',
    tmux: 'PC-1:tmux-1 (Claude Code)',
    clearancePct: 58,
    highlights: [
      'Buka task SDA-101 langsung ke PC-1:tmux-1',
      'Jalankan AI CLI & Plain Bash tanpa password SSH',
      'Kirim task ke QA & update di Company Chat',
    ],
  },
  {
    username: 'budi',
    password: 'budi',
    role: 'backend',
    badge: 'BE',
    label: 'Backend',
    desc: 'Task API @ PC-2 · tmux-1',
    pcs: 'PC-2 · PC-3',
    tmux: 'PC-2:tmux-1 (OpenCode)',
    clearancePct: 58,
    highlights: [
      'Kerjakan task API SDA-102 di Workstation GPU',
      'Trigger CI/CD build & staging check',
      'Kill hanya sesi terminal milik sendiri',
    ],
  },
  {
    username: 'dani_qa',
    password: 'dani',
    role: 'qa',
    badge: 'QA',
    label: 'QA Engineer',
    desc: 'Review & Verifikasi @ PC-3',
    pcs: 'PC-1 · PC-2 · PC-3',
    tmux: 'PC-3:tmux-qa-1 (Gemini CLI)',
    clearancePct: 70,
    highlights: [
      'Verifikasi task In Review di Staging PC-3',
      'Tulis catatan QA & approve task ke Done',
      'Berikan QA Sign-off untuk Production Deploy',
    ],
  },
  {
    username: 'viewer',
    password: 'viewer',
    role: 'viewer',
    badge: 'VW',
    label: 'Viewer',
    desc: 'Monitor Dashboard Read-Only',
    pcs: 'PC-1 · PC-2 · PC-3',
    tmux: 'Read-Only (Tanpa Terminal)',
    clearancePct: 24,
    highlights: [
      'Pantau kesehatan CPU/RAM/Disk fleet PC',
      'Lihat status Task Board, CI/CD & Company Chat',
      'Akses terminal & mutasi diblokir aman',
    ],
  },
];

function getTickColor(index: number, total: number, activeCount: number): string | undefined {
  if (index >= activeCount) return undefined;
  const ratio = index / (total - 1);
  if (ratio < 0.28) return '#e55c5c';
  if (ratio < 0.58) return '#e5a44c';
  return '#34c77b';
}

export function LoginPage() {
  const login = useAppStore((s) => s.login);
  const { t } = useI18n();
  const navigate = useAppStore((s) => s.navigate);
  const themeId = useAppStore((s) => s.themeId);
  const setTheme = useAppStore((s) => s.setTheme);

  const [username, setUsername] = useState('superadmin');
  const [password, setPassword] = useState('superadmin');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUser, setPreviewUser] = useState('superadmin');

  const isLightMode = TERMINAL_THEMES[themeId].uiMode === 'light';

  const activePreview = useMemo(
    () =>
      QUICK_DEMO_ACCOUNTS.find(
        (acc) => acc.username === previewUser || acc.username === username.trim().toLowerCase()
      ) ?? QUICK_DEMO_ACCOUNTS[0],
    [previewUser, username]
  );

  const tickTotal = 32;
  const activeTicks = Math.round((activePreview.clearancePct / 100) * tickTotal);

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

  function handleSelectPreview(acc: DemoAccount) {
    setPreviewUser(acc.username);
    setUsername(acc.username);
    setPassword(acc.password);
    setError(null);
  }

  return (
    <main className="login-page">
      <div className="login-studio-shell">
        {/* Left Interactive Nixtio Workspace Preview */}
        <aside
          className="nx-tall-card login-preview-pane"
          aria-label="Preview interaktif role SDA"
        >
          <div className="nx-tall-top">
            <div className="login-preview-pills" role="tablist" aria-label="Pilih role preview">
              {QUICK_DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.username}
                  type="button"
                  role="tab"
                  aria-selected={activePreview.username === acc.username}
                  className={`login-role-pill ${activePreview.username === acc.username ? 'is-active' : ''}`}
                  onClick={() => handleSelectPreview(acc)}
                >
                  <img
                    src={ROLE_LOGO_PATHS[acc.role]}
                    alt=""
                    className="role-logo-xs"
                    aria-hidden="true"
                  />
                  <span>{acc.badge}</span>
                </button>
              ))}
            </div>
            <span className={`role-badge role-${activePreview.role}`}>
              {activePreview.label}
            </span>
          </div>

          <div className="login-preview-identity">
            <img
              src={ROLE_LOGO_PATHS[activePreview.role]}
              alt={`Logo ${activePreview.label}`}
              className="role-logo-lg"
            />
            <div>
              <h2 className="nx-team-title">{activePreview.label} Workspace</h2>
              <p className="nx-team-sub">
                Akun: <code>{activePreview.username}</code> · {activePreview.desc}
              </p>
            </div>
          </div>

          <div className="nx-glass-folder">
            <div className="nx-glass-metrics">
              <div className="nx-glass-row">
                <span>
                  <Server size={13} aria-hidden="true" /> PC Server Pool
                </span>
                <strong>{activePreview.pcs}</strong>
              </div>
              <div className="nx-glass-row">
                <span>
                  <Terminal size={13} aria-hidden="true" /> Sesi tmux
                </span>
                <strong>{activePreview.tmux}</strong>
              </div>
            </div>
          </div>

          <div className="nx-checklist">
            {activePreview.highlights.map((item) => (
              <div key={item} className="nx-check-row">
                <span className="nx-check-left">
                  <span>{item}</span>
                </span>
                <span className="nx-check-box is-done">
                  <Check size={11} />
                </span>
              </div>
            ))}
          </div>

          <div className="login-clearance-block">
            <div className="nx-perf-foot" style={{ marginBottom: 6 }}>
              <span>RBAC Clearance Level</span>
              <strong>{activePreview.clearancePct}%</strong>
            </div>
            <div className="nx-tick-meter" style={{ gridTemplateColumns: 'repeat(32, 1fr)' }}>
              {Array.from({ length: tickTotal }).map((_, idx) => {
                const bg = getTickColor(idx, tickTotal, activeTicks);
                return (
                  <span
                    key={idx}
                    className={`nx-tick ${bg ? '' : 'is-inactive'}`}
                    style={bg ? { backgroundColor: bg } : undefined}
                  />
                );
              })}
            </div>
          </div>

          <button
            type="button"
            className="nx-folder-front"
            disabled={submitting}
            onClick={() => void doLogin(activePreview.username, activePreview.password)}
          >
            <div>
              <strong>{t('login.quickDemoPrefix')} {activePreview.label}</strong>
              <div>
                <span>1-Klik Demo · {activePreview.username}</span>
              </div>
            </div>
            <ArrowRight size={18} />
          </button>
        </aside>

        {/* Right Sign-In Form */}
        <section className="login-card login-form-pane" aria-labelledby="login-title">
          <div className="login-top-nav login-top-bar">
            <button
              type="button"
              className="link-btn"
              onClick={() => navigate('landing')}
            >
              <ArrowLeft size={14} />
              <span>{t('login.backLanding')}</span>
            </button>

            <div className="login-top-controls">
              <LanguageSwitcher align="right" />
              <button
                type="button"
                className="icon-btn"
                onClick={() => setTheme(isLightMode ? 'github-dark' : 'github-light')}
                title={isLightMode ? 'Ganti ke Dark Mode' : 'Ganti ke Light Mode'}
                aria-label={isLightMode ? 'Ganti ke Dark Mode' : 'Ganti ke Light Mode'}
              >
                {isLightMode ? <Moon size={16} /> : <Sun size={16} />}
              </button>
            </div>
          </div>

          <header className="login-header">
            <img
              src="/sda-brand-logo.jpg"
              alt="Logo SDA"
              className="brand-logo-img"
            />
            <div>
              <div className="login-title-row">
                <h1 id="login-title" className="login-title">
                  {t('login.title')}
                </h1>
                <span className="pill-badge">Dummy Mode</span>
              </div>
              <p className="login-subtitle">
                {t('login.subtitle')}
              </p>
            </div>
          </header>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="sda-username" className="field-label">
                {t('login.usernameLabel')}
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
                  placeholder="contoh: superadmin / sari_pm / rina_fe / dani_qa"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setPreviewUser(e.target.value.trim().toLowerCase());
                  }}
                  disabled={submitting}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="sda-password" className="field-label">
                {t('login.passwordLabel')}
              </label>
              <div className="input-wrap">
                <Lock size={16} className="input-icon" aria-hidden="true" />
                <input
                  id="sda-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="Masukkan password (atau ketik 'wrong' untuk uji 429)"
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
              <span>{submitting ? t('common.saving') : t('login.submitBtn')}</span>
              <ArrowRight size={15} />
            </button>
          </form>

          <div className="quick-login-section">
            <div className="quick-login-heading">
              <Shield size={13} aria-hidden="true" />
              <span>Quick Demo Login (Hover untuk Preview, Klik untuk Masuk)</span>
            </div>
            <div className="quick-login-grid quick-login-grid-3">
              {QUICK_DEMO_ACCOUNTS.map((acc) => {
                const isSelected = activePreview.username === acc.username;
                return (
                  <button
                    key={acc.username}
                    type="button"
                    className={`quick-login-btn ${isSelected ? 'is-selected' : ''}`}
                    disabled={submitting}
                    onMouseEnter={() => setPreviewUser(acc.username)}
                    onFocus={() => setPreviewUser(acc.username)}
                    onClick={() => {
                      handleSelectPreview(acc);
                      void doLogin(acc.username, acc.password);
                    }}
                  >
                    <div className="quick-login-top">
                      <span className="quick-login-brand">
                        <img
                          src={ROLE_LOGO_PATHS[acc.role]}
                          alt=""
                          className="role-logo-sm"
                          aria-hidden="true"
                        />
                        <span className="quick-login-role">{acc.label}</span>
                      </span>
                      <span className="task-code">{acc.badge}</span>
                    </div>
                    <span className="quick-login-desc">{acc.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <footer className="login-hint">
            Masukkan password <code>wrong</code> 5× untuk menguji simulasi rate-limit{' '}
            <code>429</code>. Semua perubahan di Portal (PC, tmux, Task, CI/CD, Chat) tersimpan
            di sesi browser.
          </footer>
        </section>
      </div>
    </main>
  );
}
