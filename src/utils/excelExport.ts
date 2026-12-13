import * as XLSX from 'xlsx';
import {
  ChurchEvent,
  ChurchGroup,
  EventTransaction,
  EventTransactionType,
  Member,
  SundayService,
  TitheRecord,
} from '../types/church';
import { REFERENCE_TODAY } from '../data/seedData';
import {
  formatServiceDuration,
  formatShortDate,
  getAge,
  MONTH_NAMES,
} from './churchHelpers';

export interface WorkbookSheetPreview {
  name: string;
  rows: Record<string, string | number>[];
}

export interface WorkbookExportSpec {
  id: string;
  title: string;
  subtitle: string;
  fileName: string;
  toastLabel: string;
  sheets: WorkbookSheetPreview[];
}

export function downloadWorkbookFromSpec(spec: WorkbookExportSpec) {
  const wb = XLSX.utils.book_new();
  spec.sheets.forEach((sheet) => {
    const ws = XLSX.utils.json_to_sheet(sheet.rows);
    XLSX.utils.book_append_sheet(wb, ws, sheet.name);
  });
  XLSX.writeFile(wb, spec.fileName);
}

export interface AttendanceExportOptions {
  specificDate?: string;
  presenceFilter?: 'all' | 'Present' | 'Absent';
}

export function buildAttendanceWorkbookSpec(
  members: Member[],
  services: SundayService[],
  year: number,
  monthIndex: number | 'all',
  options: AttendanceExportOptions = {}
): WorkbookExportSpec {
  const { specificDate = 'all', presenceFilter = 'all' } = options;
  const hasSpecificDate = Boolean(specificDate && specificDate !== 'all');

  const filteredServices = services
    .filter((s) => {
      if (hasSpecificDate) {
        return s.date === specificDate;
      }
      if (s.presentMemberIds.length === 0 && s.date > REFERENCE_TODAY) {
        return false;
      }
      const [sy, sm] = s.date.split('-').map(Number);
      if (sy !== year) return false;
      if (monthIndex !== 'all' && sm - 1 !== monthIndex) return false;
      return true;
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const rows: Record<string, string | number>[] = [];

  members.forEach((m) => {
    let presentCount = 0;
    filteredServices.forEach((srv) => {
      if (srv.presentMemberIds.includes(m.id)) {
        presentCount += 1;
      }
    });

    if (hasSpecificDate && filteredServices.length === 1) {
      const isPresent = presentCount === 1;
      if (presenceFilter === 'Present' && !isPresent) return;
      if (presenceFilter === 'Absent' && isPresent) return;
    } else if (filteredServices.length > 0) {
      if (presenceFilter === 'Present' && presentCount === 0) return;
      if (
        presenceFilter === 'Absent' &&
        presentCount === filteredServices.length
      ) {
        return;
      }
    }

    const row: Record<string, string | number> = {
      'Member ID': m.id,
      'QR Code': m.qrCode,
      'Full Name': `${m.firstName} ${m.lastName}`,
      Family: m.familyName,
      Status:
        m.status === 'Inactive' && m.inactiveReason
          ? `Inactive (${m.inactiveReason})`
          : m.status,
      Position: m.position,
    };

    filteredServices.forEach((srv) => {
      const isPresent = srv.presentMemberIds.includes(m.id);
      row[srv.date] = isPresent ? 'Present' : 'Absent';
    });

    row['Total Present'] = presentCount;
    row['Sundays Counted'] = filteredServices.length;
    rows.push(row);
  });

  const periodLabel =
    monthIndex === 'all' ? `Full Year ${year}` : `${MONTH_NAMES[monthIndex]} ${year}`;
  const dateLabel = hasSpecificDate ? formatShortDate(specificDate) : periodLabel;
  const label = hasSpecificDate
    ? specificDate
    : monthIndex === 'all'
    ? `${year}`
    : `${MONTH_NAMES[monthIndex]}_${year}`;
  const presenceSuffix =
    presenceFilter === 'Present'
      ? '_Present'
      : presenceFilter === 'Absent'
      ? '_Absent'
      : '';
  const presenceTag =
    presenceFilter !== 'all' ? ` · ${presenceFilter} only` : '';

  const subtitle =
    hasSpecificDate && filteredServices[0]
      ? `${formatShortDate(specificDate)} · ${filteredServices[0].serviceType} · ${rows.length.toLocaleString()} member(s)${presenceTag}`
      : `Member check-in roll across ${filteredServices.length} Sunday(s) · ${periodLabel}${presenceTag}`;

  return {
    id: `attendance-${label}${presenceSuffix}`,
    title: 'Sunday Attendance Sheet',
    subtitle,
    fileName: `Sanctuary_Attendance_${label}${presenceSuffix}.xlsx`,
    toastLabel: `Attendance Report (${dateLabel})`,
    sheets: [{ name: 'Sunday Attendance', rows }],
  };
}

export function buildMembersWorkbookSpec(
  members: Member[],
  filterLabel = 'All_Members',
  title = 'Members & Service Tenures'
): WorkbookExportSpec {
  const rows = members.map((m) => ({
    'Member ID': m.id,
    'QR Code': m.qrCode,
    'First Name': m.firstName,
    'Last Name': m.lastName,
    'Preferred Name': m.preferredName || '',
    Sex: m.sex || '',
    'Marital Status': m.maritalStatus || '',
    Family: m.familyName,
    'Household Role': m.householdRole,
    Birthday: m.birthday,
    Address: m.address,
    Phone: m.phone,
    Email: m.email || '',
    'Emergency Contact': m.emergencyContact || '',
    'Date Joined': m.joinedDate,
    'Baptism Date': m.baptismDate || '',
    'Ministry / Service Interests': m.ministryInterests || '',
    Status: m.status,
    'Inactive Reason':
      m.status === 'Inactive'
        ? m.inactiveReason === 'Deceased'
          ? 'Deceased (Patay)'
          : m.inactiveReason === 'Transferred'
          ? 'Transferred (Ning Transfer)'
          : m.inactiveReason || 'Other'
        : '',
    'Inactive Date': m.inactiveDate || '',
    'Membership Status': m.membershipStatus,
    'Pastor / Position': m.position,
    'Service Start Date': m.serviceStartDate,
    'Service End / Replaced Date': m.serviceEndDate || 'Present (Active)',
    'Whole Service Duration': formatServiceDuration(
      m.serviceStartDate,
      m.serviceEndDate || undefined
    ),
    'Replaced By (Successor)': m.replacedBy || '',
  }));

  return {
    id: `members-${filterLabel}`,
    title,
    subtitle: `${rows.length.toLocaleString()} member records including household roles and service tenures`,
    fileName: `MZCAF_Members_${filterLabel}.xlsx`,
    toastLabel: title,
    sheets: [{ name: 'Members Directory', rows }],
  };
}

export function buildTithesWorkbookSpec(
  tithes: TitheRecord[],
  year: number,
  monthIndex: number | 'all'
): WorkbookExportSpec {
  const filtered = tithes
    .filter((t) => {
      const [ty, tm] = t.sundayDate.split('-').map(Number);
      if (ty !== year) return false;
      if (monthIndex !== 'all' && tm - 1 !== monthIndex) return false;
      return true;
    })
    .sort((a, b) => a.sundayDate.localeCompare(b.sundayDate));

  const rows = filtered.map((t) => ({
    'Record ID': t.id,
    'Sunday Date': t.sundayDate,
    'Giving Type': t.category,
    'Collection Basis': 'Whole Congregation',
    'Amount (PHP)': t.amount,
    Method: t.method,
    Notes: t.notes || '',
  }));

  const periodLabel =
    monthIndex === 'all' ? `Full Year ${year}` : `${MONTH_NAMES[monthIndex]} ${year}`;
  const label =
    monthIndex === 'all' ? `${year}` : `${MONTH_NAMES[monthIndex]}_${year}`;

  return {
    id: 'tithes',
    title: 'Consolidated Giving Records',
    subtitle: `${rows.length.toLocaleString()} congregation giving entries · ${periodLabel}`,
    fileName: `Sanctuary_Giving_Records_${label}.xlsx`,
    toastLabel: `Weekly Giving Report (${periodLabel})`,
    sheets: [{ name: 'Giving Records', rows }],
  };
}

export function buildMasterWorkbookSpec(
  members: Member[],
  services: SundayService[],
  tithes: TitheRecord[],
  year: number,
  monthIndex: number | 'all',
  events: ChurchEvent[] = []
): WorkbookExportSpec {
  const memberRows = members.map((m) => ({
    'Member ID': m.id,
    'QR Code': m.qrCode,
    'Full Name': `${m.firstName} ${m.lastName}`,
    'Preferred Name': m.preferredName || '',
    Sex: m.sex || '',
    'Marital Status': m.maritalStatus || '',
    Family: m.familyName,
    Birthday: m.birthday,
    Address: m.address,
    Phone: m.phone,
    Email: m.email || '',
    'Emergency Contact': m.emergencyContact || '',
    'Date Joined': m.joinedDate,
    'Baptism Date': m.baptismDate || '',
    'Ministry Interests': m.ministryInterests || '',
    Status: m.status,
    'Inactive Reason': m.inactiveReason || '',
    'Membership Status': m.membershipStatus,
    'Pastor / Position': m.position,
    'Position Duration': formatServiceDuration(m.serviceStartDate),
  }));

  const filteredServices = services
    .filter((s) => {
      const [sy, sm] = s.date.split('-').map(Number);
      if (sy !== year) return false;
      if (monthIndex !== 'all' && sm - 1 !== monthIndex) return false;
      return true;
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const activeTotal = members.filter((m) => m.status === 'Active').length;
  const serviceRows = filteredServices.map((s) => ({
    'Sunday Date': s.date,
    'Service Type': s.serviceType,
    'Present Headcount': s.presentMemberIds.length,
    'Active Congregation': activeTotal,
    'Attendance Rate (%)':
      activeTotal > 0
        ? Math.round((s.presentMemberIds.length / activeTotal) * 1000) / 10
        : 0,
  }));

  const filteredTithes = tithes
    .filter((t) => {
      const [ty, tm] = t.sundayDate.split('-').map(Number);
      if (ty !== year) return false;
      if (monthIndex !== 'all' && tm - 1 !== monthIndex) return false;
      return true;
    })
    .sort((a, b) => a.sundayDate.localeCompare(b.sundayDate));

  const titheRows = filteredTithes.map((t) => ({
    'Record ID': t.id,
    'Sunday Date': t.sundayDate,
    'Giving Type': t.category,
    'Collection Basis': 'Whole Congregation',
    'Amount (PHP)': t.amount,
    Method: t.method,
    Notes: t.notes || '',
  }));

  const eventFinanceResult = filterEventsFinance(events, {
    year,
    monthIndex,
    statusFilter: 'all',
  });
  const eventFinanceRows = eventFinanceResult.transactions.map((item) => ({
    'Entry Date': item.tx.date,
    'Event Title': item.eventTitle,
    'Event Date': item.eventDate,
    'Event Status': item.eventStatus,
    Type: item.tx.type,
    Category: item.tx.category,
    Description: item.tx.description,
    Method: item.tx.method,
    'Handled By': item.tx.handledBy,
    'Amount (PHP)': item.tx.amount,
  }));

  const periodLabel =
    monthIndex === 'all' ? `Full Year ${year}` : `${MONTH_NAMES[monthIndex]} ${year}`;
  const label =
    monthIndex === 'all' ? `${year}` : `${MONTH_NAMES[monthIndex]}_${year}`;

  const sheets: WorkbookSheetPreview[] = [
    { name: 'Members', rows: memberRows },
    { name: 'Sunday Attendance', rows: serviceRows },
    { name: 'Giving Records', rows: titheRows },
  ];
  if (events.length > 0) {
    sheets.push({ name: 'Events Finance', rows: eventFinanceRows });
  }

  return {
    id: 'master-pack',
    title: 'Complete Church Board Pack',
    subtitle: `${sheets.length}-sheet workbook (Members, Sunday Attendance, Giving Records${
      events.length > 0 ? ', Events Finance' : ''
    }) · ${periodLabel}`,
    fileName: `Sanctuary_Master_Report_${label}.xlsx`,
    toastLabel: `Complete Board Pack (${periodLabel})`,
    sheets,
  };
}

export function buildGroupsWorkbookSpec(
  groups: ChurchGroup[],
  members: Member[]
): WorkbookExportSpec {
  const memberMap = new Map(members.map((m) => [m.id, m]));
  const summaryRows = groups.map((g) => ({
    'Group ID': g.id,
    'Group Name': g.name,
    Category: g.category,
    Leader: g.leaderName,
    Schedule: g.meetingSchedule,
    Location: g.location,
    'Enrolled Members': g.memberIds.length,
    Description: g.description,
  }));

  const rosterRows: Array<Record<string, string>> = [];
  groups.forEach((g) => {
    g.memberIds.forEach((mid) => {
      const m = memberMap.get(mid);
      if (!m) return;
      rosterRows.push({
        'Group Name': g.name,
        Category: g.category,
        'Member ID': m.id,
        'Member Name': `${m.firstName} ${m.lastName}`,
        Family: m.familyName,
        Phone: m.phone,
        Status: m.status,
      });
    });
  });

  return {
    id: 'groups',
    title: 'Groups & Ministries Rosters',
    subtitle: `${summaryRows.length} groups and ${rosterRows.length.toLocaleString()} roster placements across 2 sheets`,
    fileName: 'Sanctuary_Groups_Report.xlsx',
    toastLabel: 'Groups & Ministries Report',
    sheets: [
      { name: 'Groups Summary', rows: summaryRows },
      { name: 'Group Rosters', rows: rosterRows },
    ],
  };
}

export function buildFamiliesWorkbookSpec(
  members: Member[]
): WorkbookExportSpec {
  const familyMap = new Map<string, Member[]>();
  members.forEach((m) => {
    const key = m.familyName?.trim() || 'Unassigned Family';
    const list = familyMap.get(key) ?? [];
    list.push(m);
    familyMap.set(key, list);
  });

  const sortedFamilies = Array.from(familyMap.entries()).sort(([a], [b]) =>
    a.localeCompare(b)
  );

  const summaryRows = sortedFamilies.map(([familyName, famMembers]) => {
    const head =
      famMembers.find((m) => m.householdRole === 'Head') ?? famMembers[0];
    const activeCount = famMembers.filter((m) => m.status === 'Active').length;
    return {
      'Family Name': familyName,
      'Total Members': famMembers.length,
      'Active Members': activeCount,
      'Household Head / Contact': head
        ? `${head.firstName} ${head.lastName}`
        : '',
      'Primary Phone': head?.phone || '',
      Address: head?.address || '',
      'Household Members': famMembers
        .map((m) => `${m.firstName} ${m.lastName} (${m.householdRole})`)
        .join(', '),
    };
  });

  const memberBreakdownRows: Array<Record<string, string>> = [];
  sortedFamilies.forEach(([familyName, famMembers]) => {
    [...famMembers]
      .sort((a, b) => a.firstName.localeCompare(b.firstName))
      .forEach((m) => {
        memberBreakdownRows.push({
          'Family Name': familyName,
          'Member ID': m.id,
          'Full Name': `${m.firstName} ${m.lastName}`,
          'Household Role': m.householdRole,
          Sex: m.sex || '',
          'Marital Status': m.maritalStatus || '',
          Birthday: m.birthday,
          Phone: m.phone,
          Email: m.email || '',
          Status: m.status,
        });
      });
  });

  return {
    id: 'families',
    title: 'Families & Household Directory',
    subtitle: `${summaryRows.length} family households and ${memberBreakdownRows.length.toLocaleString()} member entries`,
    fileName: 'Sanctuary_Families_Directory.xlsx',
    toastLabel: 'Families & Household Directory',
    sheets: [
      { name: 'Families Summary', rows: summaryRows },
      { name: 'Family Members', rows: memberBreakdownRows },
    ],
  };
}

export function buildBirthdaysWorkbookSpec(
  members: Member[],
  year: number,
  monthIndex: number | 'all' = 'all'
): WorkbookExportSpec {
  const withBirthdays = members
    .filter((m) => {
      if (!m.birthday) return false;
      const parts = m.birthday.split('-').map(Number);
      if (parts.length < 3 || Number.isNaN(parts[1])) return false;
      if (monthIndex !== 'all' && parts[1] - 1 !== monthIndex) return false;
      return true;
    })
    .sort((a, b) => {
      const [, am, ad] = a.birthday.split('-').map(Number);
      const [, bm, bd] = b.birthday.split('-').map(Number);
      if (am !== bm) return am - bm;
      if (ad !== bd) return ad - bd;
      return `${a.lastName} ${a.firstName}`.localeCompare(
        `${b.lastName} ${b.firstName}`
      );
    });

  const rows = withBirthdays.map((m) => {
    const [, mm, dd] = m.birthday.split('-').map(Number);
    return {
      'Birth Month': MONTH_NAMES[(mm || 1) - 1] || '',
      Day: dd || '',
      Birthdate: m.birthday,
      'Full Name': `${m.firstName} ${m.lastName}`,
      [`Age (${year})`]: getAge(m.birthday, year),
      Family: m.familyName,
      'Household Role': m.householdRole,
      'Church Position': m.position,
      Phone: m.phone,
      Status: m.status,
    };
  });

  const monthlySummaryRows = MONTH_NAMES.map((monthName, idx) => {
    const inMonth = members.filter((m) => {
      if (!m.birthday) return false;
      const parts = m.birthday.split('-').map(Number);
      return parts[1] - 1 === idx;
    });
    return {
      'Birth Month': monthName,
      'Total Celebrants': inMonth.length,
      'Active Members': inMonth.filter((m) => m.status === 'Active').length,
    };
  });

  const sheetTitle =
    monthIndex === 'all'
      ? 'Birthdays Calendar'
      : `${MONTH_NAMES[monthIndex]} Birthdays`;

  const fileName =
    monthIndex === 'all'
      ? 'Sanctuary_Birthdays_Directory.xlsx'
      : `Sanctuary_Birthdays_${MONTH_NAMES[monthIndex]}_${year}.xlsx`;

  return {
    id: 'birthdays',
    title: 'Congregation Birthdays Directory',
    subtitle: `${rows.length.toLocaleString()} celebrant records plus monthly summary breakdown`,
    fileName,
    toastLabel: 'Complete Birthdays Directory',
    sheets: [
      { name: sheetTitle, rows },
      { name: 'Monthly Summary', rows: monthlySummaryRows },
    ],
  };
}

export interface EventFinanceFilterOptions {
  year: number;
  monthIndex: number | 'all';
  statusFilter?: 'all' | 'Upcoming' | 'Completed';
  eventId?: string;
  specificDate?: string;
  txTypeFilter?: 'all' | EventTransactionType;
  referenceToday?: string;
}

export interface FlattenedEventTransactionRow {
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventCategory: ChurchEvent['category'];
  eventStatus: 'Upcoming' | 'Completed';
  tx: EventTransaction;
}

export interface FilteredEventSummaryRow {
  event: ChurchEvent;
  status: 'Upcoming' | 'Completed';
  collected: number;
  spent: number;
  net: number;
  entriesCount: number;
}

export interface EventDateChoice {
  date: string;
  label: string;
  entryCount: number;
  eventCount: number;
}

export function getEffectiveEventStatus(
  ev: ChurchEvent,
  refToday = REFERENCE_TODAY
): 'Upcoming' | 'Completed' {
  return ev.status === 'Completed' || (ev.status !== 'Upcoming' && ev.date < refToday)
    ? 'Completed'
    : 'Upcoming';
}

function dateInReportPeriod(
  dateStr: string,
  year: number,
  monthIndex: number | 'all'
): boolean {
  const parts = dateStr.split('-').map(Number);
  if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
    return false;
  }
  if (parts[0] !== year) return false;
  if (monthIndex !== 'all' && parts[1] - 1 !== monthIndex) return false;
  return true;
}

export function filterEventsFinance(
  events: ChurchEvent[],
  options: EventFinanceFilterOptions
) {
  const {
    year,
    monthIndex,
    statusFilter = 'Upcoming',
    eventId = 'all',
    specificDate = 'all',
    txTypeFilter = 'all',
    referenceToday = REFERENCE_TODAY,
  } = options;

  const hasSpecificDay = Boolean(specificDate && specificDate !== 'all');

  const eventsInStatusAndPeriod = events
    .filter((ev) => {
      const status = getEffectiveEventStatus(ev, referenceToday);
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      const txs = ev.transactions || [];
      if (
        dateInReportPeriod(ev.date, year, monthIndex) ||
        txs.some((tx) => dateInReportPeriod(tx.date, year, monthIndex))
      ) {
        return true;
      }
      if (
        hasSpecificDay &&
        (ev.date === specificDate || txs.some((tx) => tx.date === specificDate))
      ) {
        return true;
      }
      return false;
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  // Build day options based on status+period (and selected event if one is chosen)
  const eventsForDayChoices =
    eventId && eventId !== 'all'
      ? eventsInStatusAndPeriod.filter((ev) => ev.id === eventId)
      : eventsInStatusAndPeriod;

  const dayMetaMap = new Map<string, { entryCount: number; eventCount: number }>();
  eventsForDayChoices.forEach((ev) => {
    if (dateInReportPeriod(ev.date, year, monthIndex)) {
      const prev = dayMetaMap.get(ev.date) || { entryCount: 0, eventCount: 0 };
      dayMetaMap.set(ev.date, { ...prev, eventCount: prev.eventCount + 1 });
    }
    (ev.transactions || []).forEach((tx) => {
      if (dateInReportPeriod(tx.date, year, monthIndex)) {
        const prev = dayMetaMap.get(tx.date) || { entryCount: 0, eventCount: 0 };
        dayMetaMap.set(tx.date, { ...prev, entryCount: prev.entryCount + 1 });
      }
    });
  });

  const availableDays: EventDateChoice[] = Array.from(dayMetaMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, meta]) => {
      const hints: string[] = [];
      if (meta.entryCount > 0) {
        hints.push(`${meta.entryCount} ${meta.entryCount === 1 ? 'entry' : 'entries'}`);
      }
      if (meta.eventCount > 0) {
        hints.push(meta.eventCount === 1 ? 'Event day' : `${meta.eventCount} events`);
      }
      return {
        date,
        entryCount: meta.entryCount,
        eventCount: meta.eventCount,
        label: `${formatShortDate(date)}${hints.length > 0 ? ` (${hints.join(' · ')})` : ''}`,
      };
    });

  const scopedEvents = eventsInStatusAndPeriod.filter((ev) => {
    if (eventId && eventId !== 'all' && ev.id !== eventId) return false;
    if (!hasSpecificDay) return true;
    const txs = ev.transactions || [];
    return ev.date === specificDate || txs.some((tx) => tx.date === specificDate);
  });

  const transactions: FlattenedEventTransactionRow[] = [];
  const eventSummaries: FilteredEventSummaryRow[] = [];
  let totalCollected = 0;
  let totalSpent = 0;
  let collectionCount = 0;
  let expenseCount = 0;

  scopedEvents.forEach((ev) => {
    const status = getEffectiveEventStatus(ev, referenceToday);
    const allTxs = ev.transactions || [];
    const hasExactTxOnDay =
      hasSpecificDay && allTxs.some((tx) => tx.date === specificDate);

    const matchingTxs = allTxs.filter((tx) => {
      if (txTypeFilter !== 'all' && tx.type !== txTypeFilter) return false;
      if (hasSpecificDay) {
        if (hasExactTxOnDay) return tx.date === specificDate;
        return ev.date === specificDate;
      }
      return (
        dateInReportPeriod(tx.date, year, monthIndex) ||
        dateInReportPeriod(ev.date, year, monthIndex)
      );
    });

    let evCollected = 0;
    let evSpent = 0;
    matchingTxs.forEach((tx) => {
      if (tx.type === 'Collection') {
        evCollected += tx.amount;
        totalCollected += tx.amount;
        collectionCount += 1;
      } else {
        evSpent += tx.amount;
        totalSpent += tx.amount;
        expenseCount += 1;
      }
      transactions.push({
        eventId: ev.id,
        eventTitle: ev.title,
        eventDate: ev.date,
        eventCategory: ev.category,
        eventStatus: status,
        tx,
      });
    });

    eventSummaries.push({
      event: ev,
      status,
      collected: evCollected,
      spent: evSpent,
      net: evCollected - evSpent,
      entriesCount: matchingTxs.length,
    });
  });

  transactions.sort((a, b) => b.tx.date.localeCompare(a.tx.date));

  return {
    availableEvents: eventsInStatusAndPeriod,
    availableDays,
    scopedEvents,
    transactions,
    eventSummaries,
    totalCollected,
    totalSpent,
    netFunds: totalCollected - totalSpent,
    collectionCount,
    expenseCount,
  };
}

export function buildEventsFinanceWorkbookSpec(
  events: ChurchEvent[],
  options: EventFinanceFilterOptions
): WorkbookExportSpec {
  const {
    year,
    monthIndex,
    statusFilter = 'Upcoming',
    eventId = 'all',
    specificDate = 'all',
    txTypeFilter = 'all',
  } = options;

  const result = filterEventsFinance(events, options);
  const selectedEvent =
    eventId !== 'all' ? events.find((e) => e.id === eventId) : undefined;

  const transactionRows = result.transactions.map((item) => ({
    'Entry Date': item.tx.date,
    'Event Title': item.eventTitle,
    'Event Date': item.eventDate,
    'Event Status': item.eventStatus,
    Type: item.tx.type,
    Category: item.tx.category,
    Description: item.tx.description,
    Method: item.tx.method,
    'Handled By': item.tx.handledBy,
    'Amount (PHP)': item.tx.amount,
  }));

  const summaryRows = result.eventSummaries.map((item) => ({
    'Event Date': item.event.date,
    'Event Title': item.event.title,
    Category: item.event.category,
    Status: item.status,
    'Budget Target (PHP)': item.event.budgetTarget ?? 0,
    'Total Collections (PHP)': item.collected,
    'Total Expenses (PHP)': item.spent,
    'Net Funds (PHP)': item.net,
    'Entries Count': item.entriesCount,
  }));

  const periodLabel =
    monthIndex === 'all' ? `Full Year ${year}` : `${MONTH_NAMES[monthIndex]} ${year}`;
  const scopeLabel =
    statusFilter === 'Upcoming'
      ? 'Upcoming Events'
      : statusFilter === 'Completed'
      ? 'Completed Events'
      : 'All Events';
  const eventLabel = selectedEvent ? selectedEvent.title : scopeLabel;
  const dayLabel =
    specificDate && specificDate !== 'all'
      ? formatShortDate(specificDate)
      : periodLabel;

  const slugEvent = selectedEvent
    ? selectedEvent.title
        .replace(/[^a-z0-9]+/gi, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 32)
    : statusFilter === 'Upcoming'
    ? 'Upcoming_Events'
    : statusFilter === 'Completed'
    ? 'Completed_Events'
    : 'All_Events';

  const daySlug =
    specificDate && specificDate !== 'all'
      ? specificDate
      : monthIndex === 'all'
      ? `${year}`
      : `${MONTH_NAMES[monthIndex]}_${year}`;

  const typeSuffix =
    txTypeFilter === 'Collection'
      ? '_Collections'
      : txTypeFilter === 'Expense'
      ? '_Expenses'
      : '';

  return {
    id: `events-finance-${slugEvent}-${daySlug}${typeSuffix}`,
    title: 'Events Collections & Expenses',
    subtitle: `${eventLabel} · ${dayLabel} · ${transactionRows.length} ${
      transactionRows.length === 1 ? 'entry' : 'entries'
    }`,
    fileName: `MZCAF_Event_Finance_${slugEvent}_${daySlug}${typeSuffix}.xlsx`,
    toastLabel: `Event Collections & Expenses (${eventLabel})`,
    sheets: [
      { name: 'Collections & Expenses', rows: transactionRows },
      { name: 'Events Summary', rows: summaryRows },
    ],
  };
}

// Direct export wrappers preserved for existing callers (e.g. BirthdaysView, AttendanceView, MembersView, TithesView)
export function exportAttendanceExcel(
  members: Member[],
  services: SundayService[],
  year: number,
  monthIndex: number | 'all'
) {
  downloadWorkbookFromSpec(
    buildAttendanceWorkbookSpec(members, services, year, monthIndex)
  );
}

export function exportMembersExcel(
  members: Member[],
  filterLabel = 'All_Members'
) {
  downloadWorkbookFromSpec(buildMembersWorkbookSpec(members, filterLabel));
}

export function exportTithesExcel(
  tithes: TitheRecord[],
  year: number,
  monthIndex: number | 'all'
) {
  downloadWorkbookFromSpec(buildTithesWorkbookSpec(tithes, year, monthIndex));
}

export function exportMasterWorkbook(
  members: Member[],
  services: SundayService[],
  tithes: TitheRecord[],
  year: number,
  monthIndex: number | 'all'
) {
  downloadWorkbookFromSpec(
    buildMasterWorkbookSpec(members, services, tithes, year, monthIndex)
  );
}

export function exportGroupsExcel(groups: ChurchGroup[], members: Member[]) {
  downloadWorkbookFromSpec(buildGroupsWorkbookSpec(groups, members));
}

export function exportFamiliesExcel(members: Member[]) {
  downloadWorkbookFromSpec(buildFamiliesWorkbookSpec(members));
}

export function exportBirthdaysExcel(
  members: Member[],
  year: number,
  monthIndex: number | 'all' = 'all'
) {
  downloadWorkbookFromSpec(buildBirthdaysWorkbookSpec(members, year, monthIndex));
}
