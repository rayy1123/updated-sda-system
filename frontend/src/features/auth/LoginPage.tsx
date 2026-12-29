/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect, useMemo, useState, type SyntheticEvent } from 'react';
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
import { useI18n, type TranslationKey } from '../../shared/i18n/languages';
import { ApiError } from '../../shared/services/mockApi';
import { useAppStore } from '../../shared/store/useAppStore';
import type { UserRole } from '../../shared/types';

interface DemoAccount {
  username: string;
  password: string;
  role: UserRole;
  badge: string;
  descKey: TranslationKey;
  pcs: string;
  tmux: string;
  clearancePct: number;
  highlightKeys: readonly TranslationKey[];
}

const QUICK_DEMO_ACCOUNTS: readonly DemoAccount[] = [
  {
    username: 'superadmin',
    password: 'superadmin',
    role: 'superadmin',
    badge: 'SA',
    descKey: 'login.desc.superadmin',
    pcs: 'PC-1 · PC-2 · PC-3 · PC-4',
    tmux: 'tmux-1 / tmux-2 (Full)',
    clearancePct: 100,
    highlightKeys: ['lp.rbac.saP1', 'lp.rbac.saP2', 'lp.rbac.saP3'],
  },
  {
    username: 'sari_pm',
    password: 'sari',
    role: 'project_manager',
    badge: 'PM',
    descKey: 'login.desc.project_manager',
    pcs: 'PC-1 · PC-2 · PC-3',
    tmux: 'Team Slot Allocation',
    clearancePct: 82,
    highlightKeys: ['lp.rbac.pmP1', 'lp.rbac.pmP2', 'lp.rbac.pmP3'],
  },
  {
    username: 'rina_fe',
    password: 'rina',
    role: 'frontend',
    badge: 'FE',
    descKey: 'login.desc.frontend',
    pcs: 'PC-1 · PC-3',
    tmux: 'PC-1:tmux-1 (Claude Code)',
    clearancePct: 58,
    highlightKeys: ['lp.rbac.engP1', 'lp.rbac.engP2', 'lp.rbac.engP3'],
  },
  {
    username: 'budi',
    password: 'budi',
    role: 'backend',
    badge: 'BE',
    descKey: 'login.desc.backend',
    pcs: 'PC-2 · PC-3',
    tmux: 'PC-2:tmux-1 (OpenCode)',
    clearancePct: 58,
    highlightKeys: ['lp.rbac.engP1', 'lp.rbac.engP2', 'lp.rbac.engP3'],
  },
  {
    username: 'dani_qa',
    password: 'dani',
    role: 'qa',
    badge: 'QA',
    descKey: 'login.desc.qa',
    pcs: 'PC-1 · PC-2 · PC-3',
    tmux: 'PC-3:tmux-qa-1 (Gemini CLI)',
    clearancePct: 70,
    highlightKeys: ['lp.rbac.qaP1', 'lp.rbac.qaP2', 'lp.rbac.qaP3'],
  },
  {
    username: 'viewer',
    password: 'viewer',
    role: 'viewer',
    badge: 'VW',
    descKey: 'login.desc.viewer',
    pcs: 'PC-1 · PC-2 · PC-3',
    tmux: 'Read-Only',
    clearancePct: 24,
    highlightKeys: ['view.dashboard', 'nav.taskBoard', 'nav.chat'],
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
  const { t, tRole } = useI18n();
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

  useEffect(() => {
    try {
      const prefillRole = sessionStorage.getItem('sda.prefillRole');
      if (prefillRole) {
        sessionStorage.removeItem('sda.prefillRole');
        const matched = QUICK_DEMO_ACCOUNTS.find((a) => a.role === prefillRole);
        if (matched) {
          setPreviewUser(matched.username);
          setUsername(matched.username);
          setPassword(matched.password);
        }
      }
    } catch {
      // Ignore storage error
    }
  }, []);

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
              {tRole(activePreview.role)}
            </span>
          </div>

          <div className="login-preview-identity">
            <img
              src={ROLE_LOGO_PATHS[activePreview.role]}
              alt={`Logo ${tRole(activePreview.role)}`}
              className="role-logo-lg"
            />
            <div>
              <h2 className="nx-team-title">{tRole(activePreview.role)}</h2>
              <p className="nx-team-sub">
                {t('login.accountLabel')} <code>{activePreview.username}</code> ·{' '}
                {t(activePreview.descKey)}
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
            {activePreview.highlightKeys.map((key) => (
              <div key={key} className="nx-check-row">
                <span className="nx-check-left">
                  <span>{t(key)}</span>
                </span>
                <span className="nx-check-box is-done">
                  <Check size={11} />
                </span>
              </div>
            ))}
          </div>

          <div className="login-clearance-block">
            <div className="nx-perf-foot" style={{ marginBottom: 6 }}>
              <span>{t('login.clearanceLabel')}</span>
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
              <strong>{t('login.quickDemoPrefix')} {tRole(activePreview.role)}</strong>
              <div>
                <span>@{activePreview.username}</span>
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
                title={isLightMode ? t('lp.toggleDark') : t('lp.toggleLight')}
                aria-label={isLightMode ? t('lp.toggleDark') : t('lp.toggleLight')}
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
                <span className="pill-badge">{t('common.dummyMode')}</span>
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
                  placeholder={t('login.userPlaceholder')}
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
                  placeholder={t('login.passPlaceholder')}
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
              <span>{t('login.quickDemoHint')}</span>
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
                        <span className="quick-login-role">{tRole(acc.role)}</span>
                      </span>
                      <span className="task-code">{acc.badge}</span>
                    </div>
                    <span className="quick-login-desc">{t(acc.descKey)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <footer className="login-hint">{t('login.rateHint')}</footer>
        </section>
      </div>
    </main>
  );
}
