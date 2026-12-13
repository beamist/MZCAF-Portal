import { Member, SundayService } from '../types/church';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function parseISODate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return '—';
  const d = parseISODate(dateStr);
  return `${SHORT_MONTH_NAMES[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

export function formatMonthDay(dateStr: string): string {
  if (!dateStr) return '—';
  const d = parseISODate(dateStr);
  return `${SHORT_MONTH_NAMES[d.getMonth()]} ${d.getDate()}`;
}

export function formatCurrency(amount: number): string {
  return `₱${amount.toLocaleString('en-PH', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function formatServiceDuration(
  startDateStr: string,
  endDateOrRefStr = '2026-12-11'
): string {
  if (!startDateStr) return '—';
  const start = parseISODate(startDateStr);
  const end = parseISODate(endDateOrRefStr);
  let totalMonths =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth());
  if (end.getDate() < start.getDate()) {
    totalMonths -= 1;
  }
  if (totalMonths <= 0) return '< 1 mo';
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  if (years === 0) return `${months} mo${months === 1 ? '' : 's'}`;
  if (months === 0) return `${years} yr${years === 1 ? '' : 's'}`;
  return `${years}y ${months}m`;
}

export function formatServiceSpan(
  startDateStr: string,
  endDateStr?: string,
  referenceDateStr = '2026-12-11'
): string {
  if (!startDateStr) return '—';
  const startLabel = `${SHORT_MONTH_NAMES[parseISODate(startDateStr).getMonth()]} ${startDateStr.slice(0, 4)}`;
  const endLabel = endDateStr
    ? `${SHORT_MONTH_NAMES[parseISODate(endDateStr).getMonth()]} ${endDateStr.slice(0, 4)}`
    : 'Present';
  const duration = formatServiceDuration(
    startDateStr,
    endDateStr || referenceDateStr
  );
  return `${startLabel} – ${endLabel} (${duration})`;
}

export function getAge(
  birthdayStr: string,
  referenceYear = 2026
): number {
  const [y] = birthdayStr.split('-').map(Number);
  return Math.max(0, referenceYear - y);
}

export function getSundaysInMonth(year: number, monthIndex: number): string[] {
  const sundays: string[] = [];
  const d = new Date(year, monthIndex, 1);
  while (d.getMonth() === monthIndex) {
    if (d.getDay() === 0) {
      sundays.push(toISODate(d));
    }
    d.setDate(d.getDate() + 1);
  }
  return sundays;
}

export function getAllSundaysBetween(
  startYear: number,
  endYear: number
): string[] {
  const sundays: string[] = [];
  const current = new Date(startYear, 0, 1);
  while (current.getDay() !== 0) {
    current.setDate(current.getDate() + 1);
  }
  const end = new Date(endYear, 11, 31);
  while (current <= end) {
    sundays.push(toISODate(current));
    current.setDate(current.getDate() + 7);
  }
  return sundays;
}

export interface ConsecutiveAbsenceInfo {
  member: Member;
  consecutiveSundays: number;
  lastAttendedDate: string | null;
  missedDates: string[];
}

export function getMembersWithConsecutiveAbsences(
  members: Member[],
  services: SundayService[],
  referenceDateStr = '2026-12-11',
  minConsecutive = 2
): ConsecutiveAbsenceInfo[] {
  // Only evaluate completed Sundays on or before referenceDateStr
  const completedServices = services
    .filter((s) => s.date <= referenceDateStr)
    .sort((a, b) => (a.date < b.date ? 1 : -1)); // newest first

  if (completedServices.length === 0) return [];

  const presentSets = completedServices.map((s) => ({
    date: s.date,
    set: new Set(s.presentMemberIds),
  }));

  const alerts: ConsecutiveAbsenceInfo[] = [];

  for (const member of members) {
    if (member.status !== 'Active') continue;
    // Skip members who joined after the latest completed Sunday
    if (member.joinedDate > completedServices[0].date) continue;

    let streak = 0;
    const missedDates: string[] = [];
    let lastAttendedDate: string | null = null;

    for (let i = 0; i < presentSets.length; i++) {
      const { date, set } = presentSets[i];
      if (member.joinedDate > date) break;

      if (set.has(member.id)) {
        lastAttendedDate = date;
        break;
      } else {
        streak += 1;
        missedDates.push(date);
      }
    }

    if (streak >= minConsecutive) {
      // If we broke early or didn't find lastAttendedDate within recent slice, keep scanning
      if (!lastAttendedDate) {
        for (let j = streak; j < presentSets.length; j++) {
          if (presentSets[j].set.has(member.id)) {
            lastAttendedDate = presentSets[j].date;
            break;
          }
        }
      }
      alerts.push({
        member,
        consecutiveSundays: streak,
        lastAttendedDate,
        missedDates,
      });
    }
  }

  return alerts.sort((a, b) => b.consecutiveSundays - a.consecutiveSundays);
}

export function getBirthdaysForFilter(
  members: Member[],
  mode: 'weekly' | 'monthly',
  selectedMonth: number,
  referenceDateStr = '2026-12-11'
): Member[] {
  const activeMembers = members.filter((m) => m.status === 'Active');
  const ref = parseISODate(referenceDateStr);

  if (mode === 'monthly') {
    return activeMembers
      .filter((m) => {
        const [, mStr] = m.birthday.split('-');
        return Number(mStr) - 1 === selectedMonth;
      })
      .sort((a, b) => {
        const da = Number(a.birthday.split('-')[2]);
        const db = Number(b.birthday.split('-')[2]);
        return da - db;
      });
  }

  // Weekly mode: 7-day window starting Sunday of reference week (Dec 6 - Dec 12, 2026)
  const weekStart = new Date(ref);
  weekStart.setDate(ref.getDate() - ref.getDay());
  const validMonthDays = new Set<string>();
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    const key = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    validMonthDays.add(key);
  }

  return activeMembers
    .filter((m) => validMonthDays.has(m.birthday.slice(5)))
    .sort((a, b) => a.birthday.slice(5).localeCompare(b.birthday.slice(5)));
}
