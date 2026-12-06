import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  MapPin,
  UserCheck,
} from 'lucide-react';
import { MzcafLogo } from './ChurchMasthead';
import { adminLoginViewStyles as styles } from '../styles/AdminLoginView.styles';

export interface AdminSessionInfo {
  username: string;
}

interface AdminLoginViewProps {
  churchName: string;
  denomination?: string;
  churchAddress?: string;
  leadPastor?: string;
  onAuthSuccess: (session: AdminSessionInfo) => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  churchName,
  denomination = 'Christian and Missionary Alliance Churches of the Philippines',
  churchAddress = 'BLISS Site, Lenienza, Pagadian City, 7016 Zamboanga del Sur',
  leadPastor = 'Rev. Joel B. Magsaysay',
  onAuthSuccess,
}) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setErrorMsg('Please enter both a username and password.');
      return;
    }

    setErrorMsg(null);
    onAuthSuccess({ username: trimmedUsername });
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <aside className={styles.aside}>
          <div className={styles.asideWatermarkWrap} aria-hidden="true">
            <MzcafLogo variant="dark" className={styles.asideWatermarkLogo} />
          </div>
          <div className={styles.asideOverlay} aria-hidden="true" />
          <div className={styles.asideTopAccent} aria-hidden="true" />

          <div className={styles.asideBody}>
            <div className={styles.brandRow}>
              <MzcafLogo variant="dark" className={styles.brandLogo} />
              <div className={styles.brandTextWrap}>
                <p className={styles.portalKicker}>MZCAF Portal</p>
                <p className={styles.denominationText}>{denomination}</p>
              </div>
            </div>

            <div>
              <h1 className={styles.churchTitle}>{churchName}</h1>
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

        <main className={styles.main}>
          <form onSubmit={handleSubmit} className={styles.form}>
            <div>
              <div className={styles.formKicker}>
                <Lock className={styles.formKickerLockIcon} />
                <span>Sign In</span>
              </div>
              <h2 className={styles.formTitle}>Admin Sign In</h2>
              <p className={styles.formSubtitle}>
                Enter your administrator credentials to access the MZCAF portal.
              </p>
            </div>

            {errorMsg && (
              <div role="alert" className={styles.errorBanner}>
                <AlertCircle className={styles.errorIcon} />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className={styles.fieldsStack}>
              <div>
                <label htmlFor="login-username" className={styles.label}>
                 Admin Username
                </label>
                <input
                  id="login-username"
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Enter username"
                  autoComplete="username"
                  autoFocus
                  required
                  className={styles.inputMono}
                />
              </div>

              <div>
                <label htmlFor="login-password" className={styles.label}>
                  Password
                </label>
                <div className={styles.passwordWrap}>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    required
                    className={styles.inputPassword}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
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

            <button type="submit" className={styles.submitBtn}>
              <Lock className={styles.submitIcon} />
              <span>Sign In to Church Office</span>
              <ArrowRight className={styles.submitIcon} />
            </button>

            <p className={styles.loginFooterNote}>
              Authorized Church Office personnel only
            </p>
          </form>
        </main>
      </div>
    </div>
  );
};
