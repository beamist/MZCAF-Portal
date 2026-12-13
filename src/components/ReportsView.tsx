import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpenCheck,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Coins,
  Download,
  Eye,
  FileBarChart2,
  FileSpreadsheet,
  FileText,
  Layers,
  LayoutDashboard,
  Printer,
  QrCode,
  Receipt,
  Search,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  ChurchEvent,
  ChurchGroup,
  ChurchSettings,
  EventTransactionType,
  GroupCategory,
  Member,
  SundayService,
  TitheRecord,
} from '../types/church';
import {
  ConsecutiveAbsenceInfo,
  formatCurrency,
  formatMonthDay,
  formatServiceDuration,
  formatShortDate,
  MONTH_NAMES,
  SHORT_MONTH_NAMES,
} from '../utils/churchHelpers';
import { REFERENCE_TODAY } from '../data/seedData';
import {
  buildAttendanceWorkbookSpec,
  buildBirthdaysWorkbookSpec,
  buildEventsFinanceWorkbookSpec,
  buildFamiliesWorkbookSpec,
  buildGroupsWorkbookSpec,
  buildMasterWorkbookSpec,
  buildMembersWorkbookSpec,
  buildTithesWorkbookSpec,
  filterEventsFinance,
  WorkbookExportSpec,
} from '../utils/excelExport';
import { PaginationBar } from './PaginationBar';
import { ReportPreviewModal } from './ReportPreviewModal';
import {
  AttendanceAreaChart,
  AttendanceComparisonChart,
  ClassificationColumnChart,
  DonutRingChart,
  EventsGroupedBarChart,
  GivingColumnChart,
  RadialReachGauge,
  RoleLollipopChart,
} from './ReportCharts';
import { reportsViewStyles as styles } from '../styles/ReportsView.styles';

interface ReportsViewProps {
  members: Member[];
  services: SundayService[];
  tithes: TitheRecord[];
  groups: ChurchGroup[];
  events: ChurchEvent[];
  consecutiveAbsences: ConsecutiveAbsenceInfo[];
  settings: ChurchSettings;
  selectedYear: number;
  selectedMonth: number | 'all';
  onChangeYear: (year: number) => void;
  onChangeMonth: (month: number | 'all') => void;
}

type ReportCategory =
  | 'overview'
  | 'attendance'
  | 'members'
  | 'tenures'
  | 'groups'
  | 'tithes'
  | 'events';

const REPORT_TABS: {
  id: ReportCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Executive Summary', icon: LayoutDashboard },
  { id: 'attendance', label: 'Attendance', icon: QrCode },
  { id: 'members', label: 'Members & Families', icon: Users },
  { id: 'tenures', label: 'Service Tenures', icon: Award },
  { id: 'groups', label: 'Groups & Ministries', icon: Layers },
  { id: 'tithes', label: 'Giving Records', icon: BookOpenCheck },
  { id: 'events', label: 'Events Finance', icon: CalendarClock },
];

export const ReportsView: React.FC<ReportsViewProps> = ({
  members,
  services,
  tithes,
  groups,
  events,
  consecutiveAbsences,
  settings,
  selectedYear,
  selectedMonth,
  onChangeYear,
  onChangeMonth,
}) => {
  const [activeReport, setActiveReport] = useState<ReportCategory>('overview');
  const [memberScope, setMemberScope] = useState<'all' | 'Active' | 'Inactive'>('all');
  const [groupCategoryFilter, setGroupCategoryFilter] = useState<'all' | GroupCategory>('all');
  const [tableSearch, setTableSearch] = useState('');
  const [lastExported, setLastExported] = useState<string | null>(null);
  const [previewSpec, setPreviewSpec] = useState<WorkbookExportSpec | null>(null);
  const [previewMode, setPreviewMode] = useState<'none' | 'static' | 'events' | 'attendance'>('none');
  const [attendanceDayFilter, setAttendanceDayFilter] = useState<string>('all');
  const [attendancePresenceFilter, setAttendancePresenceFilter] = useState<'all' | 'Present' | 'Absent'>('all');
  const [eventStatusFilter, setEventStatusFilter] = useState<'Upcoming' | 'Completed' | 'all'>('Upcoming');
  const [eventDayFilter, setEventDayFilter] = useState<string>('all');
  const [eventIdFilter, setEventIdFilter] = useState<string>('all');
  const [eventTxTypeFilter, setEventTxTypeFilter] = useState<'all' | EventTransactionType>('all');
  const [attendancePage, setAttendancePage] = useState(1);
  const [membersPage, setMembersPage] = useState(1);
  const [tenuresPage, setTenuresPage] = useState(1);
  const [groupsPage, setGroupsPage] = useState(1);
  const [tithesPage, setTithesPage] = useState(1);
  const [eventFinancePage, setEventFinancePage] = useState(1);
  const pageSize = 10;

  const periodLabel =
    selectedMonth === 'all'
      ? `Full Year ${selectedYear}`
      : `${MONTH_NAMES[selectedMonth]} ${selectedYear}`;

  const activeMembersCount = useMemo(
    () => members.filter((m) => m.status === 'Active').length,
    [members]
  );

  const filteredServices = useMemo(() => {
    return services
      .filter((s) => {
        if (s.presentMemberIds.length === 0 && s.date > REFERENCE_TODAY) return false;
        const [y, m] = s.date.split('-').map(Number);
        if (y !== selectedYear) return false;
        if (selectedMonth !== 'all' && m - 1 !== selectedMonth) return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [services, selectedYear, selectedMonth]);

  const filteredTithes = useMemo(() => {
    return tithes
      .filter((t) => {
        const [y, m] = t.sundayDate.split('-').map(Number);
        if (y !== selectedYear) return false;
        if (selectedMonth !== 'all' && m - 1 !== selectedMonth) return false;
        return true;
      })
      .sort((a, b) => b.sundayDate.localeCompare(a.sundayDate));
  }, [tithes, selectedYear, selectedMonth]);

  const scopedMembers = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    return members.filter((m) => {
      if (memberScope !== 'all' && m.status !== memberScope) return false;
      if (!q) return true;
      return (
        `${m.firstName} ${m.lastName}`.toLowerCase().includes(q) ||
        m.familyName.toLowerCase().includes(q) ||
        m.qrCode.toLowerCase().includes(q) ||
        m.membershipStatus.toLowerCase().includes(q)
      );
    });
  }, [members, memberScope, tableSearch]);

  const leadershipTenures = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    return members
      .filter(
        (m) =>
          m.position !== 'Congregation Member' ||
          (m.serviceHistory && m.serviceHistory.length > 0) ||
          Boolean(m.serviceEndDate)
      )
      .filter((m) => {
        if (!q) return true;
        return (
          `${m.firstName} ${m.lastName}`.toLowerCase().includes(q) ||
          m.position.toLowerCase().includes(q) ||
          (m.replacedBy || '').toLowerCase().includes(q)
        );
      });
  }, [members, tableSearch]);

  // Financial breakdown by category
  const tithesByCategory = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    for (const t of filteredTithes) {
      const prev = map.get(t.category) || { count: 0, total: 0 };
      map.set(t.category, {
        count: prev.count + 1,
        total: prev.total + t.amount,
      });
    }
    return Array.from(map.entries())
      .map(([category, stats]) => ({
        category,
        ...stats,
      }))
      .sort((a, b) => b.total - a.total);
  }, [filteredTithes]);

  const totalTithesAmount = useMemo(
    () => filteredTithes.reduce((sum, t) => sum + t.amount, 0),
    [filteredTithes]
  );

  const attendanceTotalPages = Math.max(
    1,
    Math.ceil(filteredServices.length / pageSize)
  );
  const attendanceCurrentPage = Math.min(attendancePage, attendanceTotalPages);
  const paginatedServices = filteredServices.slice(
    (attendanceCurrentPage - 1) * pageSize,
    attendanceCurrentPage * pageSize
  );

  const membersTotalPages = Math.max(
    1,
    Math.ceil(scopedMembers.length / pageSize)
  );
  const membersCurrentPage = Math.min(membersPage, membersTotalPages);
  const paginatedMembers = scopedMembers.slice(
    (membersCurrentPage - 1) * pageSize,
    membersCurrentPage * pageSize
  );

  const tenuresTotalPages = Math.max(
    1,
    Math.ceil(leadershipTenures.length / pageSize)
  );
  const tenuresCurrentPage = Math.min(tenuresPage, tenuresTotalPages);
  const paginatedTenures = leadershipTenures.slice(
    (tenuresCurrentPage - 1) * pageSize,
    tenuresCurrentPage * pageSize
  );

  const groupsTotalPages = Math.max(1, Math.ceil(groups.length / pageSize));
  const groupsCurrentPage = Math.min(groupsPage, groupsTotalPages);
  const paginatedGroups = groups.slice(
    (groupsCurrentPage - 1) * pageSize,
    groupsCurrentPage * pageSize
  );

  const tithesTotalPages = Math.max(
    1,
    Math.ceil(tithesByCategory.length / pageSize)
  );
  const tithesCurrentPage = Math.min(tithesPage, tithesTotalPages);
  const paginatedTithesByCategory = tithesByCategory.slice(
    (tithesCurrentPage - 1) * pageSize,
    tithesCurrentPage * pageSize
  );

  const avgSundayAttendance = useMemo(() => {
    if (filteredServices.length === 0) return 0;
    const sum = filteredServices.reduce((acc, s) => acc + s.presentMemberIds.length, 0);
    return Math.round(sum / filteredServices.length);
  }, [filteredServices]);

  const avgAttendanceRate =
    activeMembersCount > 0
      ? Math.round((avgSundayAttendance / activeMembersCount) * 1000) / 10
      : 0;

  const peakSundayService = useMemo(() => {
    let best: SundayService | null = null;
    for (const srv of filteredServices) {
      if (!best || srv.presentMemberIds.length > best.presentMemberIds.length) {
        best = srv;
      }
    }
    return best;
  }, [filteredServices]);

  // Horizontal Bar Series: Attendance Trend
  const attendanceBarSeries = useMemo(() => {
    const ascServices = [...filteredServices].sort((a, b) =>
      a.date.localeCompare(b.date)
    );
    if (selectedMonth !== 'all') {
      return ascServices.map((s) => {
        const count = s.presentMemberIds.length;
        const pct =
          activeMembersCount > 0
            ? Math.round((count / activeMembersCount) * 100)
            : 0;
        return {
          key: s.date,
          label: formatMonthDay(s.date),
          subLabel: s.serviceType,
          value: count,
          pct,
        };
      });
    }
    return SHORT_MONTH_NAMES.map((mName, mIdx) => {
      const monthSrvs = services.filter((s) => {
        if (s.date > REFERENCE_TODAY && s.presentMemberIds.length === 0) return false;
        const [y, m] = s.date.split('-').map(Number);
        return y === selectedYear && m - 1 === mIdx;
      });
      const avg =
        monthSrvs.length > 0
          ? Math.round(
              monthSrvs.reduce((acc, s) => acc + s.presentMemberIds.length, 0) /
                monthSrvs.length
            )
          : 0;
      const pct =
        activeMembersCount > 0 ? Math.round((avg / activeMembersCount) * 100) : 0;
      return {
        key: mName,
        label: mName,
        subLabel:
          monthSrvs.length > 0
            ? `${monthSrvs.length} Sundays avg`
            : 'No completed services',
        value: avg,
        pct,
      };
    });
  }, [filteredServices, services, selectedYear, selectedMonth, activeMembersCount]);

  // Horizontal Bar Series: Giving Trend
  const tithesBarSeries = useMemo(() => {
    if (selectedMonth !== 'all') {
      const ascServices = [...filteredServices].sort((a, b) =>
        a.date.localeCompare(b.date)
      );
      return ascServices.map((s) => {
        const sum = filteredTithes
          .filter((t) => t.sundayDate === s.date)
          .reduce((acc, t) => acc + t.amount, 0);
        return {
          key: s.date,
          label: formatMonthDay(s.date),
          subLabel: s.serviceType,
          value: sum,
        };
      });
    }
    return SHORT_MONTH_NAMES.map((mName, mIdx) => {
      const sum = tithes
        .filter((t) => {
          const [y, m] = t.sundayDate.split('-').map(Number);
          return y === selectedYear && m - 1 === mIdx;
        })
        .reduce((acc, t) => acc + t.amount, 0);
      return {
        key: mName,
        label: mName,
        subLabel: `${MONTH_NAMES[mIdx]}`,
        value: sum,
      };
    });
  }, [filteredServices, filteredTithes, tithes, selectedYear, selectedMonth]);

  // Membership Classification breakdown
  const membershipBreakdown = useMemo(() => {
    const order = [
      'Baptized Member',
      'Regular Attendee',
      'Youth / Young Adult',
      'Sunday School',
      'Newcomer',
    ];
    return order.map((cls) => ({
      label: cls,
      count: scopedMembers.filter((m) => m.membershipStatus === cls).length,
    }));
  }, [scopedMembers]);

  const statusBreakdown = useMemo(() => {
    const active = members.filter((m) => m.status === 'Active').length;
    const deceased = members.filter(
      (m) => m.status === 'Inactive' && m.inactiveReason === 'Deceased'
    ).length;
    const transferred = members.filter(
      (m) => m.status === 'Inactive' && m.inactiveReason !== 'Deceased'
    ).length;
    const families = new Set(members.map((m) => m.familyId)).size;
    return {
      active,
      deceased,
      transferred,
      families,
      total: Math.max(1, members.length),
    };
  }, [members]);

  // Tenures stats & role breakdown
  const tenureStats = useMemo(() => {
    const allTenures = members.filter(
      (m) =>
        m.position !== 'Congregation Member' ||
        (m.serviceHistory && m.serviceHistory.length > 0) ||
        Boolean(m.serviceEndDate)
    );
    let serving = 0;
    let completed = 0;
    let pastorsElders = 0;
    const counts = new Map<string, number>();

    for (const m of allTenures) {
      if (m.serviceEndDate) completed += 1;
      else serving += 1;
      if (['Senior Pastor', 'Associate Pastor', 'Elder'].includes(m.position)) {
        pastorsElders += 1;
      }
      counts.set(m.position, (counts.get(m.position) || 0) + 1);
    }

    const roleBars = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([role, count]) => ({ role, count }));

    return {
      total: allTenures.length,
      serving,
      completed,
      pastorsElders,
      roleBars,
    };
  }, [members]);

  // Groups stats
  const groupStats = useMemo(() => {
    const uniqueIds = new Set<string>();
    let totalEnrollments = 0;
    let maxGroupSize = 1;
    for (const g of groups) {
      totalEnrollments += g.memberIds.length;
      if (g.memberIds.length > maxGroupSize) maxGroupSize = g.memberIds.length;
      for (const id of g.memberIds) uniqueIds.add(id);
    }
    return {
      totalGroups: groups.length,
      totalEnrollments,
      uniqueConnected: uniqueIds.size,
      avgSize: groups.length > 0 ? Math.round(totalEnrollments / groups.length) : 0,
      maxGroupSize,
    };
  }, [groups]);

  const eventsFinanceData = useMemo(
    () =>
      filterEventsFinance(events, {
        year: selectedYear,
        monthIndex: selectedMonth,
        statusFilter: eventStatusFilter,
        eventId: eventIdFilter,
        specificDate: eventDayFilter,
        txTypeFilter: eventTxTypeFilter,
      }),
    [
      events,
      selectedYear,
      selectedMonth,
      eventStatusFilter,
      eventIdFilter,
      eventDayFilter,
      eventTxTypeFilter,
    ]
  );

  const eventsFinanceWorkbookSpec = useMemo(
    () =>
      buildEventsFinanceWorkbookSpec(events, {
        year: selectedYear,
        monthIndex: selectedMonth,
        statusFilter: eventStatusFilter,
        eventId: eventIdFilter,
        specificDate: eventDayFilter,
        txTypeFilter: eventTxTypeFilter,
      }),
    [
      events,
      selectedYear,
      selectedMonth,
      eventStatusFilter,
      eventIdFilter,
      eventDayFilter,
      eventTxTypeFilter,
    ]
  );

  const attendanceWorkbookSpec = useMemo(
    () =>
      buildAttendanceWorkbookSpec(
        members,
        services,
        selectedYear,
        selectedMonth,
        {
          specificDate: attendanceDayFilter,
          presenceFilter: attendancePresenceFilter,
        }
      ),
    [
      members,
      services,
      selectedYear,
      selectedMonth,
      attendanceDayFilter,
      attendancePresenceFilter,
    ]
  );

  const eventFinanceTotalPages = Math.max(
    1,
    Math.ceil(eventsFinanceData.transactions.length / pageSize)
  );
  const eventFinanceCurrentPage = Math.min(eventFinancePage, eventFinanceTotalPages);
  const paginatedEventTransactions = eventsFinanceData.transactions.slice(
    (eventFinanceCurrentPage - 1) * pageSize,
    eventFinanceCurrentPage * pageSize
  );

  const handleEventStatusChange = (nextStatus: 'Upcoming' | 'Completed' | 'all') => {
    setEventStatusFilter(nextStatus);
    setEventIdFilter('all');
    setEventDayFilter('all');
    setEventFinancePage(1);
  };

  const handleEventDayChange = (nextDay: string) => {
    setEventDayFilter(nextDay);
    setEventFinancePage(1);
    if (nextDay !== 'all' && eventIdFilter !== 'all') {
      const targetEv = events.find((e) => e.id === eventIdFilter);
      const matchesDay =
        targetEv &&
        (targetEv.date === nextDay ||
          (targetEv.transactions || []).some((tx) => tx.date === nextDay));
      if (!matchesDay) {
        setEventIdFilter('all');
      }
    }
  };

  const handleEventIdChange = (nextEventId: string) => {
    setEventIdFilter(nextEventId);
    setEventFinancePage(1);
    if (nextEventId !== 'all' && eventDayFilter !== 'all') {
      const targetEv = events.find((e) => e.id === nextEventId);
      const matchesDay =
        targetEv &&
        (targetEv.date === eventDayFilter ||
          (targetEv.transactions || []).some((tx) => tx.date === eventDayFilter));
      if (!matchesDay) {
        setEventDayFilter('all');
      }
    }
  };

  const handleResetEventFilters = () => {
    setEventDayFilter('all');
    setEventIdFilter('all');
    setEventTxTypeFilter('all');
    setEventFinancePage(1);
  };

  const openReportPreview = (spec: WorkbookExportSpec) => {
    setPreviewSpec(spec);
    setPreviewMode('static');
  };

  const openEventsFinancePreview = () => {
    setPreviewSpec(null);
    setPreviewMode('events');
  };

  const openAttendancePreview = () => {
    setPreviewSpec(null);
    setPreviewMode('attendance');
  };

  const handlePreviewCurrentSpreadsheet = () => {
    if (activeReport === 'overview') {
      openReportPreview(
        buildMasterWorkbookSpec(
          members,
          services,
          tithes,
          selectedYear,
          selectedMonth,
          events
        )
      );
    } else if (activeReport === 'attendance') {
      openAttendancePreview();
    } else if (activeReport === 'members') {
      openReportPreview(
        buildMembersWorkbookSpec(
          scopedMembers,
          memberScope,
          `Members Directory (${memberScope})`
        )
      );
    } else if (activeReport === 'tenures') {
      openReportPreview(
        buildMembersWorkbookSpec(
          leadershipTenures,
          'Service_Tenures',
          'Service Tenures Report'
        )
      );
    } else if (activeReport === 'groups') {
      openReportPreview(buildGroupsWorkbookSpec(groups, members));
    } else if (activeReport === 'events') {
      openEventsFinancePreview();
    } else {
      openReportPreview(
        buildTithesWorkbookSpec(tithes, selectedYear, selectedMonth)
      );
    }
  };

  const renderEventsFilterControls = (inModal: boolean) => {
    const hasActiveSubFilters =
      eventDayFilter !== 'all' ||
      eventIdFilter !== 'all' ||
      eventTxTypeFilter !== 'all';

    return (
      <div className={inModal ? styles.sectionStackMd : styles.eventControlsCard}>
        {!inModal && (
          <div className={styles.eventControlsHeader}>
            <div>
              <h3 className={styles.cardTitleSm}>
                Filter &amp; Export Upcoming Events Collections &amp; Expenses
              </h3>
              <p className={styles.cardSubMt}>
                Choose the day and event you want to inspect or download as an Excel sheet.
              </p>
            </div>
            <button
              type="button"
              onClick={openEventsFinancePreview}
              className={styles.eventDownloadBtn}
            >
              <Download className={styles.eventDownloadIcon} />
              <span>Preview &amp; Download (.xlsx)</span>
            </button>
          </div>
        )}

        <div
          className={
            inModal ? styles.eventFilterModalGrid : styles.eventFilterGrid
          }
        >
          <div className={styles.eventFilterColStatus}>
            <label
              htmlFor={inModal ? 'modal-ev-status' : 'tab-ev-status'}
              className={styles.eventFilterLabel}
            >
              Event Scope
            </label>
            <select
              id={inModal ? 'modal-ev-status' : 'tab-ev-status'}
              value={eventStatusFilter}
              onChange={(e) =>
                handleEventStatusChange(
                  e.target.value as 'Upcoming' | 'Completed' | 'all'
                )
              }
              className={styles.eventFilterSelect}
            >
              <option value="Upcoming">Upcoming Events</option>
              <option value="Completed">Completed Events</option>
              <option value="all">All Events</option>
            </select>
          </div>

          <div className={styles.eventFilterColDay}>
            <label
              htmlFor={inModal ? 'modal-ev-day' : 'tab-ev-day'}
              className={styles.eventFilterLabel}
            >
              Day / Date (Adlaw)
            </label>
            <select
              id={inModal ? 'modal-ev-day' : 'tab-ev-day'}
              value={eventDayFilter}
              onChange={(e) => handleEventDayChange(e.target.value)}
              className={styles.eventFilterSelect}
            >
              <option value="all">All Days in {periodLabel}</option>
              {eventsFinanceData.availableDays.map((day) => (
                <option key={day.date} value={day.date}>
                  {day.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.eventFilterColEvent}>
            <label
              htmlFor={inModal ? 'modal-ev-select' : 'tab-ev-select'}
              className={styles.eventFilterLabel}
            >
              Select Event
            </label>
            <select
              id={inModal ? 'modal-ev-select' : 'tab-ev-select'}
              value={eventIdFilter}
              onChange={(e) => handleEventIdChange(e.target.value)}
              className={styles.eventFilterSelect}
            >
              <option value="all">
                All {eventStatusFilter === 'all' ? '' : `${eventStatusFilter} `}
                Events ({eventsFinanceData.availableEvents.length})
              </option>
              {eventsFinanceData.availableEvents.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {formatShortDate(ev.date)} · {ev.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.eventControlsFooter}>
          <div className={styles.eventControlsLeft}>
            <div className={styles.scopeSwitch}>
              {(['all', 'Collection', 'Expense'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setEventTxTypeFilter(t);
                    setEventFinancePage(1);
                  }}
                  className={styles.scopeBtn(eventTxTypeFilter === t)}
                >
                  {t === 'all'
                    ? 'All Entries'
                    : t === 'Collection'
                    ? 'Collections Only'
                    : 'Expenses Only'}
                </button>
              ))}
            </div>

            {hasActiveSubFilters && (
              <button
                type="button"
                onClick={handleResetEventFilters}
                className={styles.eventResetBtn}
              >
                Reset Day &amp; Event Filters
              </button>
            )}
          </div>

          <span className={styles.tableCountMono}>
            {eventsFinanceData.transactions.length} matching{' '}
            {eventsFinanceData.transactions.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>
      </div>
    );
  };

  const renderAttendanceFilterControls = (inModal: boolean) => {
    const hasActiveAttendanceFilters =
      attendanceDayFilter !== 'all' || attendancePresenceFilter !== 'all';
    const exportRowCount = attendanceWorkbookSpec.sheets[0]?.rows.length ?? 0;

    return (
      <div className={inModal ? styles.sectionStackMd : styles.eventControlsCard}>
        {!inModal && (
          <div className={styles.eventControlsHeader}>
            <div>
              <h3 className={styles.cardTitleSm}>
                Filter &amp; Export Sunday Attendance by Day
              </h3>
              <p className={styles.cardSubMt}>
                Choose a specific Sunday date (or all Sundays in {periodLabel}) to preview and download.
              </p>
            </div>
            <button
              type="button"
              onClick={openAttendancePreview}
              className={styles.eventDownloadBtn}
            >
              <Download className={styles.eventDownloadIcon} />
              <span>Preview &amp; Download (.xlsx)</span>
            </button>
          </div>
        )}

        <div className={styles.attendanceFilterGrid}>
          <div className={styles.attendanceFilterColDay}>
            <label
              htmlFor={inModal ? 'modal-att-day' : 'tab-att-day'}
              className={styles.eventFilterLabel}
            >
              Sunday Date (Adlaw)
            </label>
            <select
              id={inModal ? 'modal-att-day' : 'tab-att-day'}
              value={attendanceDayFilter}
              onChange={(e) => setAttendanceDayFilter(e.target.value)}
              className={styles.eventFilterSelect}
            >
              <option value="all">
                All Recorded Sundays in {periodLabel} ({filteredServices.length})
              </option>
              {filteredServices.map((srv) => (
                <option key={srv.date} value={srv.date}>
                  {formatShortDate(srv.date)} · {srv.serviceType} (
                  {srv.presentMemberIds.length} present)
                </option>
              ))}
            </select>
          </div>

          <div className={styles.attendanceFilterColPresence}>
            <div className={styles.eventControlsLeft}>
              <div className={styles.scopeSwitch}>
                {(['all', 'Present', 'Absent'] as const).map((statusOpt) => (
                  <button
                    key={statusOpt}
                    type="button"
                    onClick={() => setAttendancePresenceFilter(statusOpt)}
                    className={styles.scopeBtn(
                      attendancePresenceFilter === statusOpt
                    )}
                  >
                    {statusOpt === 'all'
                      ? 'All Members'
                      : statusOpt === 'Present'
                      ? 'Present Only'
                      : 'Absent Only'}
                  </button>
                ))}
              </div>

              {hasActiveAttendanceFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setAttendanceDayFilter('all');
                    setAttendancePresenceFilter('all');
                  }}
                  className={styles.eventResetBtn}
                >
                  Reset
                </button>
              )}
            </div>

            <span className={styles.tableCountMono}>
              {exportRowCount.toLocaleString()} member
              {exportRowCount === 1 ? '' : 's'} in export
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={styles.page}>
      {/* Print-Only Official Letterhead */}
      <div className={styles.printLetterhead}>
        <p className={styles.printEyebrow}>
          Official Ministry &amp; Stewardship Report
        </p>
        <h1 className={styles.printTitle}>
          {settings.churchName}
        </h1>
        <p className={styles.printMeta}>
          {settings.churchAddress} · Period: {periodLabel} · Lead Pastor:{' '}
          {settings.leadPastor}
        </p>
      </div>

      {/* Executive Control Toolbar */}
      <div className={styles.toolbarCard}>
        <div className={styles.toolbarTopRow}>
          <div className={styles.minW0}>
            <h2 className={styles.toolbarTitle}>
              Church Reports &amp; Board Summaries
            </h2>
            <p className={styles.toolbarSub}>
              {settings.churchName} · Reporting period:{' '}
              <span className={styles.toolbarPeriodHighlight}>
                {periodLabel}
              </span>
            </p>
          </div>

          <div className={styles.toolbarActions}>
            <div className={styles.periodFilterWrap}>
              <span className={styles.periodFilterLabel}>
                Period
              </span>
              <div className={styles.periodFilterBox}>
                <CalendarDays className={styles.periodCalendarIcon} />
                <select
                  aria-label="Report month"
                  value={selectedMonth}
                  onChange={(e) => {
                    onChangeMonth(
                      e.target.value === 'all' ? 'all' : Number(e.target.value)
                    );
                    setAttendancePage(1);
                    setAttendanceDayFilter('all');
                    setAttendancePresenceFilter('all');
                    setTithesPage(1);
                    setEventDayFilter('all');
                    setEventIdFilter('all');
                    setEventFinancePage(1);
                  }}
                  className={styles.periodMonthSelect}
                >
                  <option value="all">All Months</option>
                  {MONTH_NAMES.map((m, idx) => (
                    <option key={m} value={idx}>
                      {m}
                    </option>
                  ))}
                </select>
                <span className={styles.periodDivider}>|</span>
                <select
                  aria-label="Report year"
                  value={selectedYear}
                  onChange={(e) => {
                    onChangeYear(Number(e.target.value));
                    setAttendancePage(1);
                    setAttendanceDayFilter('all');
                    setAttendancePresenceFilter('all');
                    setTithesPage(1);
                    setEventDayFilter('all');
                    setEventIdFilter('all');
                    setEventFinancePage(1);
                  }}
                  className={styles.periodYearSelect}
                >
                  <option value={2026}>2026</option>
                  <option value={2025}>2025</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className={styles.printBtn}
            >
              <Printer className={styles.printIcon} />
              <span>Print Report</span>
            </button>

            {activeReport !== 'overview' && (
              <button
                type="button"
                onClick={handlePreviewCurrentSpreadsheet}
                className={styles.exportCurrentBtn}
              >
                <Eye className={styles.iconSm} />
                <span>Preview &amp; Export Sheet</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                openReportPreview(
                  buildMasterWorkbookSpec(
                    members,
                    services,
                    tithes,
                    selectedYear,
                    selectedMonth,
                    events
                  )
                )
              }
              className={styles.exportPackBtn}
            >
              <FileText className={styles.exportPackIcon} />
              <span>Preview Full Board Pack</span>
            </button>
          </div>
        </div>

        {/* Report Category Switcher (Single Horizontal Row) */}
        <div className={styles.toolbarBottomRow}>
          <div className={styles.tabsGrid}>
            {REPORT_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeReport === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveReport(tab.id);
                    setTableSearch('');
                    setAttendancePage(1);
                    setMembersPage(1);
                    setTenuresPage(1);
                    setGroupsPage(1);
                    setTithesPage(1);
                    setEventFinancePage(1);
                  }}
                  className={styles.tabBtn(isActive)}
                >
                  <Icon className={styles.tabIcon(isActive)} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {lastExported && (
        <div className={styles.exportToast}>
          <CheckCircle2 className={styles.exportToastIcon} />
          <span>Downloaded {lastExported} (.xlsx).</span>
        </div>
      )}

      {/* 0. EXECUTIVE SUMMARY (BOARD PACK OVERVIEW) */}
      {activeReport === 'overview' && (
        <div className={styles.sectionStackLg}>
          {/* 4-Column Executive KPI Strip */}
          <div className={styles.kpiGrid}>
            <div className={styles.kpiCardNavy}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Active Congregation
                </p>
                <div className={styles.kpiIconBoxNavy}>
                  <Users className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueDark}>
                {statusBreakdown.active.toLocaleString()}
              </p>
              <p className={styles.kpiSubTabular}>
                {statusBreakdown.families} families · {members.length} total registry
              </p>
            </div>

            <div className={styles.kpiCardGreen}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Avg Sunday Worship
                </p>
                <div className={styles.kpiIconBoxGreen}>
                  <TrendingUp className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueGreen}>
                {avgSundayAttendance.toLocaleString()}
              </p>
              <p className={styles.kpiSubTabular}>
                {avgAttendanceRate}% turnout · {filteredServices.length} Sundays
              </p>
            </div>

            <div className={styles.kpiCardGold}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Stewardship Collection
                </p>
                <div className={styles.kpiIconBoxGold}>
                  <Coins className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueGold}>
                {formatCurrency(totalTithesAmount)}
              </p>
              <p className={styles.kpiSubTabular}>
                {filteredTithes.length} entries · {periodLabel}
              </p>
            </div>

            <div className={styles.kpiCardBlue}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Ministry &amp; Care Groups
                </p>
                <div className={styles.kpiIconBoxBlue}>
                  <Layers className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueBlue}>
                {groupStats.totalGroups} groups
              </p>
              <p className={styles.kpiSubTabular}>
                {groupStats.uniqueConnected} connected · {tenureStats.serving} serving
                leaders
              </p>
            </div>
          </div>

          {/* Side-by-Side Complementary Charts: Area Trend vs Vertical Columns */}
          <div className={styles.chartsGridTwo}>
            {/* Attendance Smooth Area Trend */}
            <section className={styles.cardPadded}>
              <div className={styles.cardHeaderFlex}>
                <div>
                  <h3 className={styles.cardTitleMd}>
                    Sunday Attendance · {periodLabel}
                  </h3>
                  <p className={styles.cardSubMt}>
                    {selectedMonth === 'all'
                      ? 'Monthly average worship turnout trend'
                      : 'Weekly headcount and active congregation turnout'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveReport('attendance')}
                  className={styles.linkBlue}
                >
                  Full Report →
                </button>
              </div>

              <AttendanceAreaChart data={attendanceBarSeries} />
            </section>

            {/* Giving Vertical Columns */}
            <section className={styles.cardPadded}>
              <div className={styles.cardHeaderFlex}>
                <div>
                  <h3 className={styles.cardTitleMd}>
                    Giving &amp; Collection · {periodLabel}
                  </h3>
                  <p className={styles.cardSubMt}>
                    {selectedMonth === 'all'
                      ? 'Monthly consolidated church offerings'
                      : 'Sunday-by-Sunday stewardship totals'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveReport('tithes')}
                  className={styles.linkGold}
                >
                  Full Report →
                </button>
              </div>

              <GivingColumnChart data={tithesBarSeries} />
            </section>
          </div>

          {/* Board Insights & Quick Excel Downloads */}
          <div className={styles.overviewGrid12}>
            {/* Pastoral & Ministry Highlights */}
            <section className={styles.insightsPanel}>
              <div className={styles.panelHeaderMuted}>
                <h3 className={styles.cardTitleSm}>
                  Key Highlights for Church Council · {periodLabel}
                </h3>
              </div>

              <div className={styles.insightsList}>
                <div className={styles.insightRow}>
                  <div className={styles.insightLeft}>
                    <div className={styles.insightIconGreen}>
                      <TrendingUp className={styles.kpiIcon} />
                    </div>
                    <div className={styles.minW0}>
                      <p className={styles.insightTitle}>
                        Peak Worship Service
                      </p>
                      <p className={styles.insightDescTruncate}>
                        {peakSundayService
                          ? `${formatShortDate(peakSundayService.date)} · ${
                              peakSundayService.serviceType
                            }`
                          : 'No Sunday records in selected period'}
                      </p>
                    </div>
                  </div>
                  <span className={styles.insightValGreen}>
                    {peakSundayService
                      ? `${peakSundayService.presentMemberIds.length} present`
                      : '—'}
                  </span>
                </div>

                <div className={styles.insightRow}>
                  <div className={styles.insightLeft}>
                    <div className={styles.insightIconGold}>
                      <BookOpenCheck className={styles.kpiIcon} />
                    </div>
                    <div className={styles.minW0}>
                      <p className={styles.insightTitle}>
                        Leading Stewardship Fund
                      </p>
                      <p className={styles.insightDescTruncate}>
                        {tithesByCategory[0]
                          ? `${tithesByCategory[0].category} (${tithesByCategory[0].count} records)`
                          : 'No giving entries recorded'}
                      </p>
                    </div>
                  </div>
                  <span className={styles.insightValGold}>
                    {tithesByCategory[0]
                      ? formatCurrency(tithesByCategory[0].total)
                      : '₱0'}
                  </span>
                </div>

                <div className={styles.insightRow}>
                  <div className={styles.insightLeft}>
                    <div className={styles.insightIconRed}>
                      <AlertTriangle className={styles.kpiIcon} />
                    </div>
                    <div className={styles.minW0}>
                      <p className={styles.insightTitle}>
                        Pastoral Follow-Up Needed
                      </p>
                      <p className={styles.insightDesc}>
                        Members absent {settings.absenceAlertThreshold}+ consecutive
                        Sundays
                      </p>
                    </div>
                  </div>
                  <span className={styles.insightValRed}>
                    {consecutiveAbsences.length} members
                  </span>
                </div>

                <div className={styles.insightRow}>
                  <div className={styles.insightLeft}>
                    <div className={styles.insightIconNavy}>
                      <Award className={styles.kpiIcon} />
                    </div>
                    <div className={styles.minW0}>
                      <p className={styles.insightTitle}>
                        Leadership &amp; Ministry Workforce
                      </p>
                      <p className={styles.insightDesc}>
                        {tenureStats.pastorsElders} Pastors &amp; Elders ·{' '}
                        {tenureStats.serving} actively serving
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveReport('tenures')}
                    className={styles.insightLinkBtn}
                  >
                    Inspect →
                  </button>
                </div>
              </div>
            </section>

            {/* Quick Excel Export Center */}
            <section className={styles.exportPanel}>
              <div className={styles.panelHeaderMuted}>
                <h3 className={styles.cardTitleSm}>
                  Spreadsheet Export Center (.xlsx)
                </h3>
                <p className={styles.cardSubMt}>
                  Preview and verify Excel reports before downloading for {periodLabel}.
                </p>
              </div>

              <div className={styles.exportList}>
                <button
                  type="button"
                  onClick={openAttendancePreview}
                  className={styles.exportItemBtn}
                >
                  <span className={styles.exportItemLabel}>
                    <FileSpreadsheet className={styles.exportIconNavy} />
                    <span>Sunday Attendance Sheet</span>
                  </span>
                  <span className={styles.exportPreviewAction}>
                    <Eye className={styles.downloadIcon} />
                    <span>Select Day &amp; Export</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    openReportPreview(
                      buildMembersWorkbookSpec(
                        members,
                        'All_Members',
                        'Members & Service Tenures'
                      )
                    )
                  }
                  className={styles.exportItemBtn}
                >
                  <span className={styles.exportItemLabel}>
                    <FileSpreadsheet className={styles.exportIconGreen} />
                    <span>Members &amp; Service Tenures</span>
                  </span>
                  <span className={styles.exportPreviewAction}>
                    <Eye className={styles.downloadIcon} />
                    <span>Preview</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    openReportPreview(buildFamiliesWorkbookSpec(members))
                  }
                  className={styles.exportItemBtn}
                >
                  <span className={styles.exportItemLabel}>
                    <FileSpreadsheet className={styles.exportIconBlue} />
                    <span>Families &amp; Household Directory</span>
                  </span>
                  <span className={styles.exportPreviewAction}>
                    <Eye className={styles.downloadIcon} />
                    <span>Preview</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    openReportPreview(
                      buildBirthdaysWorkbookSpec(members, selectedYear, 'all')
                    )
                  }
                  className={styles.exportItemBtn}
                >
                  <span className={styles.exportItemLabel}>
                    <FileSpreadsheet className={styles.exportIconRed} />
                    <span>Congregation Birthdays Directory</span>
                  </span>
                  <span className={styles.exportPreviewAction}>
                    <Eye className={styles.downloadIcon} />
                    <span>Preview</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    openReportPreview(buildGroupsWorkbookSpec(groups, members))
                  }
                  className={styles.exportItemBtn}
                >
                  <span className={styles.exportItemLabel}>
                    <FileSpreadsheet className={styles.exportIconBlue} />
                    <span>Groups &amp; Ministries Rosters</span>
                  </span>
                  <span className={styles.exportPreviewAction}>
                    <Eye className={styles.downloadIcon} />
                    <span>Preview</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    openReportPreview(
                      buildTithesWorkbookSpec(tithes, selectedYear, selectedMonth)
                    )
                  }
                  className={styles.exportItemBtn}
                >
                  <span className={styles.exportItemLabel}>
                    <FileSpreadsheet className={styles.exportIconGold} />
                    <span>Consolidated Giving Records</span>
                  </span>
                  <span className={styles.exportPreviewAction}>
                    <Eye className={styles.downloadIcon} />
                    <span>Preview</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={openEventsFinancePreview}
                  className={styles.exportItemBtn}
                >
                  <span className={styles.exportItemLabel}>
                    <FileSpreadsheet className={styles.exportIconGreen} />
                    <span>Upcoming Events Collections &amp; Expenses</span>
                  </span>
                  <span className={styles.exportPreviewAction}>
                    <Eye className={styles.downloadIcon} />
                    <span>Select &amp; Export</span>
                  </span>
                </button>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* 1. ATTENDANCE REPORT */}
      {activeReport === 'attendance' && (
        <div className={styles.sectionStackMd}>
          <div className={styles.kpiGrid}>
            <div className={styles.kpiCardNavy}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Sundays Recorded
                </p>
                <div className={styles.kpiIconBoxNavy}>
                  <CalendarDays className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueDark}>
                {filteredServices.length}
              </p>
              <p className={styles.kpiSub}>{periodLabel}</p>
            </div>

            <div className={styles.kpiCardBlue}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Average Headcount
                </p>
                <div className={styles.kpiIconBoxBlue}>
                  <Users className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueNavy}>
                {avgSundayAttendance.toLocaleString()}
              </p>
              <p className={styles.kpiSubTabular}>
                {avgAttendanceRate}% of active congregation
              </p>
            </div>

            <div className={styles.kpiCardGreen}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Peak Worship Sunday
                </p>
                <div className={styles.kpiIconBoxGreen}>
                  <TrendingUp className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueGreen}>
                {peakSundayService
                  ? peakSundayService.presentMemberIds.length.toLocaleString()
                  : 0}
              </p>
              <p className={styles.kpiSubTruncate}>
                {peakSundayService
                  ? formatShortDate(peakSundayService.date)
                  : 'No services in period'}
              </p>
            </div>

            <div className={styles.kpiCardGold}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Follow-Up Alerts
                </p>
                <div className={styles.kpiIconBoxGold}>
                  <AlertTriangle className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueGold}>
                {consecutiveAbsences.length}
              </p>
              <p className={styles.kpiSub}>
                {settings.absenceAlertThreshold}+ consecutive missed Sundays
              </p>
            </div>
          </div>

          {renderAttendanceFilterControls(false)}

          <section className={styles.cardPadded}>
            <div>
              <h3 className={styles.cardTitleSm}>
                Sunday Attendance Comparison · {periodLabel}
              </h3>
              <p className={styles.cardSub}>
                {selectedMonth === 'all'
                  ? 'Monthly average present vs absent against active congregation roster'
                  : 'Weekly headcount present vs absent with average benchmark line'}
              </p>
            </div>
            <AttendanceComparisonChart
              data={attendanceBarSeries}
              activeMembersCount={activeMembersCount}
              avgPresent={avgSundayAttendance}
            />
          </section>

          <div className={styles.tableCard}>
            <div className={styles.tableHeaderBar}>
              <h3 className={styles.cardTitleSm}>
                Sunday Service Attendance Log · {periodLabel}
              </h3>
              <span className={styles.tableCountMono}>
                {filteredServices.length} services
              </span>
            </div>
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead className={styles.thead}>
                  <tr className={styles.thRow}>
                    <th className={styles.thCell}>Sunday Date</th>
                    <th className={styles.thCell}>Service Type</th>
                    <th className={styles.thCellRight}>Present</th>
                    <th className={styles.thCellRight}>Absent</th>
                    <th className={styles.thCellW48}>Turnout Rate</th>
                    <th className={styles.thCellRight}>Export</th>
                  </tr>
                </thead>
                <tbody className={styles.tbody}>
                  {paginatedServices.map((srv) => {
                    const present = srv.presentMemberIds.length;
                    const absent = Math.max(0, activeMembersCount - present);
                    const rate =
                      activeMembersCount > 0
                        ? Math.round((present / activeMembersCount) * 1000) / 10
                        : 0;
                    const isPicked = attendanceDayFilter === srv.date;
                    return (
                      <tr
                        key={srv.date}
                        onClick={() =>
                          setAttendanceDayFilter(isPicked ? 'all' : srv.date)
                        }
                        className={styles.eventSummaryTr(isPicked)}
                      >
                        <td className={styles.tdDateMono}>
                          {formatShortDate(srv.date)}
                        </td>
                        <td className={styles.tdTextSlate}>
                          {srv.serviceType}
                        </td>
                        <td className={styles.tdRightGreenMono}>
                          {present.toLocaleString()}
                        </td>
                        <td className={styles.tdRightMutedMono}>
                          {absent.toLocaleString()}
                        </td>
                        <td className={styles.tdCell}>
                          <div className={styles.progressInlineRow}>
                            <div className={styles.progressTrackSm}>
                              <div
                                className={styles.progressFillNavy}
                                style={styles.barWidthStyle(Math.min(100, rate))}
                              />
                            </div>
                            <span className={styles.progressValueRight}>
                              {rate}%
                            </span>
                          </div>
                        </td>
                        <td
                          className={styles.tdRightCountXs}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setAttendanceDayFilter(srv.date);
                              openAttendancePreview();
                            }}
                            className={styles.rowExportBtn}
                          >
                            <Download className={styles.rowExportIcon} />
                            <span>Export Day</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <PaginationBar
              currentPage={attendanceCurrentPage}
              totalPages={attendanceTotalPages}
              totalItems={filteredServices.length}
              pageSize={pageSize}
              itemLabel="services"
              onPageChange={setAttendancePage}
              variant="footer"
            />
          </div>
        </div>
      )}

      {/* 2. MEMBERS & FAMILIES REPORT */}
      {activeReport === 'members' && (
        <div className={styles.sectionStackMd}>
          <div className={styles.kpiGrid}>
            <div className={styles.kpiCardNavy}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Total Registry
                </p>
                <div className={styles.kpiIconBoxNavy}>
                  <Users className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueDark}>
                {members.length.toLocaleString()}
              </p>
              <p className={styles.kpiSubTabular}>
                Across {statusBreakdown.families} family households
              </p>
            </div>

            <div className={styles.kpiCardGreen}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Active Members
                </p>
                <div className={styles.kpiIconBoxGreen}>
                  <UserCheck className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueGreen}>
                {statusBreakdown.active.toLocaleString()}
              </p>
              <p className={styles.kpiSubTabular}>
                {Math.round(
                  (statusBreakdown.active / statusBreakdown.total) * 100
                )}
                % of total registry
              </p>
            </div>

            <div className={styles.kpiCardGold}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Transferred (Ning Transfer)
                </p>
                <div className={styles.kpiIconBoxGold}>
                  <FileBarChart2 className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueGold}>
                {statusBreakdown.transferred.toLocaleString()}
              </p>
              <p className={styles.kpiSub}>
                Relocated to another fellowship
              </p>
            </div>

            <div className={styles.kpiCardBlue}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Deceased (Patay)
                </p>
                <div className={styles.kpiIconBoxBlue}>
                  <FileText className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueSlate}>
                {statusBreakdown.deceased.toLocaleString()}
              </p>
              <p className={styles.kpiSub}>
                Memorial archive records
              </p>
            </div>
          </div>

          <div className={styles.membersMixGrid}>
            <div className={styles.membersClassCard}>
              <div>
                <h3 className={styles.cardTitleSm}>
                  Membership Classification Distribution
                </h3>
                <p className={styles.cardSub}>
                  Scope: {memberScope === 'all' ? 'All Members' : memberScope} (
                  {scopedMembers.length.toLocaleString()} shown)
                </p>
              </div>

              <ClassificationColumnChart
                items={membershipBreakdown}
                totalMembers={scopedMembers.length}
              />
            </div>

            <div className={styles.membersStatusCard}>
              <div>
                <h3 className={styles.cardTitleSm}>
                  Congregation Status Mix
                </h3>
                <p className={styles.cardSubMt}>
                  Active vs Inactive (Transferred &amp; Deceased)
                </p>
              </div>

              <DonutRingChart
                slices={[
                  {
                    id: 'active',
                    label: 'Active Members',
                    value: statusBreakdown.active,
                    colorHex: '#13223D',
                    dotColor: 'navy',
                  },
                  {
                    id: 'transferred',
                    label: 'Transferred (Ning Transfer)',
                    value: statusBreakdown.transferred,
                    colorHex: '#C8A24A',
                    dotColor: 'gold',
                  },
                  {
                    id: 'deceased',
                    label: 'Deceased (Patay)',
                    value: statusBreakdown.deceased,
                    colorHex: '#8A99AD',
                    dotColor: 'slate',
                  },
                ]}
                centerValue={`${Math.round(
                  (statusBreakdown.active / statusBreakdown.total) * 100
                )}%`}
                centerLabel="Active Roster"
              />
            </div>
          </div>

          <div className={styles.tableCard}>
            <div className={styles.tableHeaderColBar}>
              <div>
                <h3 className={styles.cardTitleSm}>
                  Members &amp; Family Directory Summary
                </h3>
                <p className={styles.cardSub}>
                  Showing {scopedMembers.length.toLocaleString()} members
                </p>
              </div>
              <div className={styles.filterControlsWrap}>
                <div className={styles.searchWrapRelative}>
                  <Search className={styles.searchIconSm} />
                  <input
                    type="search"
                    value={tableSearch}
                    onChange={(e) => {
                      setTableSearch(e.target.value);
                      setMembersPage(1);
                    }}
                    placeholder="Filter member or family..."
                    className={styles.memberSearchInput}
                  />
                </div>

                <div className={styles.scopeSwitch}>
                  {(['all', 'Active', 'Inactive'] as const).map((sc) => (
                    <button
                      key={sc}
                      type="button"
                      onClick={() => {
                        setMemberScope(sc);
                        setMembersPage(1);
                      }}
                      className={styles.scopeBtn(memberScope === sc)}
                    >
                      {sc === 'all' ? 'All Members' : sc}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead className={styles.thead}>
                  <tr className={styles.thRow}>
                    <th className={styles.thCell}>QR ID</th>
                    <th className={styles.thCell}>Member Name</th>
                    <th className={styles.thCell}>Family Household</th>
                    <th className={styles.thCell}>Membership Status</th>
                    <th className={styles.thCell}>Status</th>
                  </tr>
                </thead>
                <tbody className={styles.tbody}>
                  {paginatedMembers.map((m) => (
                    <tr key={m.id} className={styles.tr}>
                      <td className={styles.tdQrMono}>
                        {m.qrCode}
                      </td>
                      <td className={styles.tdNameStrong}>
                        {m.firstName} {m.lastName}
                      </td>
                      <td className={styles.tdTextSlate}>
                        {m.familyName} · {m.householdRole}
                      </td>
                      <td className={styles.tdSubXs}>
                        {m.membershipStatus}
                      </td>
                      <td className={styles.tdStatusBoldXs}>
                        <span className={styles.memberStatusText(m.status === 'Active')}>
                          {m.status}
                          {m.inactiveReason ? ` (${m.inactiveReason})` : ''}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PaginationBar
              currentPage={membersCurrentPage}
              totalPages={membersTotalPages}
              totalItems={scopedMembers.length}
              pageSize={pageSize}
              itemLabel="members"
              onPageChange={setMembersPage}
              variant="footer"
            />
          </div>
        </div>
      )}

      {/* 3. SERVICE TENURES REPORT */}
      {activeReport === 'tenures' && (
        <div className={styles.sectionStackMd}>
          <div className={styles.kpiGrid}>
            <div className={styles.kpiCardNavy}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Ministry &amp; Leadership Records
                </p>
                <div className={styles.kpiIconBoxNavy}>
                  <Award className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueDark}>
                {tenureStats.total}
              </p>
              <p className={styles.kpiSub}>
                All recorded servant terms
              </p>
            </div>
            <div className={styles.kpiCardGreen}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Currently Serving
                </p>
                <div className={styles.kpiIconBoxGreen}>
                  <UserCheck className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueGreen}>
                {tenureStats.serving}
              </p>
              <p className={styles.kpiSub}>
                Active ministry appointments
              </p>
            </div>
            <div className={styles.kpiCardGold}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Completed / Replaced
                </p>
                <div className={styles.kpiIconBoxGold}>
                  <FileText className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueGold}>
                {tenureStats.completed}
              </p>
              <p className={styles.kpiSub}>
                With successor records
              </p>
            </div>
            <div className={styles.kpiCardBlue}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Pastors &amp; Council Elders
                </p>
                <div className={styles.kpiIconBoxBlue}>
                  <Users className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueBlue}>
                {tenureStats.pastorsElders}
              </p>
              <p className={styles.kpiSub}>
                Senior pastoral &amp; elder roles
              </p>
            </div>
          </div>

          <div className={styles.cardPadded}>
            <div>
              <h3 className={styles.cardTitleSm}>
                Servants &amp; Leaders by Church Role
              </h3>
              <p className={styles.cardSub}>
                Lollipop distribution of current and historical ministry appointments (gold = pastoral &amp; elder council)
              </p>
            </div>
            <RoleLollipopChart items={tenureStats.roleBars} />
          </div>

          <div className={styles.tableCard}>
            <div className={styles.tableHeaderSmBar}>
              <div>
                <h3 className={styles.cardTitleSm}>
                  Leadership &amp; Service Tenures Ledger
                </h3>
                <p className={styles.cardSub}>
                  {leadershipTenures.length} records
                </p>
              </div>
              <div className={styles.searchWrapRelative}>
                <Search className={styles.searchIconSm} />
                <input
                  type="search"
                  value={tableSearch}
                  onChange={(e) => {
                    setTableSearch(e.target.value);
                    setTenuresPage(1);
                  }}
                  placeholder="Filter leader, role, or successor..."
                  className={styles.tenureSearchInput}
                />
              </div>
            </div>
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead className={styles.thead}>
                  <tr className={styles.thRow}>
                    <th className={styles.thCell}>Leader / Worker</th>
                    <th className={styles.thCell}>Church Role</th>
                    <th className={styles.thCell}>Term Dates</th>
                    <th className={styles.thCell}>Duration</th>
                    <th className={styles.thCell}>Successor / Status</th>
                  </tr>
                </thead>
                <tbody className={styles.tbody}>
                  {paginatedTenures.map((m) => (
                    <tr key={m.id} className={styles.tr}>
                      <td className={styles.tdNameStrong}>
                        {m.firstName} {m.lastName}
                      </td>
                      <td className={styles.tdRoleNavy}>
                        {m.position}
                      </td>
                      <td className={styles.tdQrMono}>
                        {formatShortDate(m.serviceStartDate)} –{' '}
                        {m.serviceEndDate
                          ? formatShortDate(m.serviceEndDate)
                          : 'Present'}
                      </td>
                      <td className={styles.tdDurationMono}>
                        {formatServiceDuration(m.serviceStartDate, m.serviceEndDate)}
                      </td>
                      <td className={styles.tdStatusXs}>
                        {m.replacedBy ? (
                          <span className={styles.tenureSuccessorReplaced}>
                            Replaced by {m.replacedBy}
                          </span>
                        ) : (
                          <span className={styles.tenureStatusServing}>
                            Currently Serving
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PaginationBar
              currentPage={tenuresCurrentPage}
              totalPages={tenuresTotalPages}
              totalItems={leadershipTenures.length}
              pageSize={pageSize}
              itemLabel="records"
              onPageChange={setTenuresPage}
              variant="footer"
            />
          </div>
        </div>
      )}

      {/* 4. GROUPS & MINISTRIES REPORT */}
      {activeReport === 'groups' && (
        <div className={styles.sectionStackMd}>
          <div className={styles.kpiGrid}>
            <div className={styles.kpiCardNavy}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Total Church Groups
                </p>
                <div className={styles.kpiIconBoxNavy}>
                  <Layers className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueDark}>
                {groupStats.totalGroups}
              </p>
              <p className={styles.kpiSub}>
                Care groups, ministries &amp; fellowships
              </p>
            </div>
            <div className={styles.kpiCardGreen}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Members Connected
                </p>
                <div className={styles.kpiIconBoxGreen}>
                  <UserCheck className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueGreen}>
                {groupStats.uniqueConnected.toLocaleString()}
              </p>
              <p className={styles.kpiSub}>
                Unique members in 1+ groups
              </p>
            </div>
            <div className={styles.kpiCardBlue}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Total Enrollments
                </p>
                <div className={styles.kpiIconBoxBlue}>
                  <Users className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueBlue}>
                {groupStats.totalEnrollments.toLocaleString()}
              </p>
              <p className={styles.kpiSub}>
                Includes multi-team volunteers
              </p>
            </div>
            <div className={styles.kpiCardGold}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Average Group Size
                </p>
                <div className={styles.kpiIconBoxGold}>
                  <Award className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueGold}>
                {groupStats.avgSize}
              </p>
              <p className={styles.kpiSub}>Members per group</p>
            </div>
          </div>

          <div className={styles.groupsDetailGrid}>
            {/* Left 8 Columns: Dashboard-style Horizontal Bar Comparison */}
            <div className={styles.groupsChartPanel}>
              <div className={styles.groupsChartHeader}>
                <div>
                  <h3 className={styles.cardTitleSm}>
                    Group &amp; Ministry Participation Comparison
                  </h3>
                  <p className={styles.cardSubMt}>
                    Enrolled members across Care Groups, Ministry Teams &amp; Fellowships
                  </p>
                </div>

                <div className={styles.groupsFilterBar}>
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'Care & Cell Group', label: 'Care Groups' },
                      { id: 'Ministry Team', label: 'Ministries' },
                      { id: 'Fellowship', label: 'Fellowships' },
                    ] as const
                  ).map((opt) => {
                    const active = groupCategoryFilter === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setGroupCategoryFilter(opt.id)}
                        className={styles.groupsFilterBtn(active)}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className={styles.groupsBarsList}>
                {[...groups]
                  .filter(
                    (g) =>
                      groupCategoryFilter === 'all' ||
                      g.category === groupCategoryFilter
                  )
                  .sort((a, b) => b.memberIds.length - a.memberIds.length)
                  .map((g) => {
                    const pctOfMax =
                      g.memberIds.length > 0
                        ? Math.max(
                            (g.memberIds.length / groupStats.maxGroupSize) * 100,
                            6
                          )
                        : 0;
                    const activeSharePct =
                      statusBreakdown.active > 0
                        ? Math.round(
                            (g.memberIds.length / statusBreakdown.active) * 100
                          )
                        : 0;

                    return (
                      <div
                        key={g.id}
                        title={`${g.name} · ${g.category}: ${g.memberIds.length} members (${activeSharePct}% of active congregation)`}
                        className={styles.groupBarRow}
                      >
                        <div className={styles.groupBarLabelCol}>
                          <p className={styles.groupBarName}>
                            {g.name}
                          </p>
                          <p className={styles.groupBarCat}>
                            {g.category}
                          </p>
                        </div>

                        <div className={styles.groupBarTrack}>
                          {g.memberIds.length > 0 ? (
                            <div
                              className={styles.groupBarFill(g.category)}
                              style={styles.barWidthStyle(pctOfMax)}
                            />
                          ) : (
                            <div className={styles.groupBarEmpty} />
                          )}
                        </div>

                        <span className={styles.groupBarStat}>
                          <span className={styles.groupBarStatCount}>
                            {g.memberIds.length}
                          </span>{' '}
                          <span className={styles.groupBarStatPct}>
                            ({activeSharePct}%)
                          </span>
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Right 4 Columns: Enrollment Donut + Congregation Reach Gauge */}
            <div className={styles.groupsCategoryPanel}>
              <div>
                <div className={styles.groupsCategoryHeader}>
                  <h3 className={styles.cardTitleSm}>
                    Enrollment by Category
                  </h3>
                  <p className={styles.cardSubMt}>
                    Share of {groupStats.totalEnrollments.toLocaleString()} total
                    placements
                  </p>
                </div>

                <DonutRingChart
                  slices={[
                    {
                      id: 'care',
                      label: 'Care & Cell Group',
                      value: groups
                        .filter((g) => g.category === 'Care & Cell Group')
                        .reduce((sum, g) => sum + g.memberIds.length, 0),
                      colorHex: '#13223D',
                      dotColor: 'navy',
                    },
                    {
                      id: 'ministry',
                      label: 'Ministry Team',
                      value: groups
                        .filter((g) => g.category === 'Ministry Team')
                        .reduce((sum, g) => sum + g.memberIds.length, 0),
                      colorHex: '#2C4E78',
                      dotColor: 'blue',
                    },
                    {
                      id: 'fellowship',
                      label: 'Fellowship',
                      value: groups
                        .filter((g) => g.category === 'Fellowship')
                        .reduce((sum, g) => sum + g.memberIds.length, 0),
                      colorHex: '#C8A24A',
                      dotColor: 'gold',
                    },
                  ]}
                  centerValue={groupStats.totalEnrollments.toLocaleString()}
                  centerLabel="Placements"
                />
              </div>

              <div className={styles.reachBox}>
                <div className={styles.reachTop}>
                  <p className={styles.reachTitle}>Congregation Reach</p>
                </div>
                <RadialReachGauge
                  percent={
                    statusBreakdown.active > 0
                      ? Math.round(
                          (groupStats.uniqueConnected / statusBreakdown.active) *
                            100
                        )
                      : 0
                  }
                />
                <p className={styles.reachDesc}>
                  {groupStats.uniqueConnected.toLocaleString()} of{' '}
                  {statusBreakdown.active.toLocaleString()} active members are
                  connected to at least one church group.
                </p>
              </div>
            </div>
          </div>

          <div className={styles.tableCard}>
            <div className={styles.tableHeaderBar}>
              <h3 className={styles.cardTitleSm}>
                Groups &amp; Ministries Participation Table
              </h3>
              <span className={styles.tableCountMono}>
                {groups.length} active groups
              </span>
            </div>
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead className={styles.thead}>
                  <tr className={styles.thRow}>
                    <th className={styles.thCell}>Group Name</th>
                    <th className={styles.thCell}>Category</th>
                    <th className={styles.thCell}>Leader</th>
                    <th className={styles.thCell}>Schedule &amp; Venue</th>
                    <th className={styles.thCellRight}>Enrolled</th>
                  </tr>
                </thead>
                <tbody className={styles.tbody}>
                  {paginatedGroups.map((g) => (
                    <tr key={g.id} className={styles.tr}>
                      <td className={styles.tdNameStrong}>
                        {g.name}
                      </td>
                      <td className={styles.tdSubXs}>
                        {g.category}
                      </td>
                      <td className={styles.tdTextSlate}>{g.leaderName}</td>
                      <td className={styles.tdSubMutedXs}>
                        {g.meetingSchedule} · {g.location}
                      </td>
                      <td className={styles.tdRightNavyMono}>
                        {g.memberIds.length}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PaginationBar
              currentPage={groupsCurrentPage}
              totalPages={groupsTotalPages}
              totalItems={groups.length}
              pageSize={pageSize}
              itemLabel="groups"
              onPageChange={setGroupsPage}
              variant="footer"
            />
          </div>
        </div>
      )}

      {/* 5. GIVING RECORDS REPORT */}
      {activeReport === 'tithes' && (
        <div className={styles.sectionStackMd}>
          <div className={styles.kpiGrid}>
            <div className={styles.kpiCardGold}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Total Collection
                </p>
                <div className={styles.kpiIconBoxGold}>
                  <Coins className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueGold}>
                {formatCurrency(totalTithesAmount)}
              </p>
              <p className={styles.kpiSub}>
                {filteredTithes.length} entries · {periodLabel}
              </p>
            </div>
            {tithesByCategory.slice(0, 3).map((item, idx) => (
              <div
                key={item.category}
                className={styles.kpiCategoryCard(idx)}
              >
                <div className={styles.kpiHeader}>
                  <p className={styles.kpiLabelTruncate}>
                    {item.category}
                  </p>
                  <div className={styles.kpiIconBoxNavy}>
                    <BookOpenCheck className={styles.kpiIcon} />
                  </div>
                </div>
                <p className={styles.kpiValueDark}>
                  {formatCurrency(item.total)}
                </p>
                <p className={styles.kpiSubTabular}>
                  {item.count} whole-congregation entries
                </p>
              </div>
            ))}
          </div>

          <section className={styles.cardPadded}>
            <div>
              <h3 className={styles.cardTitleSm}>
                Weekly &amp; Monthly Giving Comparison · {periodLabel}
              </h3>
              <p className={styles.cardSub}>
                {selectedMonth === 'all'
                  ? 'Monthly total giving collection across the year with average benchmark'
                  : 'Weekly Sunday giving columns with period average benchmark'}
              </p>
            </div>
            <GivingColumnChart data={tithesBarSeries} showAverageLine />
          </section>

          <div className={styles.tableCard}>
            <div className={styles.tableHeaderBar}>
              <h3 className={styles.cardTitleSm}>
                Giving Breakdown by Fund · {periodLabel}
              </h3>
              <span className={styles.tableCountMonoBold}>
                {formatCurrency(totalTithesAmount)}
              </span>
            </div>
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead className={styles.thead}>
                  <tr className={styles.thRow}>
                    <th className={styles.thCell}>Giving Fund</th>
                    <th className={styles.thCellRight}>Entries</th>
                    <th className={styles.thCellW52}>Share of Total</th>
                    <th className={styles.thCellRight}>Total Amount</th>
                  </tr>
                </thead>
                <tbody className={styles.tbody}>
                  {paginatedTithesByCategory.map((item) => {
                    const share =
                      totalTithesAmount > 0
                        ? Math.round((item.total / totalTithesAmount) * 1000) /
                          10
                        : 0;
                    return (
                      <tr key={item.category} className={styles.tr}>
                        <td className={styles.tdNameStrong}>
                          {item.category}
                        </td>
                        <td className={styles.tdRightCountXs}>
                          {item.count}
                        </td>
                        <td className={styles.tdCell}>
                          <div className={styles.progressInlineRow}>
                            <div className={styles.progressTrackSm}>
                              <div
                                className={styles.progressFillGold}
                                style={styles.barWidthStyle(
                                  Math.max(item.total > 0 ? 3 : 0, share)
                                )}
                              />
                            </div>
                            <span className={styles.progressValueMutedRight}>
                              {share}%
                            </span>
                          </div>
                        </td>
                        <td className={styles.tdRightGoldMono}>
                          {formatCurrency(item.total)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <PaginationBar
              currentPage={tithesCurrentPage}
              totalPages={tithesTotalPages}
              totalItems={tithesByCategory.length}
              pageSize={pageSize}
              itemLabel="funds"
              onPageChange={setTithesPage}
              variant="footer"
            />
          </div>
        </div>
      )}

      {/* 6. UPCOMING EVENTS COLLECTIONS & EXPENSES REPORT */}
      {activeReport === 'events' && (
        <div className={styles.sectionStackMd}>
          <div className={styles.kpiGrid}>
            <div className={styles.kpiCardGreen}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>Total Collections</p>
                <div className={styles.kpiIconBoxGreen}>
                  <Coins className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueGreen}>
                {formatCurrency(eventsFinanceData.totalCollected)}
              </p>
              <p className={styles.kpiSubTabular}>
                {eventsFinanceData.collectionCount} collection{' '}
                {eventsFinanceData.collectionCount === 1 ? 'entry' : 'entries'}
              </p>
            </div>

            <div className={styles.kpiCardRed}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>Total Expenses</p>
                <div className={styles.kpiIconBoxRed}>
                  <Receipt className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueRed}>
                {formatCurrency(eventsFinanceData.totalSpent)}
              </p>
              <p className={styles.kpiSubTabular}>
                {eventsFinanceData.expenseCount} expense{' '}
                {eventsFinanceData.expenseCount === 1 ? 'entry' : 'entries'}
              </p>
            </div>

            <div className={styles.kpiCardGold}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>Net Event Funds</p>
                <div className={styles.kpiIconBoxGold}>
                  <TrendingUp className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueGold}>
                {formatCurrency(eventsFinanceData.netFunds)}
              </p>
              <p className={styles.kpiSub}>Collections minus expenses</p>
            </div>

            <div className={styles.kpiCardNavy}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>Events Included</p>
                <div className={styles.kpiIconBoxNavy}>
                  <CalendarClock className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueDark}>
                {eventsFinanceData.eventSummaries.length}
              </p>
              <p className={styles.kpiSub}>
                {eventStatusFilter === 'all'
                  ? 'All statuses'
                  : `${eventStatusFilter} events`}{' '}
                · {periodLabel}
              </p>
            </div>
          </div>

          {renderEventsFilterControls(false)}

          {/* Grouped Collections vs Expenses Bar Chart */}
          <section className={styles.cardPadded}>
            <div>
              <h3 className={styles.cardTitleSm}>
                Collections vs. Expenses by Event · {periodLabel}
              </h3>
              <p className={styles.cardSub}>
                Side-by-side comparison of collected funds and expenses per event
              </p>
            </div>
            <EventsGroupedBarChart
              items={eventsFinanceData.eventSummaries.map((item) => ({
                id: item.event.id,
                label: item.event.title,
                fullTitle: `${formatShortDate(item.event.date)} · ${item.event.title}`,
                collected: item.collected,
                spent: item.spent,
                net: item.net,
              }))}
            />
          </section>

          {/* Event Summary Breakdown Table */}
          <div className={styles.tableCard}>
            <div className={styles.tableHeaderBar}>
              <h3 className={styles.cardTitleSm}>
                Event Summary · {periodLabel}
              </h3>
              <span className={styles.tableCountMono}>
                Click an event row to focus export
              </span>
            </div>

            {eventsFinanceData.eventSummaries.length === 0 ? (
              <div className={styles.emptyBoxCompact}>
                <CalendarClock className={styles.emptyIconCompact} />
                <p className={styles.emptyTitleCompact}>
                  No matching events found
                </p>
                <p className={styles.emptySubCompact}>
                  Try changing the Event Scope, Day, or reporting Period above.
                </p>
              </div>
            ) : (
              <div className={styles.tableScroll}>
                <table className={styles.table}>
                  <thead className={styles.thead}>
                    <tr className={styles.thRow}>
                      <th className={styles.thCell}>Event Date</th>
                      <th className={styles.thCell}>Event Title</th>
                      <th className={styles.thCell}>Status</th>
                      <th className={styles.thCellRight}>Collections</th>
                      <th className={styles.thCellRight}>Expenses</th>
                      <th className={styles.thCellRight}>Net Funds</th>
                    </tr>
                  </thead>
                  <tbody className={styles.tbody}>
                    {eventsFinanceData.eventSummaries.map((item) => {
                      const isPicked = eventIdFilter === item.event.id;
                      return (
                        <tr
                          key={item.event.id}
                          onClick={() =>
                            handleEventIdChange(
                              isPicked ? 'all' : item.event.id
                            )
                          }
                          className={styles.eventSummaryTr(isPicked)}
                        >
                          <td className={styles.tdDateMono}>
                            {formatShortDate(item.event.date)}
                          </td>
                          <td className={styles.tdNameStrong}>
                            <div>{item.event.title}</div>
                            <div className={styles.tdSubBlock}>
                              {item.event.category} · {item.entriesCount}{' '}
                              {item.entriesCount === 1 ? 'entry' : 'entries'}
                            </div>
                          </td>
                          <td className={styles.tdStatusBoldXs}>
                            <span
                              className={styles.memberStatusText(
                                item.status === 'Upcoming'
                              )}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className={styles.tdRightGreenMono}>
                            {formatCurrency(item.collected)}
                          </td>
                          <td className={styles.txAmountText(false)}>
                            {formatCurrency(item.spent)}
                          </td>
                          <td className={styles.tdNetBalance(item.net)}>
                            {formatCurrency(item.net)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Line-by-Line Collections & Expenses Table */}
          <div className={styles.tableCard}>
            <div className={styles.tableHeaderBar}>
              <h3 className={styles.cardTitleSm}>
                Collections &amp; Expenses Ledger
              </h3>
              <span className={styles.tableCountMono}>
                {eventsFinanceData.transactions.length} entries
              </span>
            </div>

            {eventsFinanceData.transactions.length === 0 ? (
              <div className={styles.emptyBoxCompact}>
                <Coins className={styles.emptyIconCompact} />
                <p className={styles.emptyTitleCompact}>
                  No collections or expenses recorded for this selection
                </p>
                <p className={styles.emptySubCompact}>
                  Select &ldquo;All Days&rdquo; or pick another event to view recorded entries.
                </p>
              </div>
            ) : (
              <>
                <div className={styles.tableScroll}>
                  <table className={styles.table}>
                    <thead className={styles.thead}>
                      <tr className={styles.thRow}>
                        <th className={styles.thCell}>Entry Date</th>
                        <th className={styles.thCell}>Event</th>
                        <th className={styles.thCell}>Type</th>
                        <th className={styles.thCell}>Category &amp; Notes</th>
                        <th className={styles.thCell}>Method</th>
                        <th className={styles.thCell}>Handled By</th>
                        <th className={styles.thCellRight}>Amount</th>
                      </tr>
                    </thead>
                    <tbody className={styles.tbody}>
                      {paginatedEventTransactions.map((row) => {
                        const isCol = row.tx.type === 'Collection';
                        return (
                          <tr key={row.tx.id} className={styles.tr}>
                            <td className={styles.tdDateMono}>
                              {formatShortDate(row.tx.date)}
                            </td>
                            <td className={styles.tdCategoryText}>
                              <div>{row.eventTitle}</div>
                              <div className={styles.tdSubBlock}>
                                Event: {formatShortDate(row.eventDate)}
                              </div>
                            </td>
                            <td className={styles.tdStatusXs}>
                              <span className={styles.txTypeText(isCol)}>
                                {row.tx.type}
                              </span>
                            </td>
                            <td className={styles.tdSubXs}>
                              <div className={styles.tdCategoryText}>
                                {row.tx.category}
                              </div>
                              <div className={styles.tdSubBlock}>
                                {row.tx.description}
                              </div>
                            </td>
                            <td className={styles.tdSubMutedXs}>
                              {row.tx.method}
                            </td>
                            <td className={styles.tdSubMutedXs}>
                              {row.tx.handledBy}
                            </td>
                            <td className={styles.txAmountText(isCol)}>
                              {isCol ? '+' : '−'}
                              {formatCurrency(row.tx.amount)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <PaginationBar
                  currentPage={eventFinanceCurrentPage}
                  totalPages={eventFinanceTotalPages}
                  totalItems={eventsFinanceData.transactions.length}
                  pageSize={pageSize}
                  itemLabel="entries"
                  onPageChange={setEventFinancePage}
                  variant="footer"
                />
              </>
            )}
          </div>
        </div>
      )}

      <ReportPreviewModal
        spec={
          previewMode === 'events'
            ? eventsFinanceWorkbookSpec
            : previewMode === 'attendance'
            ? attendanceWorkbookSpec
            : previewMode === 'static'
            ? previewSpec
            : null
        }
        filterSlot={
          previewMode === 'events'
            ? renderEventsFilterControls(true)
            : previewMode === 'attendance'
            ? renderAttendanceFilterControls(true)
            : undefined
        }
        onClose={() => {
          setPreviewSpec(null);
          setPreviewMode('none');
        }}
        onDownloaded={(label) => setLastExported(label)}
      />
    </div>
  );
};
