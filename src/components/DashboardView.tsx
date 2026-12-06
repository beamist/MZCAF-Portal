import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Cake,
  Calendar,
  CalendarCheck2,
  CalendarDays,
  Check,
  Coins,
  MapPin,
  Plus,
  Send,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  ChurchEvent,
  EventCategory,
  Member,
  SundayService,
  TitheRecord,
} from '../types/church';
import {
  ConsecutiveAbsenceInfo,
  formatCurrency,
  formatMonthDay,
  formatShortDate,
  getAge,
  getBirthdaysForFilter,
  MONTH_NAMES,
  SHORT_MONTH_NAMES,
} from '../utils/churchHelpers';
import { REFERENCE_TODAY } from '../data/seedData';
import { MzcafLogo } from './ChurchMasthead';
import { PaginationBar } from './PaginationBar';
import { dashboardViewStyles as styles } from '../styles/DashboardView.styles';

interface DashboardBarPoint {
  label: string;
  subLabel?: string;
  value: number;
  date?: string;
}

const EVENT_CATEGORIES: EventCategory[] = [
  'Worship Service',
  'Fellowship',
  'Prayer Meeting',
  'Ministry & Outreach',
  'Leadership Meeting',
  'Celebration',
];

interface DashboardViewProps {
  members: Member[];
  services: SundayService[];
  tithes: TitheRecord[];
  events: ChurchEvent[];
  churchName?: string;
  leadPastor?: string;
  selectedYear: number;
  selectedMonth: number | 'all';
  onChangeYear: (year: number) => void;
  onChangeMonth: (month: number | 'all') => void;
  consecutiveAbsences: ConsecutiveAbsenceInfo[];
  absenceThreshold?: number;
  sentReminderMemberIds: Set<string>;
  sentBirthdayGreetingMemberIds: Set<string>;
  onSendAbsenceReminder: (info: ConsecutiveAbsenceInfo) => void;
  onSendBirthdayGreeting: (member: Member) => void;
  onAddEvent: (event: Omit<ChurchEvent, 'id'>) => void;
  onDeleteEvent: (eventId: string) => void;
  onNavigateToFamily: (familyName: string) => void;
  onNavigateToAttendance: (sundayDate?: string) => void;
  onNavigateToBirthdays: () => void;
  onOpenRegisterMember: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  members,
  services,
  tithes,
  events,
  churchName = 'Mount Zion Christian Alliance Fellowship',
  leadPastor = 'Ptr. Emmanuel Liong',
  selectedYear,
  selectedMonth,
  onChangeYear,
  onChangeMonth,
  consecutiveAbsences,
  absenceThreshold = 2,
  sentReminderMemberIds,
  sentBirthdayGreetingMemberIds,
  onSendAbsenceReminder,
  onSendBirthdayGreeting,
  onAddEvent,
  onDeleteEvent,
  onNavigateToFamily,
  onNavigateToAttendance,
  onNavigateToBirthdays,
  onOpenRegisterMember,
}) => {
  const [birthdayMode, setBirthdayMode] = useState<'weekly' | 'monthly'>('weekly');
  const [birthdayPage, setBirthdayPage] = useState(1);
  const [eventsPage, setEventsPage] = useState(1);
  const [absenceSearch, setAbsenceSearch] = useState('');
  const [absencePage, setAbsencePage] = useState(1);
  const pageSize = 5;
  const birthdayPageSize = 8;
  const [showAddEventForm, setShowAddEventForm] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventCategory, setEventCategory] = useState<EventCategory>('Worship Service');
  const [eventDate, setEventDate] = useState('2026-11-22');
  const [eventTime, setEventTime] = useState('9:00 AM');
  const [eventLocation, setEventLocation] = useState('MZCAF Main Sanctuary, BLISS Site');
  const [eventLead, setEventLead] = useState(leadPastor);
  const [eventNotes, setEventNotes] = useState('');

  const activeMembers = useMemo(
    () => members.filter((m) => m.status === 'Active'),
    [members]
  );
  const inactiveDeceased = useMemo(
    () => members.filter((m) => m.status === 'Inactive' && m.inactiveReason === 'Deceased').length,
    [members]
  );
  const inactiveTransferred = useMemo(
    () =>
      members.filter((m) => m.status === 'Inactive' && m.inactiveReason === 'Transferred')
        .length,
    [members]
  );

  // Completed services for the selected year/month
  const filteredCompletedServices = useMemo(() => {
    return services
      .filter((s) => {
        if (s.date > REFERENCE_TODAY && s.presentMemberIds.length === 0) return false;
        const [y, m] = s.date.split('-').map(Number);
        if (y !== selectedYear) return false;
        if (selectedMonth !== 'all' && m - 1 !== selectedMonth) return false;
        return true;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [services, selectedYear, selectedMonth]);

  const filteredTithes = useMemo(() => {
    return tithes.filter((t) => {
      const [y, m] = t.sundayDate.split('-').map(Number);
      if (y !== selectedYear) return false;
      if (selectedMonth !== 'all' && m - 1 !== selectedMonth) return false;
      return true;
    });
  }, [tithes, selectedYear, selectedMonth]);

  const totalCollection = useMemo(
    () => filteredTithes.reduce((sum, t) => sum + t.amount, 0),
    [filteredTithes]
  );

  const avgAttendance = useMemo(() => {
    if (filteredCompletedServices.length === 0) return 0;
    const sum = filteredCompletedServices.reduce(
      (acc, s) => acc + s.presentMemberIds.length,
      0
    );
    return Math.round(sum / filteredCompletedServices.length);
  }, [filteredCompletedServices]);

  const avgAttendanceRate =
    activeMembers.length > 0
      ? Math.round((avgAttendance / activeMembers.length) * 1000) / 10
      : 0;

  // Build chart data (per Sunday if single month selected, or per Month if "All Months")
  const attendanceChartData: DashboardBarPoint[] = useMemo(() => {
    if (selectedMonth !== 'all') {
      return filteredCompletedServices.map((s) => ({
        label: formatMonthDay(s.date),
        subLabel: s.serviceType,
        value: s.presentMemberIds.length,
        date: s.date,
      }));
    }
    return SHORT_MONTH_NAMES.map((mName, idx) => {
      const monthServices = filteredCompletedServices.filter(
        (s) => Number(s.date.split('-')[1]) - 1 === idx
      );
      const avg =
        monthServices.length > 0
          ? Math.round(
              monthServices.reduce((a, b) => a + b.presentMemberIds.length, 0) /
                monthServices.length
            )
          : 0;
      return {
        label: mName,
        subLabel: `${monthServices.length} Sundays`,
        value: avg,
      };
    });
  }, [filteredCompletedServices, selectedMonth]);

  const collectionChartData: DashboardBarPoint[] = useMemo(() => {
    if (selectedMonth !== 'all') {
      return filteredCompletedServices.map((s) => {
        const sundayTotal = filteredTithes
          .filter((t) => t.sundayDate === s.date)
          .reduce((acc, t) => acc + t.amount, 0);
        return {
          label: formatMonthDay(s.date),
          subLabel: `${filteredTithes.filter((t) => t.sundayDate === s.date).length} entries`,
          value: sundayTotal,
          date: s.date,
        };
      });
    }
    return SHORT_MONTH_NAMES.map((mName, idx) => {
      const monthTotal = filteredTithes
        .filter((t) => Number(t.sundayDate.split('-')[1]) - 1 === idx)
        .reduce((acc, t) => acc + t.amount, 0);
      return {
        label: mName,
        subLabel: `${selectedYear} total`,
        value: monthTotal,
      };
    });
  }, [filteredCompletedServices, filteredTithes, selectedMonth, selectedYear]);

  const maxAttendanceVal = useMemo(
    () => Math.max(1, ...attendanceChartData.map((d) => d.value)),
    [attendanceChartData]
  );

  const maxCollectionVal = useMemo(
    () => Math.max(1, ...collectionChartData.map((d) => d.value)),
    [collectionChartData]
  );

  // Birthdays
  const birthdayMonthIndex =
    selectedMonth === 'all' ? 10 : selectedMonth; // Nov default when All Months selected
  const birthdayList = useMemo(
    () =>
      getBirthdaysForFilter(
        members,
        birthdayMode,
        birthdayMonthIndex,
        REFERENCE_TODAY
      ),
    [members, birthdayMode, birthdayMonthIndex]
  );

  const birthdayTotalPages = Math.max(
    1,
    Math.ceil(birthdayList.length / birthdayPageSize)
  );
  const birthdayCurrentPage = Math.min(birthdayPage, birthdayTotalPages);
  const paginatedBirthdays = birthdayList.slice(
    (birthdayCurrentPage - 1) * birthdayPageSize,
    birthdayCurrentPage * birthdayPageSize
  );

  const filteredAbsenceAlerts = useMemo(() => {
    if (!absenceSearch.trim()) return consecutiveAbsences;
    const q = absenceSearch.toLowerCase();
    return consecutiveAbsences.filter(
      (a) =>
        `${a.member.firstName} ${a.member.lastName}`.toLowerCase().includes(q) ||
        a.member.familyName.toLowerCase().includes(q)
    );
  }, [consecutiveAbsences, absenceSearch]);

  const absenceTotalPages = Math.max(
    1,
    Math.ceil(filteredAbsenceAlerts.length / pageSize)
  );
  const absenceCurrentPage = Math.min(absencePage, absenceTotalPages);
  const paginatedAbsenceAlerts = filteredAbsenceAlerts.slice(
    (absenceCurrentPage - 1) * pageSize,
    absenceCurrentPage * pageSize
  );

  const upcomingEvents = useMemo(() => {
    return [...events]
      .filter((e) => e.date >= REFERENCE_TODAY)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [events]);

  const eventsTotalPages = Math.max(1, Math.ceil(upcomingEvents.length / pageSize));
  const eventsCurrentPage = Math.min(eventsPage, eventsTotalPages);
  const paginatedEvents = upcomingEvents.slice(
    (eventsCurrentPage - 1) * pageSize,
    eventsCurrentPage * pageSize
  );

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim() || !eventDate) return;
    onAddEvent({
      title: eventTitle.trim(),
      category: eventCategory,
      date: eventDate,
      time: eventTime.trim() || '9:00 AM',
      location: eventLocation.trim() || 'MZCAF Main Sanctuary',
      leadPerson: eventLead.trim() || leadPastor,
      notes: eventNotes.trim() || undefined,
    });
    setEventTitle('');
    setEventNotes('');
    setShowAddEventForm(false);
  };

  const latestCompletedService = useMemo(() => {
    const completed = services
      .filter((s) => s.date <= REFERENCE_TODAY || s.presentMemberIds.length > 0)
      .sort((a, b) => b.date.localeCompare(a.date));
    return completed[0] ?? null;
  }, [services]);

  const greetingMeta = useMemo(() => {
    const now = new Date();
    const hour = now.getHours();
    const greeting =
      hour < 12
        ? 'Magandang umaga!'
        : hour < 18
        ? 'Magandang hapon!'
        : 'Magandang gabi!';
    const formattedDate = new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }).format(now);
    return { greeting, formattedDate };
  }, []);

  const periodLabel =
    selectedMonth === 'all'
      ? `Full Year ${selectedYear}`
      : `${MONTH_NAMES[selectedMonth]} ${selectedYear}`;

  return (
    <div className={styles.page}>
      {/* MZCAF Sanctuary Welcome Hero Banner */}
      <section className={styles.heroSection}>
        {/* Right-Aligned MZCAF Emblem: Crisp & sharp with smooth left fade into navy */}
        <div className={styles.heroEmblemLayer} aria-hidden="true">
          <div
            className={styles.heroEmblemMaskBox}
            style={styles.heroEmblemMaskStyle}
          >
            <MzcafLogo variant="dark" className={styles.heroEmblemLogo} />
          </div>
        </div>

        {/* Seamless Left-to-Right Navy Scrim */}
        <div className={styles.heroScrim} aria-hidden="true" />

        {/* Subtle Top Gold Hairline Highlight */}
        <div className={styles.heroTopHighlight} aria-hidden="true" />

        <div className={styles.heroContentWrap}>
          <div className={styles.heroContentInner}>
            <p className={styles.heroGreeting}>
              {greetingMeta.greeting} {greetingMeta.formattedDate}
            </p>

            <h2 className={styles.heroTitle}>
              {churchName}
            </h2>

            <p className={styles.heroSubtitle}>
              {latestCompletedService
                ? `${latestCompletedService.presentMemberIds.length.toLocaleString()} people attended ${latestCompletedService.serviceType} on ${formatShortDate(latestCompletedService.date)}. Pastor: ${leadPastor}.`
                : `Welcome to the MZCAF Church Office portal. Pastor: ${leadPastor}.`}
            </p>

            <div className={styles.heroActions}>
              <button
                type="button"
                onClick={() => onNavigateToAttendance(latestCompletedService?.date)}
                className={styles.heroPrimaryBtn}
              >
                <CalendarCheck2 className={styles.heroPrimaryIcon} />
                <span>Take attendance</span>
              </button>

              <button
                type="button"
                onClick={onOpenRegisterMember}
                className={styles.heroSecondaryBtn}
              >
                <Plus className={styles.heroSecondaryIcon} />
                <span>Add member</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Workspace Filter Bar: Month & Year */}
      <div className={styles.filterBar}>
        <div>
          <p className={styles.periodLabel}>Reporting Period</p>
          <p className={styles.periodValue}>{periodLabel}</p>
        </div>

        <div className={styles.filterControls}>
          <div className={styles.filterField}>
            <label
              htmlFor="dash-month-select"
              className={styles.filterFieldLabel}
            >
              Month
            </label>
            <select
              id="dash-month-select"
              value={selectedMonth}
              onChange={(e) =>
                onChangeMonth(
                  e.target.value === 'all' ? 'all' : Number(e.target.value)
                )
              }
              className={styles.filterSelect}
            >
              <option value="all">All Months</option>
              {MONTH_NAMES.map((m, idx) => (
                <option key={m} value={idx}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterField}>
            <label
              htmlFor="dash-year-select"
              className={styles.filterFieldLabel}
            >
              Year
            </label>
            <select
              id="dash-year-select"
              value={selectedYear}
              onChange={(e) => onChangeYear(Number(e.target.value))}
              className={styles.filterSelectMono}
            >
              <option value={2026}>2026</option>
              <option value={2025}>2025</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4-Column KPI Summary Strip (Rich visual contrast, zero pill clutter) */}
      <div className={styles.kpiGrid}>
        <div className={styles.kpiCardNavy}>
          <div className={styles.kpiHeader}>
            <p className={styles.kpiLabel}>Active Congregation</p>
            <div className={styles.kpiIconBoxNavy}>
              <Users className={styles.kpiIcon} />
            </div>
          </div>
          <p className={styles.kpiValueNavy}>
            {activeMembers.length.toLocaleString()}
          </p>
          <p className={styles.kpiSubMuted}>
            {members.length.toLocaleString()} total · {inactiveDeceased} Deceased ·{' '}
            {inactiveTransferred} Transferred
          </p>
        </div>

        <div className={styles.kpiCardBlue}>
          <div className={styles.kpiHeader}>
            <p className={styles.kpiLabel}>
              Avg Sunday Attendance
            </p>
            <div className={styles.kpiIconBoxBlue}>
              <CalendarCheck2 className={styles.kpiIcon} />
            </div>
          </div>
          <p className={styles.kpiValueNavy}>
            {avgAttendance.toLocaleString()}
          </p>
          <p className={styles.kpiSubBlue}>
            {avgAttendanceRate}% of active roster · {filteredCompletedServices.length} Sundays
          </p>
        </div>

        <div className={styles.kpiCardGold}>
          <div className={styles.kpiHeader}>
            <p className={styles.kpiLabel}>
              Giving & Collection
            </p>
            <div className={styles.kpiIconBoxAmber}>
              <Coins className={styles.kpiIcon} />
            </div>
          </div>
          <p className={styles.kpiValueMono}>
            {formatCurrency(totalCollection)}
          </p>
          <p className={styles.kpiSubMuted}>
            {filteredTithes.length.toLocaleString()} giving entries · {periodLabel}
          </p>
        </div>

        <div className={styles.kpiCardAmber}>
          <div className={styles.kpiHeader}>
            <p className={styles.kpiLabel}>
              2+ Sundays Consecutive Absent
            </p>
            <div className={styles.kpiIconBoxAmber}>
              <AlertTriangle className={styles.kpiIcon} />
            </div>
          </div>
          <p className={styles.kpiValueAmber}>
            {consecutiveAbsences.length}
          </p>
          <p className={styles.kpiSubSlate}>
            Active members flagged for pastoral follow-up
          </p>
        </div>
      </div>

      {/* Attendance & Collection Horizontal Progress Graphs */}
      <div className={styles.chartsGrid}>
        {/* Attendance Graph */}
        <section className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div>
              <h2 className={styles.chartTitle}>
                Sunday Attendance Trend
              </h2>
              <p className={styles.chartSubtitle}>
                {selectedMonth === 'all'
                  ? `Monthly average headcount · ${selectedYear}`
                  : `Every Sunday headcount · ${MONTH_NAMES[selectedMonth]} ${selectedYear}`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateToAttendance()}
              className={styles.chartActionLink}
            >
              <span>Open Roll</span>
              <ArrowUpRight className={styles.chartActionIcon} />
            </button>
          </div>

          {attendanceChartData.length === 0 ||
          attendanceChartData.every((d) => d.value === 0) ? (
            <div className={styles.chartEmptyBox}>
              <Calendar className={styles.chartEmptyIcon} />
              <p className={styles.chartEmptyTitle}>
                No attendance logged yet for {periodLabel}
              </p>
              <p className={styles.chartEmptySub}>
                Select a completed month or record Sunday check-ins.
              </p>
            </div>
          ) : (
            <div className={styles.barList(attendanceChartData.length > 6)}>
              {attendanceChartData.map((pt) => {
                const pctOfMax =
                  pt.value > 0
                    ? Math.max((pt.value / maxAttendanceVal) * 100, 6)
                    : 0;
                const rate =
                  activeMembers.length > 0
                    ? Math.round((pt.value / activeMembers.length) * 100)
                    : 0;

                const rowContent = (
                  <>
                    <span className={styles.barLabel}>
                      {pt.label}
                    </span>

                    <div className={styles.barTrack}>
                      {pt.value > 0 ? (
                        <div
                          className={styles.barFillNavy}
                          style={styles.barFillStyle(pctOfMax)}
                        />
                      ) : (
                        <div className={styles.barEmptyNavy} />
                      )}
                    </div>

                    <span className={styles.barStatText}>
                      <span className={styles.barStatStrong}>
                        {pt.value.toLocaleString()}
                      </span>{' '}
                      <span className={styles.barStatMuted}>({rate}%)</span>
                    </span>
                  </>
                );

                return pt.date ? (
                  <button
                    key={pt.label}
                    type="button"
                    onClick={() => onNavigateToAttendance(pt.date)}
                    title={`${pt.label}${pt.subLabel ? ` · ${pt.subLabel}` : ''}: ${pt.value} attendees (${rate}%)`}
                    className={styles.barButtonRow}
                  >
                    {rowContent}
                  </button>
                ) : (
                  <div
                    key={pt.label}
                    title={`${pt.label}${pt.subLabel ? ` · ${pt.subLabel}` : ''}: ${pt.value} avg attendees (${rate}%)`}
                    className={styles.barStaticRow}
                  >
                    {rowContent}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Collection Graph */}
        <section className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div>
              <h2 className={styles.chartTitle}>
                Weekly Giving & Collection
              </h2>
              <p className={styles.chartSubtitle}>
                {selectedMonth === 'all'
                  ? `Monthly offering totals · ${selectedYear}`
                  : `Sunday giving totals · ${MONTH_NAMES[selectedMonth]} ${selectedYear}`}
              </p>
            </div>
            <span className={styles.chartTotalBadge}>
              {formatCurrency(totalCollection)} total
            </span>
          </div>

          {collectionChartData.length === 0 ||
          collectionChartData.every((d) => d.value === 0) ? (
            <div className={styles.chartEmptyBox}>
              <p className={styles.chartEmptyTitle}>
                No giving records logged for {periodLabel}
              </p>
              <p className={styles.chartEmptySub}>
                Weekly offerings added in Giving Records will chart automatically.
              </p>
            </div>
          ) : (
            <div className={styles.barList(collectionChartData.length > 6)}>
              {collectionChartData.map((pt) => {
                const pctOfMax =
                  pt.value > 0
                    ? Math.max((pt.value / maxCollectionVal) * 100, 6)
                    : 0;
                const formattedPeso = `₱${pt.value.toLocaleString('en-PH', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`;

                return (
                  <div
                    key={pt.label}
                    title={`${pt.label}${pt.subLabel ? ` · ${pt.subLabel}` : ''}: ${formattedPeso}`}
                    className={styles.barStaticRow}
                  >
                    <span className={styles.barLabel}>
                      {pt.label}
                    </span>

                    <div className={styles.barTrack}>
                      {pt.value > 0 ? (
                        <div
                          className={styles.barFillGold}
                          style={styles.barFillStyle(pctOfMax)}
                        />
                      ) : (
                        <div className={styles.barEmptyGold} />
                      )}
                    </div>

                    <span className={styles.barStatPeso}>
                      {formattedPeso}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Side-by-Side Row: Birthdays + Upcoming Events */}
      <div className={styles.middleGrid}>
        {/* Birthdays Panel (Monthly / Weekly Toggle) */}
        <section className={styles.birthdaysPanel}>
          <div className={styles.panelHeaderMuted}>
            <div className={styles.panelTitleBar}>
              <div className={styles.panelTitleGroup}>
                <Cake className={styles.panelTitleIcon} />
                <h2 className={styles.panelTitle}>
                  Birthdays
                </h2>
              </div>
              <button
                type="button"
                onClick={onNavigateToBirthdays}
                className={styles.chartActionLink}
              >
                <span>All Birthdays ({birthdayList.length})</span>
                <ArrowUpRight className={styles.chartActionIcon} />
              </button>
            </div>

            <div className={styles.birthdaySegmented}>
              <button
                type="button"
                onClick={() => {
                  setBirthdayMode('weekly');
                  setBirthdayPage(1);
                }}
                className={styles.birthdayTabBtn(birthdayMode === 'weekly')}
              >
                This Week
              </button>
              <button
                type="button"
                onClick={() => {
                  setBirthdayMode('monthly');
                  setBirthdayPage(1);
                }}
                className={styles.birthdayTabBtn(birthdayMode === 'monthly')}
              >
                {MONTH_NAMES[birthdayMonthIndex]}
              </button>
            </div>
          </div>

          <div className={styles.birthdayList}>
            {paginatedBirthdays.length === 0 ? (
              <div className={styles.birthdayEmpty}>
                No active member birthdays in this period.
              </div>
            ) : (
              paginatedBirthdays.map((m) => {
                const age = getAge(m.birthday, selectedYear);
                const alreadySent = sentBirthdayGreetingMemberIds.has(m.id);
                return (
                  <div
                    key={m.id}
                    className={styles.birthdayRow(paginatedBirthdays.length >= 6)}
                  >
                    <div className={styles.birthdayInfo}>
                      <p className={styles.birthdayName}>
                        {m.firstName} {m.lastName}
                      </p>
                      <p className={styles.birthdayMeta}>
                        {formatMonthDay(m.birthday)} · Turning {age} · {m.familyName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSendBirthdayGreeting(m)}
                      disabled={alreadySent}
                      className={styles.birthdayRemindBtn}
                    >
                      {alreadySent ? 'Sent' : 'Remind'}
                    </button>
                  </div>
                );
              })
            )}
          </div>

          <PaginationBar
            currentPage={birthdayCurrentPage}
            totalPages={birthdayTotalPages}
            totalItems={birthdayList.length}
            pageSize={birthdayPageSize}
            itemLabel="celebrants"
            onPageChange={setBirthdayPage}
            variant="compact"
          />
        </section>

        {/* Upcoming Events Section */}
        <section className={styles.eventsPanel}>
          <div className={styles.eventsHeader}>
            <div className={styles.eventsTitleGroup}>
              <CalendarDays className={styles.panelTitleIcon} />
              <div>
                <h2 className={styles.panelTitle}>
                  Upcoming Events
                </h2>
                <p className={styles.eventsSub}>
                  Scheduled worship services, fellowships, prayer meetings, and outreach activities.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAddEventForm((prev) => !prev)}
              className={styles.addEventBtn}
            >
              {showAddEventForm ? (
                <>
                  <X className={styles.addEventBtnIcon} />
                  <span>Close Form</span>
                </>
              ) : (
                <>
                  <Plus className={styles.addEventBtnIcon} />
                  <span>Add Event</span>
                </>
              )}
            </button>
          </div>

          {showAddEventForm && (
            <form onSubmit={handleCreateEvent} className={styles.eventForm}>
              <div className={styles.eventFormGrid}>
                <div className={styles.eventTitleCol}>
                  <label className={styles.formLabel}>
                    Event Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    placeholder="e.g., Sunday Praise & Thanksgiving Service"
                    className={styles.formInput}
                  />
                </div>
                <div>
                  <label className={styles.formLabel}>
                    Category
                  </label>
                  <select
                    value={eventCategory}
                    onChange={(e) => setEventCategory(e.target.value as EventCategory)}
                    className={styles.formInput}
                  >
                    {EVENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={styles.formLabel}>
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className={styles.formInputMono}
                  />
                </div>
                <div>
                  <label className={styles.formLabel}>
                    Time
                  </label>
                  <input
                    type="text"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    placeholder="9:00 AM"
                    className={styles.formInput}
                  />
                </div>
                <div>
                  <label className={styles.formLabel}>
                    Location
                  </label>
                  <input
                    type="text"
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    placeholder="MZCAF Main Sanctuary"
                    className={styles.formInput}
                  />
                </div>
                <div>
                  <label className={styles.formLabel}>
                    Coordinator / Lead
                  </label>
                  <input
                    type="text"
                    value={eventLead}
                    onChange={(e) => setEventLead(e.target.value)}
                    placeholder="Pastor / Ministry Head"
                    className={styles.formInput}
                  />
                </div>
                <div className={styles.eventNotesCol}>
                  <label className={styles.formLabel}>
                    Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={eventNotes}
                    onChange={(e) => setEventNotes(e.target.value)}
                    placeholder="Short reminder or agenda..."
                    className={styles.formInput}
                  />
                </div>
              </div>
              <div className={styles.formActions}>
                <button
                  type="button"
                  onClick={() => setShowAddEventForm(false)}
                  className={styles.formCancelBtn}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.formSaveBtn}>
                  Save Event
                </button>
              </div>
            </form>
          )}

          {upcomingEvents.length === 0 ? (
            <div className={styles.eventsEmpty}>
              <CalendarDays className={styles.eventsEmptyIcon} />
              <p className={styles.chartEmptyTitle}>
                No upcoming church events scheduled
              </p>
              <p className={styles.chartEmptySub}>
                Click Add Event to schedule a worship service, fellowship, or ministry gathering.
              </p>
            </div>
          ) : (
            <>
              <div className={styles.tableScroll}>
                <table className={styles.table}>
                  <thead className={styles.thead}>
                    <tr className={styles.thRow}>
                      <th className={styles.thCell}>Date &amp; Time</th>
                      <th className={styles.thCell}>Event &amp; Coordinator</th>
                      <th className={styles.thCell}>Category</th>
                      <th className={styles.thCell}>Location</th>
                      <th className={styles.thCellRight}>Action</th>
                    </tr>
                  </thead>
                  <tbody className={styles.tbody}>
                    {paginatedEvents.map((ev) => (
                      <tr key={ev.id} className={styles.tr}>
                        <td className={styles.tdDate}>
                          <div className={styles.eventDateText}>
                            {formatShortDate(ev.date)}
                          </div>
                          <div className={styles.eventTimeText}>
                            {ev.time}
                          </div>
                        </td>
                        <td className={styles.tdTop}>
                          <div className={styles.eventTitleText}>{ev.title}</div>
                          <div className={styles.eventMetaText}>
                            Lead: {ev.leadPerson}
                            {ev.notes ? ` · ${ev.notes}` : ''}
                          </div>
                        </td>
                        <td className={styles.tdCategory}>
                          <span className={styles.eventCategoryText(ev.category)}>
                            {ev.category}
                          </span>
                        </td>
                        <td className={styles.tdLocation}>
                          <span className={styles.locationInner}>
                            <MapPin className={styles.locationIcon} />
                            <span>{ev.location}</span>
                          </span>
                        </td>
                        <td className={styles.tdActionRight}>
                          <button
                            type="button"
                            onClick={() => onDeleteEvent(ev.id)}
                            aria-label={`Remove ${ev.title}`}
                            title="Remove event"
                            className={styles.deleteEventBtn}
                          >
                            <Trash2 className={styles.deleteEventIcon} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <PaginationBar
                currentPage={eventsCurrentPage}
                totalPages={eventsTotalPages}
                totalItems={upcomingEvents.length}
                pageSize={pageSize}
                itemLabel="events"
                onPageChange={setEventsPage}
                variant="compact"
              />
            </>
          )}
        </section>
      </div>

      {/* Bottom Full-Width Section: 2+ Consecutive Sundays Absent · Follow-Up Queue */}
      <section className={styles.absenceSection}>
        <div className={styles.absenceHeader}>
          <div className={styles.absenceTitleGroup}>
            <AlertTriangle className={styles.absenceTitleIcon} />
            <div>
              <h2 className={styles.panelTitle}>
                {absenceThreshold}+ Consecutive Sundays Absent · Follow-Up Queue
              </h2>
              <p className={styles.eventsSub}>
                Active members who missed at least {absenceThreshold} consecutive Sunday services automatically surface here.
              </p>
            </div>
          </div>
          <input
            type="search"
            value={absenceSearch}
            onChange={(e) => {
              setAbsenceSearch(e.target.value);
              setAbsencePage(1);
            }}
            placeholder="Filter absent member or family..."
            className={styles.absenceSearchInput}
          />
        </div>

        {paginatedAbsenceAlerts.length === 0 ? (
          <div className={styles.absenceEmptyBox}>
            <Users className={styles.absenceEmptyIcon} />
            <p className={styles.chartEmptyTitle}>
              No members match your filter in the {absenceThreshold}+ Sunday absence queue.
            </p>
          </div>
        ) : (
          <div className={styles.tableScrollPlain}>
            <table className={styles.table}>
              <thead className={styles.thead}>
                <tr className={styles.thRow}>
                  <th className={styles.thCell}>Member</th>
                  <th className={styles.thCell}>Family</th>
                  <th className={styles.thCell}>Missed Streak</th>
                  <th className={styles.thCell}>Last Attended</th>
                  <th className={styles.thCellRight}>Follow-Up</th>
                </tr>
              </thead>
              <tbody className={styles.tbody}>
                {paginatedAbsenceAlerts.map((info) => {
                  const alreadySent = sentReminderMemberIds.has(info.member.id);
                  return (
                    <tr key={info.member.id} className={styles.tr}>
                      <td className={styles.tdMember}>
                        <div className={styles.absenceMemberName}>
                          {info.member.firstName} {info.member.lastName}
                        </div>
                        <div className={styles.absenceMemberPhone}>
                          {info.member.phone}
                        </div>
                      </td>
                      <td className={styles.tdMember}>
                        <button
                          type="button"
                          onClick={() => onNavigateToFamily(info.member.familyName)}
                          className={styles.familyLinkBtn}
                        >
                          {info.member.familyName}
                        </button>
                      </td>
                      <td className={styles.tdMember}>
                        <span className={styles.streakText(info.consecutiveSundays)}>
                          {info.consecutiveSundays} consecutive Sundays
                        </span>
                      </td>
                      <td className={styles.tdLastAttended}>
                        {info.lastAttendedDate
                          ? formatShortDate(info.lastAttendedDate)
                          : 'No recent log'}
                      </td>
                      <td className={styles.tdFollowUpRight}>
                        <button
                          type="button"
                          onClick={() => onSendAbsenceReminder(info)}
                          disabled={alreadySent}
                          className={styles.reminderBtn(alreadySent)}
                        >
                          {alreadySent ? (
                            <>
                              <Check className={styles.reminderIcon} />
                              <span>Reminder Sent</span>
                            </>
                          ) : (
                            <>
                              <Send className={styles.reminderIcon} />
                              <span>Send Reminder</span>
                            </>
                          )}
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
          currentPage={absenceCurrentPage}
          totalPages={absenceTotalPages}
          totalItems={filteredAbsenceAlerts.length}
          pageSize={pageSize}
          itemLabel="members"
          onPageChange={setAbsencePage}
          variant="footer"
        />
      </section>
    </div>
  );
};
