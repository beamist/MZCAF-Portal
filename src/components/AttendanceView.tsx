import React, { useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  CalendarDays,
  Check,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Copy,
  Printer,
  QrCode,
  RefreshCw,
  ScanLine,
  Search,
  Smartphone,
  Users,
  X,
} from 'lucide-react';
import { ChurchEvent, Member, SundayService } from '../types/church';
import { formatShortDate, MONTH_NAMES } from '../utils/churchHelpers';
import {
  buildSessionCheckInUrl,
  getEventQrToken,
  getSundayQrToken,
  parseScannedQrInput,
  QrSessionTarget,
} from '../utils/qrTokens';
import { PaginationBar } from './PaginationBar';
import { SelfCheckInView } from './SelfCheckInView';
import { ConfirmActionModal } from './ConfirmActionModal';
import { attendanceViewStyles as styles } from '../styles/AttendanceView.styles';

interface AttendanceViewProps {
  members: Member[];
  services: SundayService[];
  events: ChurchEvent[];
  selectedYear: number;
  selectedMonth: number | 'all';
  selectedSundayDate: string;
  attendanceMode: 'sunday' | 'event';
  selectedEventId: string;
  defaultCheckInMode?: 'qr' | 'checklist';
  churchName?: string;
  sundayServiceTime?: string;
  adminToken: string;
  onChangeYear: (year: number) => void;
  onChangeMonth: (month: number | 'all') => void;
  onSelectSunday: (date: string) => void;
  onChangeAttendanceMode: (mode: 'sunday' | 'event') => void;
  onSelectEvent: (eventId: string) => void;
  onToggleAttendance: (
    sundayDate: string,
    memberIds: string[],
    markPresent: boolean
  ) => void;
  onToggleEventAttendance: (
    eventId: string,
    memberIds: string[],
    markPresent: boolean
  ) => void;
  onRotateSessionQr: (kind: 'sunday' | 'event', key: string) => void;
  onOpenMemberQr: (member: Member) => void;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  members,
  services,
  events,
  selectedYear,
  selectedMonth,
  selectedSundayDate,
  attendanceMode,
  selectedEventId,
  defaultCheckInMode = 'qr',
  churchName = 'Mount Zion Christian Alliance Fellowship',
  sundayServiceTime = '9:00 AM',
  adminToken,
  onChangeYear,
  onChangeMonth,
  onSelectSunday,
  onChangeAttendanceMode,
  onSelectEvent,
  onToggleAttendance,
  onToggleEventAttendance,
  onRotateSessionQr,
  onOpenMemberQr,
}) => {
  const [checkInTab, setCheckInTab] = useState<'qr' | 'checklist'>(
    defaultCheckInMode
  );
  const [qrInput, setQrInput] = useState('');
  const [checkInWholeFamily, setCheckInWholeFamily] = useState(true);
  const [selectedFamilyId, setSelectedFamilyId] = useState('');
  const [rollFilter, setRollFilter] = useState<'all' | 'present' | 'absent'>(
    'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [scanFeedback, setScanFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [showKioskPoster, setShowKioskPoster] = useState(false);
  const [showSelfCheckInPreview, setShowSelfCheckInPreview] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [checkInOrigin, setCheckInOrigin] = useState('');
  const [qrOriginError, setQrOriginError] = useState('');
  const [showCalendar, setShowCalendar] = useState(true);
  const [page, setPage] = useState(1);
  const [pendingRotateTarget, setPendingRotateTarget] =
    useState<QrSessionTarget | null>(null);
  const pageSize = 10;

  const calendarMonthIndex =
    selectedMonth === 'all'
      ? Number((selectedSundayDate || '2026-12-06').split('-')[1]) - 1
      : selectedMonth;

  const calendarDays = useMemo(() => {
    const firstDay = new Date(selectedYear, calendarMonthIndex, 1).getDay();
    const totalDays = new Date(selectedYear, calendarMonthIndex + 1, 0).getDate();
    const cells: Array<{
      dateStr: string | null;
      dayNum: number | null;
      service?: SundayService;
      dayEvents: ChurchEvent[];
    }> = [];

    for (let i = 0; i < firstDay; i += 1) {
      cells.push({ dateStr: null, dayNum: null, dayEvents: [] });
    }

    for (let d = 1; d <= totalDays; d += 1) {
      const dateStr = `${selectedYear}-${String(calendarMonthIndex + 1).padStart(
        2,
        '0'
      )}-${String(d).padStart(2, '0')}`;
      const service = services.find((s) => s.date === dateStr);
      const dayEvents = events.filter((ev) => ev.date === dateStr);
      cells.push({ dateStr, dayNum: d, service, dayEvents });
    }

    return cells;
  }, [selectedYear, calendarMonthIndex, services, events]);

  const activeMembers = useMemo(
    () => members.filter((m) => m.status === 'Active'),
    [members]
  );

  const availableSundays = useMemo(() => {
    return services
      .filter((s) => {
        const [y, m] = s.date.split('-').map(Number);
        if (y !== selectedYear) return false;
        if (selectedMonth !== 'all' && m - 1 !== selectedMonth) return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [services, selectedYear, selectedMonth]);

  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => b.date.localeCompare(a.date)),
    [events]
  );

  const currentService = useMemo(() => {
    return (
      services.find((s) => s.date === selectedSundayDate) ||
      availableSundays[0] ||
      services[services.length - 1]
    );
  }, [services, selectedSundayDate, availableSundays]);

  const currentEvent = useMemo(() => {
    return (
      sortedEvents.find((ev) => ev.id === selectedEventId) || sortedEvents[0]
    );
  }, [sortedEvents, selectedEventId]);

  const activeQrTarget: QrSessionTarget | null = useMemo(() => {
    if (attendanceMode === 'event' && currentEvent) {
      return {
        kind: 'event',
        eventId: currentEvent.id,
        title: currentEvent.title,
        date: currentEvent.date,
        token: getEventQrToken(currentEvent),
      };
    }
    if (currentService) {
      return {
        kind: 'sunday',
        date: currentService.date,
        label: currentService.serviceType,
        token: getSundayQrToken(currentService),
      };
    }
    return null;
  }, [attendanceMode, currentEvent, currentService]);

  const activeCheckInUrl = useMemo(() => {
    if (!activeQrTarget || !checkInOrigin) return '';
    return buildSessionCheckInUrl(checkInOrigin, activeQrTarget);
  }, [activeQrTarget, checkInOrigin]);

  useEffect(() => {
    let cancelled = false;
    setCheckInOrigin('');
    setQrOriginError('');

    fetch('/api/admin/checkin/qr-origin', {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
      .then(async (res) => {
        const data = (await res.json()) as { origin?: string; error?: string };
        if (!res.ok || !data.origin) {
          throw new Error(data.error || 'Could not prepare the phone check-in QR.');
        }
        if (!cancelled) setCheckInOrigin(data.origin);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setQrOriginError(
            error instanceof Error
              ? error.message
              : 'Could not prepare the phone check-in QR.'
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [adminToken]);

  const presentSet = useMemo(() => {
    if (attendanceMode === 'event') {
      return new Set(currentEvent?.presentMemberIds || []);
    }
    return new Set(currentService?.presentMemberIds || []);
  }, [attendanceMode, currentEvent, currentService]);

  const toggleActiveAttendance = (memberIds: string[], markPresent: boolean) => {
    if (attendanceMode === 'event') {
      if (!currentEvent) return;
      onToggleEventAttendance(currentEvent.id, memberIds, markPresent);
      return;
    }
    if (!currentService) return;
    onToggleAttendance(currentService.date, memberIds, markPresent);
  };

  const presentCount = useMemo(
    () => activeMembers.filter((m) => presentSet.has(m.id)).length,
    [activeMembers, presentSet]
  );

  const attendanceRate =
    activeMembers.length > 0
      ? Math.round((presentCount / activeMembers.length) * 1000) / 10
      : 0;

  const familyOptions = useMemo(() => {
    const map = new Map<string, { familyId: string; familyName: string }>();
    activeMembers.forEach((m) => {
      if (!map.has(m.familyId)) {
        map.set(m.familyId, {
          familyId: m.familyId,
          familyName: m.familyName,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) =>
      a.familyName.localeCompare(b.familyName)
    );
  }, [activeMembers]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeMembers.filter((m) => {
      const isPresent = presentSet.has(m.id);
      if (rollFilter === 'present' && !isPresent) return false;
      if (rollFilter === 'absent' && isPresent) return false;
      if (selectedFamilyId && m.familyId !== selectedFamilyId) return false;
      if (!q) return true;
      return (
        `${m.firstName} ${m.lastName}`.toLowerCase().includes(q) ||
        m.familyName.toLowerCase().includes(q) ||
        m.qrCode.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q)
      );
    });
  }, [activeMembers, presentSet, rollFilter, selectedFamilyId, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredMembers.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedMembers = filteredMembers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleQrSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQrTarget) return;
    const raw = qrInput.trim();
    if (!raw) return;

    const parsed = parseScannedQrInput(raw);
    let lookupKey = raw.toLowerCase();

    if (parsed.type === 'session-pass') {
      if (parsed.kind !== activeQrTarget.kind) {
        setScanFeedback({
          ok: false,
          message:
            parsed.kind === 'sunday'
              ? 'This pass is for a Sunday Service. Switch to Sunday Service.'
              : 'This pass is for a Church Event. Switch to Church Event.',
        });
        return;
      }

      const expectedKey =
        activeQrTarget.kind === 'sunday'
          ? activeQrTarget.date
          : activeQrTarget.eventId;

      if (parsed.sessionKey !== expectedKey) {
        setScanFeedback({
          ok: false,
          message:
            activeQrTarget.kind === 'sunday'
              ? `Wrong Sunday QR (${formatShortDate(parsed.sessionKey)}).`
              : 'Wrong Event QR: pass belongs to a different event.',
        });
        return;
      }

      if (parsed.token !== activeQrTarget.token) {
        setScanFeedback({
          ok: false,
          message: `Outdated QR (${parsed.token}). Current QR is ${activeQrTarget.token}.`,
        });
        return;
      }

      lookupKey = parsed.memberQrCode.toLowerCase();
    }

    const matched = members.find(
      (m) =>
        m.qrCode.toLowerCase() === lookupKey ||
        m.id.toLowerCase() === lookupKey ||
        `${m.firstName} ${m.lastName}`.toLowerCase() === lookupKey
    );

    if (!matched) {
      setScanFeedback({
        ok: false,
        message: `No member found matching "${raw}".`,
      });
      return;
    }

    if (matched.status !== 'Active') {
      setScanFeedback({
        ok: false,
        message: `${matched.firstName} ${matched.lastName} is Inactive (${matched.inactiveReason}).`,
      });
      return;
    }

    if (checkInWholeFamily) {
      const familyIds = activeMembers
        .filter((m) => m.familyId === matched.familyId)
        .map((m) => m.id);
      toggleActiveAttendance(familyIds, true);
      setScanFeedback({
        ok: true,
        message: `Checked in ${matched.firstName} ${matched.lastName} + ${familyIds.length} in ${matched.familyName}.`,
      });
    } else {
      toggleActiveAttendance([matched.id], true);
      setScanFeedback({
        ok: true,
        message: `Checked in ${matched.firstName} ${matched.lastName} (${matched.qrCode}).`,
      });
    }
    setQrInput('');
  };

  const handleCheckInSelectedFamily = () => {
    if (!selectedFamilyId || !activeQrTarget) return;
    const famMembers = activeMembers.filter(
      (m) => m.familyId === selectedFamilyId
    );
    if (famMembers.length === 0) return;
    toggleActiveAttendance(
      famMembers.map((m) => m.id),
      true
    );
    const famName = famMembers[0].familyName;
    setScanFeedback({
      ok: true,
      message: `Marked ${famMembers.length} member(s) in ${famName} Present.`,
    });
  };

  const handleMarkPagePresent = () => {
    if (!activeQrTarget || paginatedMembers.length === 0) return;
    const ids = paginatedMembers.map((m) => m.id);
    toggleActiveAttendance(ids, true);
    setScanFeedback({
      ok: true,
      message: `Marked ${ids.length} visible member(s) Present.`,
    });
  };

  const handleCopyCheckInLink = () => {
    if (!activeCheckInUrl || typeof navigator === 'undefined') return;
    navigator.clipboard?.writeText(activeCheckInUrl).then(() => {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  return (
    <div className={styles.container}>
      {/* 1. Clean Top Session Selector Bar */}
      <div className={styles.sessionBar}>
        <div className={styles.sessionLeft}>
          <div className={styles.segmentedTrack}>
            <button
              type="button"
              onClick={() => {
                onChangeAttendanceMode('sunday');
                setScanFeedback(null);
                setPage(1);
              }}
              className={styles.segmentedBtn(attendanceMode === 'sunday')}
            >
              Sunday Service
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeAttendanceMode('event');
                setScanFeedback(null);
                setPage(1);
              }}
              disabled={sortedEvents.length === 0}
              className={styles.segmentedBtn(attendanceMode === 'event')}
            >
              Church Event
            </button>
          </div>

          <div className={styles.sessionPickers}>
            {attendanceMode === 'sunday' ? (
              <>
                <select
                  aria-label="Year"
                  value={selectedYear}
                  onChange={(e) => {
                    onChangeYear(Number(e.target.value));
                    setPage(1);
                  }}
                  className={styles.yearSelect}
                >
                  <option value={2026}>2026</option>
                  <option value={2025}>2025</option>
                </select>

                <select
                  aria-label="Month"
                  value={selectedMonth}
                  onChange={(e) => {
                    onChangeMonth(
                      e.target.value === 'all' ? 'all' : Number(e.target.value)
                    );
                    setPage(1);
                  }}
                  className={styles.monthSelect}
                >
                  <option value="all">All Months</option>
                  {MONTH_NAMES.map((m, idx) => (
                    <option key={m} value={idx}>
                      {m}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Sunday Service Date"
                  value={currentService?.date || ''}
                  onChange={(e) => {
                    onSelectSunday(e.target.value);
                    setScanFeedback(null);
                    setPage(1);
                  }}
                  className={styles.sundaySelect}
                >
                  {availableSundays.map((s) => (
                    <option key={s.date} value={s.date}>
                      {formatShortDate(s.date)} · {s.serviceType}
                    </option>
                  ))}
                </select>
              </>
            ) : (
              <select
                aria-label="Select Church Event"
                value={currentEvent?.id || ''}
                onChange={(e) => {
                  onSelectEvent(e.target.value);
                  setScanFeedback(null);
                  setPage(1);
                }}
                className={styles.eventSelect}
              >
                {sortedEvents.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {formatShortDate(ev.date)} · {ev.title}
                  </option>
                ))}
              </select>
            )}

            <input
              type="date"
              aria-label="Jump to worship or event date"
              value={
                attendanceMode === 'event'
                  ? currentEvent?.date || ''
                  : currentService?.date || ''
              }
              onChange={(e) => {
                const picked = e.target.value;
                if (!picked) return;
                const matchedService = services.find((s) => s.date === picked);
                const matchedEvent = events.find((ev) => ev.date === picked);
                const [y, m] = picked.split('-').map(Number);
                if (y === 2025 || y === 2026) {
                  onChangeYear(y);
                  onChangeMonth(m - 1);
                }
                if (matchedService && (!matchedEvent || attendanceMode === 'sunday')) {
                  onChangeAttendanceMode('sunday');
                  onSelectSunday(matchedService.date);
                  setScanFeedback(null);
                  setPage(1);
                } else if (matchedEvent) {
                  onChangeAttendanceMode('event');
                  onSelectEvent(matchedEvent.id);
                  setScanFeedback(null);
                  setPage(1);
                } else {
                  setScanFeedback({
                    ok: false,
                    message: `No Sunday service or church event scheduled on ${formatShortDate(
                      picked
                    )}.`,
                  });
                }
              }}
              className={styles.dateInput}
            />

            <button
              type="button"
              onClick={() => setShowCalendar((prev) => !prev)}
              className={styles.calendarToggleBtn(showCalendar)}
            >
              <CalendarDays className={styles.tabIcon} />
              <span>Calendar</span>
            </button>
          </div>
        </div>

        <div className={styles.headcountRight}>
          <span className={styles.headcountLabel}>Present:</span>
          <span className={styles.headcountValue}>
            {presentCount} / {activeMembers.length}
          </span>
          <span className={styles.headcountPct}>({attendanceRate}%)</span>
        </div>
      </div>

      {/* Interactive Worship & Event Calendar */}
      {showCalendar && (
        <section className={styles.calendarCard}>
          <div className={styles.calendarHeader}>
            <div className={styles.calendarNavGroup}>
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => {
                  if (calendarMonthIndex === 0) {
                    if (selectedYear > 2025) {
                      onChangeYear(selectedYear - 1);
                      onChangeMonth(11);
                    }
                  } else {
                    onChangeMonth(calendarMonthIndex - 1);
                  }
                }}
                className={styles.calendarNavBtn}
              >
                <ChevronLeft className={styles.tabIcon} />
              </button>
              <span className={styles.calendarMonthTitle}>
                {MONTH_NAMES[calendarMonthIndex]} {selectedYear}
              </span>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => {
                  if (calendarMonthIndex === 11) {
                    if (selectedYear < 2026) {
                      onChangeYear(selectedYear + 1);
                      onChangeMonth(0);
                    }
                  } else {
                    onChangeMonth(calendarMonthIndex + 1);
                  }
                }}
                className={styles.calendarNavBtn}
              >
                <ChevronRight className={styles.tabIcon} />
              </button>
            </div>

            <div className={styles.calendarLegend}>
              <span className={styles.legendItem}>
                <span className={styles.legendSundaySwatch} />
                <span>Sunday Worship</span>
              </span>
              <span className={styles.legendItem}>
                <span className={styles.legendEventSwatch} />
                <span>Church Event</span>
              </span>
            </div>
          </div>

          <div className={styles.calendarGridWrap}>
            <div className={styles.calendarWeekdays}>
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>
            <div className={styles.calendarDaysGrid}>
              {calendarDays.map((cell, idx) => {
                if (!cell.dateStr || cell.dayNum === null) {
                  return <div key={`empty-${idx}`} className={styles.calendarEmptyCell} />;
                }
                const hasSunday = Boolean(cell.service);
                const hasEvent = cell.dayEvents.length > 0;
                const isClickable = hasSunday || hasEvent;
                const isSelected =
                  (attendanceMode === 'sunday' &&
                    currentService?.date === cell.dateStr) ||
                  (attendanceMode === 'event' &&
                    currentEvent?.date === cell.dateStr);

                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    disabled={!isClickable}
                    onClick={() => {
                      if (cell.service && (!hasEvent || attendanceMode === 'sunday')) {
                        onChangeAttendanceMode('sunday');
                        onSelectSunday(cell.service.date);
                        setScanFeedback(null);
                        setPage(1);
                      } else if (cell.dayEvents[0]) {
                        onChangeAttendanceMode('event');
                        onSelectEvent(cell.dayEvents[0].id);
                        setScanFeedback(null);
                        setPage(1);
                      }
                    }}
                    className={styles.calendarDayBtn(isSelected, hasSunday, hasEvent)}
                  >
                    <span className={styles.calendarDayNum}>{cell.dayNum}</span>
                    {hasSunday ? (
                      <span className={styles.calendarDayTag(isSelected, true)}>
                        Simba
                      </span>
                    ) : hasEvent ? (
                      <span className={styles.calendarDayTag(isSelected, false)}>
                        {cell.dayEvents[0].title}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 2. Focused Check-In Desk */}
      <div className={styles.deskCard}>
        <div className={styles.deskHeader}>
          <div className={styles.segmentedTrack}>
            <button
              type="button"
              onClick={() => setCheckInTab('qr')}
              className={styles.segmentedBtn(checkInTab === 'qr')}
            >
              <QrCode className={styles.tabIcon} />
              <span>QR Scan</span>
            </button>
            <button
              type="button"
              onClick={() => setCheckInTab('checklist')}
              className={styles.segmentedBtn(checkInTab === 'checklist')}
            >
              <CheckSquare className={styles.tabIcon} />
              <span>Manual Roll</span>
            </button>
          </div>

          <div className={styles.deskHeaderActions}>
            <button
              type="button"
              disabled={!activeCheckInUrl}
              onClick={() => setShowKioskPoster(true)}
              className={styles.headerActionBtn}
            >
              <Printer className={styles.tabIcon} />
              <span>Print QR</span>
            </button>
            {activeQrTarget && (
              <button
                type="button"
                onClick={() => setPendingRotateTarget(activeQrTarget)}
                className={styles.headerRotateBtn}
              >
                <RefreshCw className={styles.tabIcon} />
                <span>New QR</span>
              </button>
            )}
          </div>
        </div>

        <div className={styles.deskBody}>
          {checkInTab === 'qr' ? (
            <div className={styles.qrDeskGrid}>
              <div className={styles.qrPreviewCol}>
                <div className={styles.qrSvgBox}>
                  {activeCheckInUrl ? (
                    <QRCodeSVG
                      value={activeCheckInUrl}
                      size={92}
                      level="M"
                      fgColor="#101B2E"
                    />
                  ) : (
                    <p role={qrOriginError ? 'alert' : undefined}>
                      {qrOriginError || 'Preparing phone check-in QR...'}
                    </p>
                  )}
                </div>
                <div className={styles.qrMetaWrap}>
                  <p className={styles.qrSessionTitle}>
                    {activeQrTarget?.kind === 'event'
                      ? activeQrTarget.title
                      : activeQrTarget
                      ? formatShortDate(activeQrTarget.date)
                      : 'Sunday'}
                  </p>
                  <p className={styles.qrTokenMono}>{activeQrTarget?.token}</p>
                  <p className={styles.qrMemberScanHint}>
                    Scan with phone · No login needed
                  </p>
                </div>
              </div>

              <div className={styles.scannerCol}>
                <div className={styles.memberQrActionsRow}>
                  <button
                    type="button"
                    disabled={!activeQrTarget}
                    onClick={() => setShowSelfCheckInPreview(true)}
                    className={styles.previewCheckInBtn}
                  >
                    <Smartphone className={styles.tabIcon} />
                    <span>Preview Member Check-In</span>
                  </button>

                  <button
                    type="button"
                    disabled={!activeCheckInUrl}
                    onClick={handleCopyCheckInLink}
                    className={styles.copyLinkBtn}
                  >
                    <Copy className={styles.tabIcon} />
                    <span>{copiedLink ? 'Link Copied' : 'Copy Check-In Link'}</span>
                  </button>
                </div>

                <form onSubmit={handleQrSubmit} className={styles.scannerForm}>
                  <div className={styles.inputIconWrap}>
                    <ScanLine className={styles.inputIcon} />
                    <input
                      type="text"
                      value={qrInput}
                      onChange={(e) => setQrInput(e.target.value)}
                      placeholder="Assist check-in by name or ID (e.g. SL-0001)..."
                      className={styles.scannerInput}
                    />
                  </div>
                  <button type="submit" className={styles.scannerSubmitBtn}>
                    Check In
                  </button>
                </form>

                <div className={styles.scannerOptionsRow}>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={checkInWholeFamily}
                      onChange={(e) => setCheckInWholeFamily(e.target.checked)}
                      className={styles.checkboxInput}
                    />
                    <span>Include family household</span>
                  </label>

                  <span className={styles.assistHint}>
                    For members without phones
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.manualFamilyStrip}>
              <select
                aria-label="Quick family check-in"
                value={selectedFamilyId}
                onChange={(e) => {
                  setSelectedFamilyId(e.target.value);
                  setPage(1);
                }}
                className={styles.manualFamilySelect}
              >
                <option value="">Filter by family household...</option>
                {familyOptions.map((fam) => (
                  <option key={fam.familyId} value={fam.familyId}>
                    {fam.familyName}
                  </option>
                ))}
              </select>

              <button
                type="button"
                disabled={!selectedFamilyId}
                onClick={handleCheckInSelectedFamily}
                className={styles.manualFamilyBtn}
              >
                Mark Family Present
              </button>
            </div>
          )}

          {scanFeedback && (
            <div className={styles.feedbackBanner(scanFeedback.ok)}>
              {scanFeedback.message}
            </div>
          )}
        </div>
      </div>

      {/* 3. Unified Attendance Roll Table */}
      <section className={styles.rollCard}>
        <div className={styles.rollToolbar}>
          <div className={styles.rollToolbarLeft}>
            <div className={styles.segmentedTrack}>
              <button
                type="button"
                onClick={() => {
                  setRollFilter('all');
                  setPage(1);
                }}
                className={styles.segmentedBtn(rollFilter === 'all')}
              >
                All ({activeMembers.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setRollFilter('present');
                  setPage(1);
                }}
                className={styles.segmentedBtn(rollFilter === 'present')}
              >
                Present ({presentCount})
              </button>
              <button
                type="button"
                onClick={() => {
                  setRollFilter('absent');
                  setPage(1);
                }}
                className={styles.segmentedBtn(rollFilter === 'absent')}
              >
                Absent ({activeMembers.length - presentCount})
              </button>
            </div>

            {paginatedMembers.length > 0 && (
              <button
                type="button"
                onClick={handleMarkPagePresent}
                className={styles.markVisibleBtn}
              >
                Mark Page Present
              </button>
            )}
          </div>

          <div className={styles.rollToolbarRight}>
            <select
              aria-label="Filter roll by family"
              value={selectedFamilyId}
              onChange={(e) => {
                setSelectedFamilyId(e.target.value);
                setPage(1);
              }}
              className={styles.rollFamilySelect}
            >
              <option value="">All Families</option>
              {familyOptions.map((fam) => (
                <option key={fam.familyId} value={fam.familyId}>
                  {fam.familyName}
                </option>
              ))}
            </select>

            <div className={styles.rollSearchWrap}>
              <Search className={styles.inputIcon} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search member or ID..."
                className={styles.rollSearchInput}
              />
            </div>
          </div>
        </div>

        {paginatedMembers.length === 0 ? (
          <div className={styles.emptyState}>
            <Users className={styles.emptyIcon} />
            <p className={styles.emptyText}>No members match this filter.</p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead className={styles.thead}>
                <tr className={styles.theadRow}>
                  <th className={styles.th}>ID</th>
                  <th className={styles.th}>Member</th>
                  <th className={styles.th}>Classification</th>
                  <th className={styles.th}>Status</th>
                  <th className={styles.thRight}>Check-In</th>
                </tr>
              </thead>
              <tbody className={styles.tbody}>
                {paginatedMembers.map((m) => {
                  const isPresent = presentSet.has(m.id);
                  return (
                    <tr key={m.id} className={styles.rollRow(isPresent)}>
                      <td className={styles.tdQr}>
                        <button
                          type="button"
                          onClick={() => onOpenMemberQr(m)}
                          className={styles.qrLinkBtn}
                          title="Open Member QR Pass"
                        >
                          <QrCode className={styles.tabIcon} />
                          <span>{m.qrCode}</span>
                        </button>
                      </td>
                      <td className={styles.tdMember}>
                        <div className={styles.memberName}>
                          {m.firstName} {m.lastName}
                        </div>
                        <div className={styles.memberFamilySub}>
                          {m.familyName}
                        </div>
                      </td>
                      <td className={styles.tdClass}>{m.membershipStatus}</td>
                      <td className={styles.tdStatus}>
                        <span className={styles.statusText(isPresent)}>
                          {isPresent ? 'Present' : 'Absent'}
                        </span>
                      </td>
                      <td className={styles.tdAction}>
                        <button
                          type="button"
                          onClick={() =>
                            activeQrTarget &&
                            toggleActiveAttendance([m.id], !isPresent)
                          }
                          className={styles.rowToggleBtn(isPresent)}
                        >
                          {isPresent && <Check className={styles.tabIcon} />}
                          <span>{isPresent ? 'Present' : 'Check In'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <PaginationBar
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredMembers.length}
          pageSize={pageSize}
          itemLabel="members"
          onPageChange={setPage}
          variant="footer"
        />
      </section>

      {/* Printable Session QR Poster Modal */}
      {showKioskPoster && activeQrTarget && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {churchName} ·{' '}
                {activeQrTarget.kind === 'event' ? 'Event QR' : 'Sunday QR'}
              </h3>
              <button
                type="button"
                onClick={() => setShowKioskPoster(false)}
                className={styles.modalCloseBtn}
                aria-label="Close QR poster"
              >
                <X className={styles.modalCloseIcon} />
              </button>
            </div>
            <p className={styles.modalServiceMeta}>
              {activeQrTarget.kind === 'event'
                ? `${activeQrTarget.title} · ${formatShortDate(activeQrTarget.date)}`
                : `${activeQrTarget.label} · ${formatShortDate(activeQrTarget.date)} · ${sundayServiceTime}`}
            </p>
            <div className={styles.modalQrFrame}>
              {activeCheckInUrl ? (
                <QRCodeSVG
                  value={activeCheckInUrl}
                  size={220}
                  level="M"
                  fgColor="#101B2E"
                />
              ) : (
                <p role={qrOriginError ? 'alert' : undefined}>
                  {qrOriginError || 'Preparing phone check-in QR...'}
                </p>
              )}
            </div>
            <p className={styles.modalTokenText}>
              Scan with phone camera (no login required) · {activeQrTarget.token}
            </p>
            <div className={styles.modalFooter}>
              <button
                type="button"
                onClick={() => setPendingRotateTarget(activeQrTarget)}
                className={styles.modalDoneBtn}
              >
                New QR
              </button>
              <button
                type="button"
                disabled={!activeCheckInUrl}
                onClick={() => window.print()}
                className={styles.modalPrintBtn}
              >
                <Printer className={styles.tabIcon} />
                <span>Print</span>
              </button>
              <button
                type="button"
                onClick={() => setShowKioskPoster(false)}
                className={styles.modalDoneBtn}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Member Self Check-In Preview Modal */}
      {showSelfCheckInPreview && activeQrTarget && (
        <SelfCheckInView
          kind={activeQrTarget.kind}
          sessionKey={
            activeQrTarget.kind === 'sunday'
              ? activeQrTarget.date
              : activeQrTarget.eventId
          }
          token={activeQrTarget.token}
          embedded
          onClose={() => setShowSelfCheckInPreview(false)}
          onCheckedIn={(memberIds) => {
            toggleActiveAttendance(memberIds, true);
          }}
        />
      )}

      <ConfirmActionModal
        open={pendingRotateTarget !== null}
        title="Generate New Session QR Code?"
        message="Are you sure you want to replace the current QR token for this check-in session?"
        itemLabel={
          pendingRotateTarget
            ? pendingRotateTarget.kind === 'sunday'
              ? `${formatShortDate(pendingRotateTarget.date)} · ${pendingRotateTarget.label} (${pendingRotateTarget.token})`
              : `${pendingRotateTarget.title} · ${formatShortDate(pendingRotateTarget.date)} (${pendingRotateTarget.token})`
            : undefined
        }
        detailNote="Any previously printed QR poster or shared check-in link for this session will stop working immediately."
        confirmLabel="Yes, Generate New QR"
        tone="warning"
        onCancel={() => setPendingRotateTarget(null)}
        onConfirm={() => {
          if (!pendingRotateTarget) return;
          onRotateSessionQr(
            pendingRotateTarget.kind,
            pendingRotateTarget.kind === 'sunday'
              ? pendingRotateTarget.date
              : pendingRotateTarget.eventId
          );
          setScanFeedback(null);
          setPendingRotateTarget(null);
        }}
      />
    </div>
  );
};
