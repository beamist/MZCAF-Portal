import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { MzcafLogo } from './ChurchMasthead';
import { adminLoginViewStyles as styles } from '../styles/AdminLoginView.styles';

export interface AdminSessionInfo {
  token: string;
  username: string;
  adminName: string;
  hasConfiguredEnv: boolean;
}

interface AdminLoginViewProps {
  churchName: string;
  denomination?: string;
  churchAddress?: string;
  leadPastor?: string;
  authMode: 'loading' | 'setup' | 'login';
  defaultUsername?: string;
  onAuthSuccess: (session: AdminSessionInfo) => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  churchName,
  denomination = 'Christian and Missionary Alliance Churches of the Philippines',
  churchAddress = 'BLISS Site, Lenienza, Pagadian City, 7016 Zamboanga del Sur',
  leadPastor = 'Rev. Joel B. Magsaysay',
  authMode,
  defaultUsername = 'admin',
  onAuthSuccess,
}) => {
  // Login state
  const [username, setUsername] = useState(defaultUsername);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // First-run setup state
  const [setupAdminName, setSetupAdminName] = useState('MZCAF Church Office');
  const [setupUsername, setSetupUsername] = useState('admin');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState('');
  const [showSetupPassword, setShowSetupPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!username.trim() || !password) {
      setErrorMsg('Please enter both your admin username and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });
      const data = (await res.json()) as Partial<AdminSessionInfo> & {
        error?: string;
      };

      if (!res.ok || !data.token) {
        setErrorMsg(data.error || 'Sign-in failed. Please verify your credentials.');
        return;
      }

      setPassword('');
      onAuthSuccess({
        token: data.token,
        username: data.username || username.trim(),
        adminName: data.adminName || 'MZCAF Church Office',
        hasConfiguredEnv: Boolean(data.hasConfiguredEnv),
      });
    } catch {
      setErrorMsg('Unable to reach the Church Office server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (setupUsername.trim().length < 3) {
      setErrorMsg('Admin username must be at least 3 characters.');
      return;
    }
    if (setupPassword.length < 8) {
      setErrorMsg('Admin password must be at least 8 characters.');
      return;
    }
    if (setupPassword !== setupConfirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminName: setupAdminName.trim() || 'MZCAF Church Office',
          username: setupUsername.trim(),
          password: setupPassword,
          confirmPassword: setupConfirmPassword,
        }),
      });
      const data = (await res.json()) as Partial<AdminSessionInfo> & {
        error?: string;
      };

      if (!res.ok || !data.token) {
        setErrorMsg(data.error || 'Could not complete admin setup.');
        return;
      }

      setSetupPassword('');
      setSetupConfirmPassword('');
      onAuthSuccess({
        token: data.token,
        username: data.username || setupUsername.trim(),
        adminName: data.adminName || setupAdminName.trim() || 'MZCAF Church Office',
        hasConfiguredEnv: Boolean(data.hasConfiguredEnv),
      });
    } catch {
      setErrorMsg('Unable to reach the Church Office server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {/* Left Brand Showcase */}
        <aside className={styles.aside}>
          <div
            className={styles.asideWatermarkWrap}
            aria-hidden="true"
          >
            <MzcafLogo variant="dark" className={styles.asideWatermarkLogo} />
          </div>
          <div
            className={styles.asideOverlay}
            aria-hidden="true"
          />
          <div
            className={styles.asideTopAccent}
            aria-hidden="true"
          />

          <div className={styles.asideBody}>
            <div className={styles.brandRow}>
              <MzcafLogo variant="dark" className={styles.brandLogo} />
              <div className={styles.brandTextWrap}>
                <p className={styles.portalKicker}>
                  MZCAF Portal
                </p>
                <p className={styles.denominationText}>
                  {denomination}
                </p>
              </div>
            </div>

            <div>
              <h1 className={styles.churchTitle}>
                {churchName}
              </h1>
              <p className={styles.churchSubtitle}>
                Authorized Church Office workspace for congregation records, Sunday QR attendance, leadership tenures, and stewardship reports.
              </p>
            </div>
          </div>

          <div className={styles.asideFooter}>
            <div className={styles.asideMetaRow}>
              <UserCheck className={styles.asideIcon} />
              <span className={styles.asideLeadText}>Lead Pastor: {leadPastor}</span>
            </div>
            <div className={styles.asideAddressRow}>
              <MapPin className={styles.asideAddressIcon} />
              <span className={styles.asideAddressText}>{churchAddress}</span>
            </div>
          </div>
        </aside>

        {/* Right Authentication Form */}
        <main className={styles.main}>
          {authMode === 'loading' ? (
            <div className={styles.loadingWrap}>
              <Loader2 className={styles.loadingIcon} />
              <p className={styles.loadingText}>
                Checking Church Office session...
              </p>
            </div>
          ) : authMode === 'setup' ? (
            <form onSubmit={handleSetupSubmit} className={styles.form}>
              <div>
                <div className={styles.formKicker}>
                  <ShieldCheck className={styles.formKickerSetupIcon} />
                  <span>First-Time Office Setup</span>
                </div>
                <h2 className={styles.formTitle}>
                  Set Up Admin Access
                </h2>
                <p className={styles.formSubtitle}>
                  Create your Church Office administrator account to secure access to congregation records.
                </p>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className={styles.errorBanner}
                >
                  <AlertCircle className={styles.errorIcon} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className={styles.fieldsStack}>
                <div className={styles.fieldsGrid}>
                  <div>
                    <label
                      htmlFor="setup-admin-name"
                      className={styles.label}
                    >
                      Office / Admin Name
                    </label>
                    <input
                      id="setup-admin-name"
                      type="text"
                      value={setupAdminName}
                      onChange={(e) => setSetupAdminName(e.target.value)}
                      placeholder="MZCAF Church Office"
                      required
                      className={styles.input}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="setup-username"
                      className={styles.label}
                    >
                      Admin Username
                    </label>
                    <input
                      id="setup-username"
                      type="text"
                      value={setupUsername}
                      onChange={(e) => setSetupUsername(e.target.value)}
                      placeholder="admin"
                      autoComplete="username"
                      required
                      className={styles.inputMono}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="setup-password"
                    className={styles.label}
                  >
                    Create Admin Password
                  </label>
                  <div className={styles.passwordWrap}>
                    <input
                      id="setup-password"
                      type={showSetupPassword ? 'text' : 'password'}
                      value={setupPassword}
                      onChange={(e) => setSetupPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      autoComplete="new-password"
                      minLength={8}
                      required
                      className={styles.inputPassword}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSetupPassword((v) => !v)}
                      aria-label={
                        showSetupPassword ? 'Hide password' : 'Show password'
                      }
                      className={styles.togglePasswordBtn}
                    >
                      {showSetupPassword ? (
                        <EyeOff className={styles.togglePasswordIcon} />
                      ) : (
                        <Eye className={styles.togglePasswordIcon} />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="setup-confirm-password"
                    className={styles.label}
                  >
                    Confirm Password
                  </label>
                  <input
                    id="setup-confirm-password"
                    type={showSetupPassword ? 'text' : 'password'}
                    value={setupConfirmPassword}
                    onChange={(e) => setSetupConfirmPassword(e.target.value)}
                    placeholder="Re-enter admin password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className={styles.input}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={styles.submitBtn}
              >
                {submitting ? (
                  <>
                    <Loader2 className={styles.submitSpinner} />
                    <span>Securing Admin Access...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className={styles.submitIcon} />
                    <span>Save Admin Access &amp; Sign In</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className={styles.form}>
              <div>
                <div className={styles.formKicker}>
                  <Lock className={styles.formKickerLockIcon} />
                  <span>Protected Church Office</span>
                </div>
                <h2 className={styles.formTitle}>
                  Admin Sign In
                </h2>
                <p className={styles.formSubtitle}>
                  Enter your administrator credentials to access the MZCAF portal.
                </p>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className={styles.errorBanner}
                >
                  <AlertCircle className={styles.errorIcon} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className={styles.fieldsStack}>
                <div>
                  <label
                    htmlFor="login-username"
                    className={styles.label}
                  >
                    Admin Username
                  </label>
                  <input
                    id="login-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="admin"
                    autoComplete="username"
                    autoFocus
                    required
                    className={styles.inputMono}
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className={styles.label}
                  >
                    Password / Passcode
                  </label>
                  <div className={styles.passwordWrap}>
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter admin password"
                      autoComplete="current-password"
                      required
                      className={styles.inputPassword}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className={styles.togglePasswordBtn}
                    >
                      {showPassword ? (
                        <EyeOff className={styles.togglePasswordIcon} />
                      ) : (
                        <Eye className={styles.togglePasswordIcon} />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={styles.submitBtn}
              >
                {submitting ? (
                  <>
                    <Loader2 className={styles.submitSpinner} />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <Lock className={styles.submitIcon} />
                    <span>Sign In to Church Office</span>
                    <ArrowRight className={styles.submitIcon} />
                  </>
                )}
              </button>

              <p className={styles.loginFooterNote}>
                Server-verified admin session · Authorized Church Office personnel only
              </p>
            </form>
          )}
        </main>
      </div>
    </div>
  );
};
