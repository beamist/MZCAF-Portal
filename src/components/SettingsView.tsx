import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  QrCode,
  Save,
  ShieldCheck,
  Undo2,
} from 'lucide-react';
import { ChurchSettings } from '../types/church';
import { MzcafLogo } from './ChurchMasthead';
import { ConfirmActionModal } from './ConfirmActionModal';
import { settingsViewStyles as styles } from '../styles/SettingsView.styles';

interface SettingsViewProps {
  settings: ChurchSettings;
  adminUsername?: string;
  hasConfiguredEnv?: boolean;
  authToken?: string | null;
  onSaveSettings: (next: ChurchSettings) => void;
  onSignOut?: () => void;
}

type SectionKey = 'profile' | 'worship' | 'reminders' | 'security';

const SECTION_NAV_ITEMS: Array<{ key: SectionKey; num: string; label: string }> = [
  { key: 'profile', num: '01', label: 'Parish Profile & Leadership' },
  { key: 'worship', num: '02', label: 'Sunday Worship & Attendance' },
  { key: 'reminders', num: '03', label: 'Pastoral Reminders & Digests' },
  { key: 'security', num: '04', label: 'Admin Access & Security' },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  adminUsername = 'admin',
  hasConfiguredEnv = false,
  authToken,
  onSaveSettings,
  onSignOut,
}) => {
  const [form, setForm] = useState<ChurchSettings>(settings);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  // Admin Password Update state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState<string | null>(null);

  const sectionRefs = useRef<Record<SectionKey, HTMLElement | null>>({
    profile: null,
    worship: null,
    reminders: null,
    security: null,
  });

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const scrollToSection = (key: SectionKey) => {
    const el = sectionRefs.current[key];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleUpdatePassword = async () => {
    setPwError(null);
    setPwSuccess(null);

    if (!currentPassword || !newPassword) {
      setPwError('Please enter your current and new admin password.');
      return;
    }
    if (newPassword.length < 8) {
      setPwError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwError('New passwords do not match.');
      return;
    }
    if (!authToken) {
      setPwError('Active admin session required.');
      return;
    }

    setPwSaving(true);
    try {
      const res = await fetch('/api/admin/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword: confirmNewPassword,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setPwError(data.error || 'Could not update admin password.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPwSuccess('Admin password updated successfully.');
    } catch {
      setPwError('Unable to reach server to update password.');
    } finally {
      setPwSaving(false);
    }
  };

  const isDirty = JSON.stringify(form) !== JSON.stringify(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      ...form,
      churchName:
        form.churchName.trim() || 'Mount Zion Christian Alliance Fellowship',
      adminLabel: form.adminLabel.trim() || 'MZCAF Church Office',
    });
  };

  return (
    <>
      <form onSubmit={handleSubmit} className={styles.form}>
        {/* Architectural Sanctuary Header Banner */}
        <div className={styles.headerCard}>
          <div className={styles.headerTopAccent} aria-hidden="true" />
          <div className={styles.headerInner}>
            <div className={styles.headerLead}>
              <p className={styles.headerKicker}>Church Office Configuration</p>
              <h2 className={styles.headerTitle}>Church Workspace Settings</h2>
              <p className={styles.headerSubtitle}>
                Manage parish identity, Sunday worship check-in rules, pastoral alert sensitivity, and administrator credentials.
              </p>
            </div>

            <div className={styles.headerActions}>
              {isDirty && (
                <button
                  type="button"
                  onClick={() => setConfirmDiscardOpen(true)}
                  className={styles.discardBtn}
                >
                  <Undo2 className={styles.discardIcon} />
                  <span>Discard Edits</span>
                </button>
              )}

              <button
                type="submit"
                disabled={!isDirty}
                className={styles.saveBtn(isDirty)}
              >
                <Save className={styles.saveIcon(isDirty)} />
                <span>{isDirty ? 'Save Settings' : 'All Changes Saved'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 12-Column Workspace: Sticky Live Profile + Quick Navigation / Main Form */}
        <div className={styles.workspaceGrid}>
          {/* Left Sticky Column */}
          <aside className={styles.asideColumn}>
            <div className={styles.identityCard}>
              <div className={styles.identityHeader}>
                <div className={styles.identityHeaderSheen} aria-hidden="true" />
                <div className={styles.identityBrandRow}>
                  <MzcafLogo variant="dark" className={styles.identityLogo} />
                  <div className={styles.identityTitleWrap}>
                    <p className={styles.identityKicker}>Live Church Profile</p>
                    <h3 className={styles.identityChurchName}>
                      {form.churchName ||
                        'Mount Zion Christian Alliance Fellowship'}
                    </h3>
                  </div>
                </div>
                {form.denomination && (
                  <p className={styles.identityDenomination}>
                    {form.denomination}
                  </p>
                )}
              </div>

              <div className={styles.detailsList}>
                <div className={styles.detailsRow}>
                  <span className={styles.detailsLabel}>Lead Pastor</span>
                  <span className={styles.detailsValueDark}>
                    {form.leadPastor || '—'}
                  </span>
                </div>
                <div className={styles.detailsRow}>
                  <span className={styles.detailsLabel}>Worship Schedule</span>
                  <span className={styles.detailsValueNavy}>
                    {form.sundayServiceTime || '—'}
                  </span>
                </div>
                <div className={styles.detailsRow}>
                  <span className={styles.detailsLabel}>QR Kiosk Opens</span>
                  <span className={styles.detailsValueMono}>
                    {form.kioskOpenTime || '—'}
                  </span>
                </div>
                <div className={styles.detailsRow}>
                  <span className={styles.detailsLabel}>Default Check-In</span>
                  <span className={styles.detailsValueBlue}>
                    {form.defaultCheckInMode === 'qr'
                      ? 'QR Code Check-In'
                      : 'Manual Checking'}
                  </span>
                </div>
                <div className={styles.detailsRow}>
                  <span className={styles.detailsLabel}>Absence Alert</span>
                  <span className={styles.detailsValueGold}>
                    {form.absenceAlertThreshold}+ Sundays
                  </span>
                </div>
                <div className={styles.detailsRow}>
                  <span className={styles.detailsLabel}>Birthday Alerts</span>
                  <span
                    className={styles.birthdayStatusText(
                      form.birthdayAlertsEnabled
                    )}
                  >
                    {form.birthdayAlertsEnabled ? 'Enabled' : 'Paused'}
                  </span>
                </div>
              </div>

              <div className={styles.contactBox}>
                <div className={styles.addressRow}>
                  <MapPin className={styles.addressIcon} />
                  <span className={styles.addressText}>
                    {form.churchAddress || '—'}
                  </span>
                </div>
                <div className={styles.contactRow}>
                  <Phone className={styles.contactIcon} />
                  <span className={styles.contactPhoneText}>
                    {form.contactPhone || '—'}
                  </span>
                </div>
                <div className={styles.contactRow}>
                  <Mail className={styles.contactIcon} />
                  <span className={styles.contactEmailText}>
                    {form.contactEmail || '—'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Section Navigator */}
            <nav
              aria-label="Settings sections"
              className={styles.asideNavCard}
            >
              <div className={styles.asideNavHeader}>
                <p className={styles.asideNavTitle}>Settings Sections</p>
              </div>
              <div className={styles.asideNavList}>
                {SECTION_NAV_ITEMS.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => scrollToSection(item.key)}
                    className={styles.asideNavBtn}
                  >
                    <span className={styles.asideNavLeft}>
                      <span className={styles.asideNavNum}>{item.num}</span>
                      <span className={styles.asideNavLabel}>{item.label}</span>
                    </span>
                    <ChevronRight className={styles.asideNavArrow} />
                  </button>
                ))}
              </div>
            </nav>
          </aside>

          {/* Right Column: Settings Sections (01–04) */}
          <div className={styles.mainColumn}>
            {/* 01. Parish Profile & Leadership */}
            <section
              ref={(el) => {
                sectionRefs.current.profile = el;
              }}
              className={styles.sectionCard}
            >
              <div className={styles.sectionHeader}>
                <div className={styles.sectionIconBoxNavy}>
                  <Building2 className={styles.sectionIcon} />
                </div>
                <div>
                  <h3 className={styles.sectionTitle}>
                    01. Parish Profile &amp; Leadership
                  </h3>
                  <p className={styles.sectionSubtitle}>
                    Displayed in the sidebar brand, printed reports, and official directory headers.
                  </p>
                </div>
              </div>

              <div className={styles.sectionBody}>
                <div className={styles.fieldsGrid}>
                  <div className={styles.fieldFull}>
                    <label className={styles.label}>
                      Church / Fellowship Name
                    </label>
                    <input
                      type="text"
                      value={form.churchName}
                      onChange={(e) =>
                        setForm({ ...form, churchName: e.target.value })
                      }
                      className={styles.input}
                    />
                  </div>

                  <div className={styles.fieldFull}>
                    <label className={styles.label}>
                      Denomination / Affiliation
                    </label>
                    <input
                      type="text"
                      value={form.denomination || ''}
                      onChange={(e) =>
                        setForm({ ...form, denomination: e.target.value })
                      }
                      placeholder="Christian and Missionary Alliance Churches of the Philippines"
                      className={styles.input}
                    />
                  </div>

                  <div>
                    <label className={styles.label}>
                      Lead / Senior Pastor
                    </label>
                    <input
                      type="text"
                      value={form.leadPastor}
                      onChange={(e) =>
                        setForm({ ...form, leadPastor: e.target.value })
                      }
                      className={styles.input}
                    />
                  </div>

                  <div>
                    <label className={styles.label}>
                      Admin Workspace Label
                    </label>
                    <input
                      type="text"
                      value={form.adminLabel}
                      onChange={(e) =>
                        setForm({ ...form, adminLabel: e.target.value })
                      }
                      className={styles.input}
                    />
                  </div>
                </div>

                <div className={styles.subGroupHeader}>
                  <p className={styles.subGroupTitle}>
                    Sanctuary Location &amp; Contact Directory
                  </p>
                  <div className={styles.fieldsGrid}>
                    <div className={styles.fieldFull}>
                      <label className={styles.label}>Sanctuary Address</label>
                      <input
                        type="text"
                        value={form.churchAddress}
                        onChange={(e) =>
                          setForm({ ...form, churchAddress: e.target.value })
                        }
                        className={styles.input}
                      />
                    </div>

                    <div>
                      <label className={styles.label}>
                        Office Contact Phone
                      </label>
                      <input
                        type="text"
                        value={form.contactPhone}
                        onChange={(e) =>
                          setForm({ ...form, contactPhone: e.target.value })
                        }
                        className={styles.inputMono}
                      />
                    </div>

                    <div>
                      <label className={styles.label}>Office Email</label>
                      <input
                        type="email"
                        value={form.contactEmail}
                        onChange={(e) =>
                          setForm({ ...form, contactEmail: e.target.value })
                        }
                        className={styles.input}
                      />
                    </div>

                    <div className={styles.fieldFull}>
                      <label className={styles.label}>
                        Facebook Page / Social Handle
                      </label>
                      <input
                        type="text"
                        value={form.facebookPage || ''}
                        onChange={(e) =>
                          setForm({ ...form, facebookPage: e.target.value })
                        }
                        placeholder="facebook.com/MZCAF"
                        className={styles.input}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 02. Sunday Worship & Attendance Rules */}
            <section
              ref={(el) => {
                sectionRefs.current.worship = el;
              }}
              className={styles.sectionCard}
            >
              <div className={styles.sectionHeader}>
                <div className={styles.sectionIconBoxEmerald}>
                  <CalendarCheck2 className={styles.sectionIcon} />
                </div>
                <div>
                  <h3 className={styles.sectionTitle}>
                    02. Sunday Worship &amp; Attendance Rules
                  </h3>
                  <p className={styles.sectionSubtitle}>
                    Control service timings, check-in defaults, and consecutive absence alert sensitivity.
                  </p>
                </div>
              </div>

              <div className={styles.sectionBody}>
                <div className={styles.fieldsGrid}>
                  <div>
                    <label className={styles.label}>Sunday Worship Time</label>
                    <input
                      type="text"
                      value={form.sundayServiceTime}
                      onChange={(e) =>
                        setForm({ ...form, sundayServiceTime: e.target.value })
                      }
                      className={styles.input}
                    />
                  </div>

                  <div>
                    <label className={styles.label}>QR Kiosk Opens</label>
                    <input
                      type="text"
                      value={form.kioskOpenTime}
                      onChange={(e) =>
                        setForm({ ...form, kioskOpenTime: e.target.value })
                      }
                      className={styles.input}
                    />
                  </div>
                </div>

                <div>
                  <label className={styles.labelSpaced}>
                    Default Attendance Check-In Mode
                  </label>
                  <div className={styles.modeGrid}>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({ ...form, defaultCheckInMode: 'qr' })
                      }
                      className={styles.modeCardBtn(
                        form.defaultCheckInMode === 'qr'
                      )}
                    >
                      <span
                        className={styles.modeCardIconBox(
                          form.defaultCheckInMode === 'qr'
                        )}
                      >
                        <QrCode className={styles.modeCardIcon} />
                      </span>
                      <span>
                        <span
                          className={styles.modeCardTitle(
                            form.defaultCheckInMode === 'qr'
                          )}
                        >
                          QR Code Check-In
                        </span>
                        <span className={styles.modeCardDesc}>
                          Members scan the lobby QR pass or present personal passes on arrival.
                        </span>
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setForm({ ...form, defaultCheckInMode: 'checklist' })
                      }
                      className={styles.modeCardBtn(
                        form.defaultCheckInMode === 'checklist'
                      )}
                    >
                      <span
                        className={styles.modeCardIconBox(
                          form.defaultCheckInMode === 'checklist'
                        )}
                      >
                        <ClipboardCheck className={styles.modeCardIcon} />
                      </span>
                      <span>
                        <span
                          className={styles.modeCardTitle(
                            form.defaultCheckInMode === 'checklist'
                          )}
                        >
                          Manual Checking
                        </span>
                        <span className={styles.modeCardDesc}>
                          Ushers mark attendance directly from the congregation roll list.
                        </span>
                      </span>
                    </button>
                  </div>
                </div>

                <div className={styles.fieldsGrid}>
                  <div>
                    <label className={styles.label}>
                      Consecutive Absence Alert Threshold
                    </label>
                    <select
                      value={form.absenceAlertThreshold}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          absenceAlertThreshold: Number(e.target.value),
                        })
                      }
                      className={styles.input}
                    >
                      <option value={2}>2+ Consecutive Sundays</option>
                      <option value={3}>3+ Consecutive Sundays</option>
                      <option value={4}>4+ Consecutive Sundays</option>
                    </select>
                    <p className={styles.fieldHint}>
                      Controls the Dashboard Follow-Up Queue &amp; alert badge count.
                    </p>
                  </div>

                  <div>
                    <label className={styles.label}>
                      Default Reporting Year
                    </label>
                    <select
                      value={form.defaultReportYear}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          defaultReportYear: Number(e.target.value),
                        })
                      }
                      className={styles.inputMono}
                    >
                      <option value={2026}>2026</option>
                      <option value={2025}>2025</option>
                    </select>
                    <p className={styles.fieldHint}>
                      Initial fiscal year selected on Reports and Financial summaries.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 03. Pastoral Reminders & Digests */}
            <section
              ref={(el) => {
                sectionRefs.current.reminders = el;
              }}
              className={styles.sectionCard}
            >
              <div className={styles.sectionHeader}>
                <div className={styles.sectionIconBoxGold}>
                  <Bell className={styles.sectionIcon} />
                </div>
                <div>
                  <h3 className={styles.sectionTitle}>
                    03. Pastoral Reminders &amp; Digests
                  </h3>
                  <p className={styles.sectionSubtitle}>
                    Configure congregation milestone highlights and birthday tracking.
                  </p>
                </div>
              </div>

              <div className={styles.sectionBodySimple}>
                <div className={styles.switchCard(form.birthdayAlertsEnabled)}>
                  <div className={styles.switchInfo}>
                    <p className={styles.switchTitle}>
                      Weekly &amp; Monthly Birthday Alerts
                    </p>
                    <p className={styles.switchSubtitle}>
                      Highlight upcoming birthday celebrants for Sunday morning fellowship recognition.
                    </p>
                    <p
                      className={styles.switchStateLabel(
                        form.birthdayAlertsEnabled
                      )}
                    >
                      {form.birthdayAlertsEnabled
                        ? 'Active · Celebrants highlighted on Dashboard'
                        : 'Paused · Birthday highlights suppressed'}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={form.birthdayAlertsEnabled}
                    aria-label="Toggle weekly and monthly birthday alerts"
                    onClick={() =>
                      setForm({
                        ...form,
                        birthdayAlertsEnabled: !form.birthdayAlertsEnabled,
                      })
                    }
                    className={styles.switchBtn(form.birthdayAlertsEnabled)}
                  >
                    <span
                      className={styles.switchKnob(form.birthdayAlertsEnabled)}
                    />
                  </button>
                </div>
              </div>
            </section>

            {/* 04. Admin Access & Security */}
            <section
              ref={(el) => {
                sectionRefs.current.security = el;
              }}
              className={styles.sectionCard}
            >
              <div className={styles.sectionHeaderBetween}>
                <div className={styles.sectionHeaderLeft}>
                  <div className={styles.sectionIconBoxBlue}>
                    <ShieldCheck className={styles.sectionIcon} />
                  </div>
                  <div>
                    <h3 className={styles.sectionTitle}>
                      04. Admin Access &amp; Security
                    </h3>
                    <p className={styles.sectionSubtitle}>
                      Signed in as{' '}
                      <span className={styles.adminUsernameHighlight}>
                        @{adminUsername}
                      </span>
                    </p>
                  </div>
                </div>

                {onSignOut && (
                  <button
                    type="button"
                    onClick={onSignOut}
                    className={styles.signOutBtn}
                  >
                    <LogOut className={styles.signOutIcon} />
                    <span>Sign Out Now</span>
                  </button>
                )}
              </div>

              <div className={styles.sectionBody}>
                {hasConfiguredEnv ? (
                  <div className={styles.envBanner}>
                    Admin authentication is currently enforced by the server{' '}
                    <span className={styles.envCode}>ADMIN_PASSCODE</span>{' '}
                    environment secret. Update that secret in your deployment environment whenever you want to rotate the Church Office passcode.
                  </div>
                ) : (
                  <div className={styles.pwSection}>
                    <p className={styles.pwDescription}>
                      Change your Church Office administrator password below. Passwords are salted and hashed on the server.
                    </p>

                    {pwError && (
                      <div role="alert" className={styles.pwErrorBanner}>
                        <AlertCircle className={styles.pwBannerIcon} />
                        <span>{pwError}</span>
                      </div>
                    )}

                    {pwSuccess && (
                      <div role="status" className={styles.pwSuccessBanner}>
                        <CheckCircle2 className={styles.pwBannerIcon} />
                        <span>{pwSuccess}</span>
                      </div>
                    )}

                    <div className={styles.pwGrid}>
                      <div>
                        <label className={styles.label}>Current Password</label>
                        <div className={styles.pwInputWrap}>
                          <input
                            type={showPasswords ? 'text' : 'password'}
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            autoComplete="current-password"
                            placeholder="Current password"
                            className={styles.pwInput}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords((v) => !v)}
                            aria-label={
                              showPasswords
                                ? 'Hide password characters'
                                : 'Show password characters'
                            }
                            className={styles.pwToggleBtn}
                          >
                            {showPasswords ? (
                              <EyeOff className={styles.pwToggleIcon} />
                            ) : (
                              <Eye className={styles.pwToggleIcon} />
                            )}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className={styles.label}>New Password</label>
                        <div className={styles.pwInputWrap}>
                          <input
                            type={showPasswords ? 'text' : 'password'}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            autoComplete="new-password"
                            placeholder="Min 8 characters"
                            className={styles.pwInput}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords((v) => !v)}
                            aria-label={
                              showPasswords
                                ? 'Hide password characters'
                                : 'Show password characters'
                            }
                            className={styles.pwToggleBtn}
                          >
                            {showPasswords ? (
                              <EyeOff className={styles.pwToggleIcon} />
                            ) : (
                              <Eye className={styles.pwToggleIcon} />
                            )}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className={styles.label}>
                          Confirm New Password
                        </label>
                        <div className={styles.pwInputWrap}>
                          <input
                            type={showPasswords ? 'text' : 'password'}
                            value={confirmNewPassword}
                            onChange={(e) =>
                              setConfirmNewPassword(e.target.value)
                            }
                            autoComplete="new-password"
                            placeholder="Repeat new password"
                            className={styles.pwInput}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords((v) => !v)}
                            aria-label={
                              showPasswords
                                ? 'Hide password characters'
                                : 'Show password characters'
                            }
                            className={styles.pwToggleBtn}
                          >
                            {showPasswords ? (
                              <EyeOff className={styles.pwToggleIcon} />
                            ) : (
                              <Eye className={styles.pwToggleIcon} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className={styles.pwFooter}>
                      <span className={styles.pwRuleHint}>
                        Use at least 8 characters with letters and numbers for stronger office security.
                      </span>
                      <button
                        type="button"
                        disabled={pwSaving}
                        onClick={handleUpdatePassword}
                        className={styles.pwSubmitBtn}
                      >
                        <Lock className={styles.pwSubmitIcon} />
                        <span>
                          {pwSaving ? 'Updating...' : 'Update Admin Password'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>

        {/* Sticky Unsaved Changes Bar */}
        {isDirty && (
          <div className={styles.dirtyToastBar}>
            <span className={styles.dirtyToastText}>
              You have unsaved changes to your church workspace settings.
            </span>
            <div className={styles.dirtyToastActions}>
              <button
                type="button"
                onClick={() => setConfirmDiscardOpen(true)}
                className={styles.dirtyDiscardBtn}
              >
                <Undo2 className={styles.discardIcon} />
                <span>Discard</span>
              </button>
              <button type="submit" className={styles.dirtySaveBtn}>
                <Save className={styles.saveIcon(true)} />
                <span>Save Settings</span>
              </button>
            </div>
          </div>
        )}
      </form>

      <ConfirmActionModal
        open={confirmDiscardOpen}
        title="Discard Unsaved Settings Edits?"
        message="Are you sure you want to discard your unsaved changes on this page?"
        itemLabel="Church Workspace Settings Form"
        detailNote="Your form inputs will revert to the last saved church settings."
        confirmLabel="Yes, Discard Edits"
        tone="warning"
        onCancel={() => setConfirmDiscardOpen(false)}
        onConfirm={() => {
          setForm(settings);
          setConfirmDiscardOpen(false);
        }}
      />
    </>
  );
};
