import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import { MzcafLogo } from './ChurchMasthead';
import { formatShortDate } from '../utils/churchHelpers';
import { selfCheckInViewStyles as styles } from '../styles/SelfCheckInView.styles';

interface HouseholdMemberOption {
  id: string;
  fullName: string;
  qrCode: string;
  alreadyPresent: boolean;
}

interface LookupMemberMatch {
  id: string;
  fullName: string;
  familyId: string;
  familyName: string;
  qrCode: string;
  alreadyPresent: boolean;
  householdMembers: HouseholdMemberOption[];
}

interface SessionSummary {
  churchName: string;
  kind: 'sunday' | 'event';
  sessionKey: string;
  title: string;
  date: string;
  time: string;
  location: string;
  presentCount: number;
}

interface SelfCheckInViewProps {
  kind: 'sunday' | 'event';
  sessionKey: string;
  token: string;
  embedded?: boolean;
  onClose?: () => void;
  onCheckedIn?: (memberIds: string[]) => void;
}

export const SelfCheckInView: React.FC<SelfCheckInViewProps> = ({
  kind,
  sessionKey,
  token,
  embedded = false,
  onClose,
  onCheckedIn,
}) => {
  const [loadingSession, setLoadingSession] = useState(true);
  const [session, setSession] = useState<SessionSummary | null>(null);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [matches, setMatches] = useState<LookupMemberMatch[]>([]);
  const [selected, setSelected] = useState<LookupMemberMatch | null>(null);
  const [extraMemberIds, setExtraMemberIds] = useState<string[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [checkedInNames, setCheckedInNames] = useState<string[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoadingSession(true);
    setSessionError(null);

    const params = new URLSearchParams({
      kind,
      session: sessionKey,
      token,
    });

    fetch(`/api/public/checkin/session?${params.toString()}`)
      .then(async (res) => {
        const data = (await res.json()) as Partial<SessionSummary> & {
          valid?: boolean;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || !data.valid) {
          setSessionError(
            data.error || 'Unable to verify this check-in QR code.'
          );
          setSession(null);
        } else {
          setSession({
            churchName:
              data.churchName || 'Mount Zion Christian Alliance Fellowship',
            kind: data.kind || kind,
            sessionKey: data.sessionKey || sessionKey,
            title: data.title || 'Sunday Worship Service',
            date: data.date || sessionKey,
            time: data.time || '9:00 AM',
            location: data.location || 'Main Sanctuary',
            presentCount: data.presentCount || 0,
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSessionError('Could not connect to the church check-in server.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSession(false);
      });

    return () => {
      cancelled = true;
    };
  }, [kind, sessionKey, token]);

  useEffect(() => {
    if (!session || selected) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setMatches([]);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({
        kind,
        session: sessionKey,
        token,
        q: trimmed,
      });

      fetch(`/api/public/checkin/lookup?${params.toString()}`)
        .then(async (res) => {
          const data = (await res.json()) as {
            matches?: LookupMemberMatch[];
          };
          if (cancelled) return;
          setMatches(Array.isArray(data.matches) ? data.matches : []);
        })
        .catch(() => {
          if (!cancelled) setMatches([]);
        })
        .finally(() => {
          if (!cancelled) setSearching(false);
        });
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, session, selected, kind, sessionKey, token]);

  const handleSelectMember = (member: LookupMemberMatch) => {
    setSelected(member);
    setExtraMemberIds([]);
    setSubmitError(null);
  };

  const toggleExtraFamilyMember = (memberId: string) => {
    setExtraMemberIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  const handleConfirmCheckIn = async () => {
    if (!selected) return;
    const memberIds = Array.from(new Set([selected.id, ...extraMemberIds]));
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch('/api/public/checkin/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind,
          session: sessionKey,
          token,
          memberIds,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        checkedInNames?: string[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setSubmitError(data.error || 'Check-in failed. Please try again.');
        return;
      }

      setCheckedInNames(data.checkedInNames || [selected.fullName]);
      if (onCheckedIn) onCheckedIn(memberIds);
    } catch {
      setSubmitError('Unable to reach server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForAnother = () => {
    setCheckedInNames(null);
    setSelected(null);
    setExtraMemberIds([]);
    setQuery('');
    setMatches([]);
    setSubmitError(null);
  };

  const content = (
    <div
      className={styles.card}
      onClick={(e) => {
        if (embedded) e.stopPropagation();
      }}
    >
      <div className={styles.header}>
        <div className={styles.brandGroup}>
          <MzcafLogo variant="dark" className={styles.logo} />
          <div className={styles.brandText}>
            <p className={styles.kicker}>Self Check-In · No Login Needed</p>
            <h1 className={styles.churchTitle}>
              {session?.churchName || 'Mount Zion Christian Alliance Fellowship'}
            </h1>
          </div>
        </div>
        {embedded && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close check-in preview"
            className={styles.closeBtn}
          >
            <X className={styles.closeIcon} />
          </button>
        )}
      </div>

      {session && (
        <div className={styles.sessionStrip}>
          <h2 className={styles.sessionTitle}>{session.title}</h2>
          <div className={styles.sessionMeta}>
            <span>
              {formatShortDate(session.date)} · {session.time}
            </span>
            {session.location && (
              <>
                <span aria-hidden="true">·</span>
                <span className={styles.brandGroup}>
                  <MapPin className={styles.closeIcon} />
                  <span>{session.location}</span>
                </span>
              </>
            )}
          </div>
        </div>
      )}

      <div className={styles.body}>
        {loadingSession ? (
          <div className={styles.loadingBox}>
            <Loader2 className={styles.loadingIcon} />
            <p className={styles.loadingText}>Verifying QR code...</p>
          </div>
        ) : sessionError ? (
          <div role="alert" className={styles.errorBox}>
            <div className={styles.errorTitleRow}>
              <AlertCircle className={styles.errorIcon} />
              <span>QR Code Unavailable</span>
            </div>
            <p className={styles.errorSub}>{sessionError}</p>
          </div>
        ) : checkedInNames ? (
          <div className={styles.successCard}>
            <CheckCircle2 className={styles.successIcon} />
            <h3 className={styles.successTitle}>Marked Present!</h3>
            <p className={styles.successNames}>{checkedInNames.join(', ')}</p>
            <p className={styles.successMeta}>
              {session?.title} · {session ? formatShortDate(session.date) : ''}
            </p>
            <button
              type="button"
              onClick={handleResetForAnother}
              className={styles.anotherBtn}
            >
              Check in another member
            </button>
          </div>
        ) : selected ? (
          <div className={styles.confirmCard}>
            <div className={styles.confirmHeader}>
              <div>
                <p className={styles.confirmTitle}>{selected.fullName}</p>
                <p className={styles.confirmMeta}>
                  {selected.familyName} · {selected.qrCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className={styles.changeBtn}
              >
                Change
              </button>
            </div>

            {selected.householdMembers.length > 0 && (
              <div className={styles.familyListWrap}>
                <p className={styles.familyListTitle}>
                  Also check in family members?
                </p>
                {selected.householdMembers.map((fam) => (
                  <label key={fam.id} className={styles.familyCheckRow}>
                    <span className={styles.familyCheckLeft}>
                      <input
                        type="checkbox"
                        checked={
                          fam.alreadyPresent || extraMemberIds.includes(fam.id)
                        }
                        disabled={fam.alreadyPresent}
                        onChange={() => toggleExtraFamilyMember(fam.id)}
                        className={styles.checkboxInput}
                      />
                      <span>{fam.fullName}</span>
                    </span>
                    {fam.alreadyPresent && (
                      <span className={styles.familyPresentNote}>Present</span>
                    )}
                  </label>
                ))}
              </div>
            )}

            {submitError && (
              <div role="alert" className={styles.errorBox}>
                <p className={styles.errorSub}>{submitError}</p>
              </div>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirmCheckIn}
              className={styles.submitBtn}
            >
              <UserCheck className={styles.btnIcon} />
              <span>
                {submitting
                  ? 'Saving...'
                  : selected.alreadyPresent && extraMemberIds.length === 0
                  ? 'Already Marked Present (Confirm)'
                  : 'Mark Present'}
              </span>
            </button>
          </div>
        ) : (
          <>
            <div>
              <label htmlFor="self-checkin-search" className={styles.searchLabel}>
                Find your name or Member ID
              </label>
              <div className={styles.searchWrap}>
                <Search className={styles.searchIcon} />
                <input
                  id="self-checkin-search"
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type name or SL-0001..."
                  className={styles.searchInput}
                />
              </div>
              <p className={styles.helperHint}>
                No account or password required. Tap your name to mark present.
              </p>
            </div>

            {searching && (
              <p className={styles.emptySearch}>Searching directory...</p>
            )}

            {!searching && query.trim().length >= 2 && matches.length === 0 && (
              <p className={styles.emptySearch}>
                No matching member found. Check spelling or ask an usher.
              </p>
            )}

            {matches.length > 0 && (
              <div className={styles.resultsList}>
                {matches.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectMember(m)}
                    className={styles.resultBtn(false)}
                  >
                    <div>
                      <div className={styles.resultName}>{m.fullName}</div>
                      <div className={styles.resultSub}>
                        {m.familyName} · {m.qrCode}
                      </div>
                    </div>
                    <span
                      className={
                        m.alreadyPresent
                          ? styles.resultPresentTag
                          : styles.resultPickTag
                      }
                    >
                      {m.alreadyPresent ? 'Present' : 'Select'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );

  if (embedded) {
    return (
      <div className={styles.modalBackdrop} onClick={onClose}>
        {content}
      </div>
    );
  }

  return <main className={styles.page}>{content}</main>;
};
