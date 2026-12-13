import React, { useMemo, useState } from 'react';
import {
  Cake,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
  Send,
} from 'lucide-react';
import { Member } from '../types/church';
import {
  formatMonthDay,
  getAge,
  getBirthdaysForFilter,
  MONTH_NAMES,
  SHORT_MONTH_NAMES,
} from '../utils/churchHelpers';
import { REFERENCE_TODAY } from '../data/seedData';
import { PaginationBar } from './PaginationBar';
import { birthdaysViewStyles as styles } from '../styles/BirthdaysView.styles';

interface BirthdaysViewProps {
  members: Member[];
  selectedYear: number;
  selectedMonth: number | 'all';
  sentGreetingMemberIds: Set<string>;
  onSendBirthdayGreeting: (member: Member) => void;
  onNavigateToFamily: (familyName: string) => void;
}

type BirthdayFilterMode = 'weekly' | 'monthly' | 'all' | 'milestones';

const MILESTONE_AGES = new Set([18, 21, 30, 40, 50, 60, 70, 75, 80, 85, 90, 95, 100]);

export const BirthdaysView: React.FC<BirthdaysViewProps> = ({
  members,
  selectedYear,
  selectedMonth,
  sentGreetingMemberIds,
  onSendBirthdayGreeting,
  onNavigateToFamily,
}) => {
  const defaultMonth = selectedMonth === 'all' ? 11 : selectedMonth;
  const [filterMode, setFilterMode] = useState<BirthdayFilterMode>('weekly');
  const [monthIndex, setMonthIndex] = useState<number>(defaultMonth);
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null); // "MM-DD"
  const [showCalendar, setShowCalendar] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const activeMembers = useMemo(
    () => members.filter((m) => m.status === 'Active'),
    [members]
  );

  const weeklyCelebrants = useMemo(
    () => getBirthdaysForFilter(activeMembers, 'weekly', monthIndex, REFERENCE_TODAY),
    [activeMembers, monthIndex]
  );

  const monthlyCelebrants = useMemo(
    () => getBirthdaysForFilter(activeMembers, 'monthly', monthIndex, REFERENCE_TODAY),
    [activeMembers, monthIndex]
  );

  const allYearSorted = useMemo(() => {
    return [...activeMembers].sort((a, b) =>
      a.birthday.slice(5).localeCompare(b.birthday.slice(5))
    );
  }, [activeMembers]);

  const milestoneCelebrants = useMemo(() => {
    return allYearSorted.filter((m) =>
      MILESTONE_AGES.has(getAge(m.birthday, selectedYear))
    );
  }, [allYearSorted, selectedYear]);

  const monthBreakdown = useMemo(() => {
    return SHORT_MONTH_NAMES.map((shortName, idx) => {
      const count = activeMembers.filter(
        (m) => Number(m.birthday.split('-')[1]) - 1 === idx
      ).length;
      return { shortName, idx, count };
    });
  }, [activeMembers]);

  // Calendar days for monthIndex + selectedYear
  const calendarDays = useMemo(() => {
    const firstDay = new Date(selectedYear, monthIndex, 1).getDay();
    const totalDays = new Date(selectedYear, monthIndex + 1, 0).getDate();
    const monthStr = String(monthIndex + 1).padStart(2, '0');

    const countByMonthDay = new Map<string, number>();
    for (const m of activeMembers) {
      const mmdd = m.birthday.slice(5);
      if (mmdd.startsWith(`${monthStr}-`)) {
        countByMonthDay.set(mmdd, (countByMonthDay.get(mmdd) || 0) + 1);
      }
    }

    const cells: Array<{
      mmdd: string | null;
      dayNum: number | null;
      count: number;
    }> = [];

    for (let i = 0; i < firstDay; i += 1) {
      cells.push({ mmdd: null, dayNum: null, count: 0 });
    }
    for (let d = 1; d <= totalDays; d += 1) {
      const mmdd = `${monthStr}-${String(d).padStart(2, '0')}`;
      cells.push({
        mmdd,
        dayNum: d,
        count: countByMonthDay.get(mmdd) || 0,
      });
    }
    return cells;
  }, [selectedYear, monthIndex, activeMembers]);

  const baseList = useMemo(() => {
    if (selectedDayKey) {
      return allYearSorted.filter((m) => m.birthday.slice(5) === selectedDayKey);
    }
    switch (filterMode) {
      case 'weekly':
        return weeklyCelebrants;
      case 'monthly':
        return monthlyCelebrants;
      case 'milestones':
        return milestoneCelebrants;
      case 'all':
      default:
        return allYearSorted;
    }
  }, [
    selectedDayKey,
    filterMode,
    weeklyCelebrants,
    monthlyCelebrants,
    milestoneCelebrants,
    allYearSorted,
  ]);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return baseList;
    return baseList.filter(
      (m) =>
        `${m.firstName} ${m.lastName}`.toLowerCase().includes(q) ||
        (m.preferredName || '').toLowerCase().includes(q) ||
        m.familyName.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q)
    );
  }, [baseList, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredList.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedList = filteredList.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const getWeekdayForYear = (birthdayStr: string) => {
    const [, mStr, dStr] = birthdayStr.split('-');
    const date = new Date(selectedYear, Number(mStr) - 1, Number(dStr));
    return new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date);
  };

  const handleExportCsv = () => {
    const headers = [
      'Full Name',
      'Birthday',
      `Age (${selectedYear})`,
      'Family',
      'Phone',
    ];
    const rows = filteredList.map((m) => [
      `"${m.firstName} ${m.lastName}"`,
      `"${formatMonthDay(m.birthday)}"`,
      String(getAge(m.birthday, selectedYear)),
      `"${m.familyName}"`,
      `"${m.phone}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MZCAF_Birthdays_${filterMode}_${selectedYear}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const tabs: Array<{ id: BirthdayFilterMode; label: string; count: number }> = [
    { id: 'weekly', label: 'This Week', count: weeklyCelebrants.length },
    { id: 'monthly', label: 'By Month', count: monthlyCelebrants.length },
    { id: 'all', label: 'All Year', count: allYearSorted.length },
    { id: 'milestones', label: 'Milestones', count: milestoneCelebrants.length },
  ];

  return (
    <div className={styles.container}>
      {/* Interactive Birthday Calendar */}
      {showCalendar && (
        <section className={styles.calendarCard}>
          <div className={styles.calendarHeader}>
            <div className={styles.calendarNavGroup}>
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => {
                  setMonthIndex((prev) => (prev === 0 ? 11 : prev - 1));
                  setSelectedDayKey(null);
                  setFilterMode('monthly');
                  setPage(1);
                }}
                className={styles.calendarNavBtn}
              >
                <ChevronLeft className={styles.btnIcon} />
              </button>
              <span className={styles.calendarMonthTitle}>
                {MONTH_NAMES[monthIndex]} {selectedYear}
              </span>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => {
                  setMonthIndex((prev) => (prev === 11 ? 0 : prev + 1));
                  setSelectedDayKey(null);
                  setFilterMode('monthly');
                  setPage(1);
                }}
                className={styles.calendarNavBtn}
              >
                <ChevronRight className={styles.btnIcon} />
              </button>
            </div>

            <div className={styles.calendarRight}>
              <span className={styles.legendItem}>
                <span className={styles.legendSwatch} />
                <span>Has Birthday</span>
              </span>
              {selectedDayKey && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDayKey(null);
                    setPage(1);
                  }}
                  className={styles.clearDayBtn}
                >
                  Show all ({MONTH_NAMES[monthIndex]})
                </button>
              )}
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
                if (!cell.mmdd || cell.dayNum === null) {
                  return (
                    <div key={`empty-${idx}`} className={styles.calendarEmptyCell} />
                  );
                }
                const isSelected = selectedDayKey === cell.mmdd;
                return (
                  <button
                    key={cell.mmdd}
                    type="button"
                    disabled={cell.count === 0}
                    onClick={() => {
                      setSelectedDayKey((prev) =>
                        prev === cell.mmdd ? null : cell.mmdd
                      );
                      setPage(1);
                    }}
                    className={styles.calendarDayBtn(isSelected, cell.count)}
                  >
                    <span className={styles.calendarDayNum}>{cell.dayNum}</span>
                    {cell.count > 0 && (
                      <span className={styles.calendarDayCount(isSelected)}>
                        {cell.count} {cell.count === 1 ? 'bday' : 'bdays'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Main Birthdays Card */}
      <section className={styles.card}>
        <div className={styles.toolbar}>
          <div className={styles.toolbarLeft}>
            <div className={styles.segmentedTrack}>
              {tabs.map((tab) => {
                const active = !selectedDayKey && filterMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setSelectedDayKey(null);
                      setFilterMode(tab.id);
                      setPage(1);
                    }}
                    className={styles.segmentedBtn(active)}
                  >
                    <span>{tab.label}</span>
                    <span className={styles.segmentedCount(active)}>
                      ({tab.count})
                    </span>
                  </button>
                );
              })}
            </div>

            {filterMode === 'monthly' && !selectedDayKey && (
              <select
                value={monthIndex}
                onChange={(e) => {
                  setMonthIndex(Number(e.target.value));
                  setSelectedDayKey(null);
                  setPage(1);
                }}
                aria-label="Select month"
                className={styles.monthSelect}
              >
                {MONTH_NAMES.map((mName, idx) => (
                  <option key={mName} value={idx}>
                    {mName}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={() => setShowCalendar((prev) => !prev)}
              className={styles.calendarToggleBtn(showCalendar)}
            >
              <CalendarDays className={styles.btnIcon} />
              <span>Calendar</span>
            </button>
          </div>

          <div className={styles.toolbarRight}>
            <div className={styles.searchWrap}>
              <Search className={styles.searchIcon} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name or family..."
                className={styles.searchInput}
              />
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className={styles.exportBtn}
            >
              <Download className={styles.exportIcon} />
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* Slim 12-Month Strip (All Year mode only) */}
        {filterMode === 'all' && !selectedDayKey && (
          <div className={styles.monthStrip}>
            <div className={styles.monthGrid}>
              {monthBreakdown.map((item) => (
                <button
                  key={item.shortName}
                  type="button"
                  onClick={() => {
                    setMonthIndex(item.idx);
                    setFilterMode('monthly');
                    setPage(1);
                  }}
                  className={styles.monthTile(item.idx === monthIndex)}
                >
                  <p className={styles.monthTileName}>{item.shortName}</p>
                  <p className={styles.monthTileCount}>{item.count}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Celebrants Table with Separate Family & Phone Columns */}
        {filteredList.length === 0 ? (
          <div className={styles.emptyState}>
            <Cake className={styles.emptyIcon} />
            <p className={styles.emptyTitle}>No birthdays found.</p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead className={styles.thead}>
                <tr className={styles.theadRow}>
                  <th className={styles.th}>Date</th>
                  <th className={styles.th}>Member</th>
                  <th className={styles.th}>Age</th>
                  <th className={styles.th}>Family</th>
                  <th className={styles.th}>Phone</th>
                  <th className={styles.thRight}>Greeting</th>
                </tr>
              </thead>
              <tbody className={styles.tbody}>
                {paginatedList.map((m) => {
                  const age = getAge(m.birthday, selectedYear);
                  const isMilestone = MILESTONE_AGES.has(age);
                  const alreadySent = sentGreetingMemberIds.has(m.id);
                  return (
                    <tr key={m.id} className={styles.tr}>
                      <td className={styles.tdDate}>
                        <span className={styles.birthdayDate}>
                          {formatMonthDay(m.birthday)}
                        </span>
                        <span className={styles.birthdayWeekday}>
                          {getWeekdayForYear(m.birthday)}
                        </span>
                      </td>

                      <td className={styles.tdMember}>
                        <div className={styles.celebrantName}>
                          {m.firstName} {m.lastName}
                        </div>
                        <div className={styles.celebrantMeta}>
                          <span>{m.position}</span>
                          {alreadySent && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className={styles.remindedMetaTag}>
                                <CheckCircle2 className={styles.remindedMetaIcon} />
                                <span>Reminded</span>
                              </span>
                            </>
                          )}
                        </div>
                      </td>

                      <td className={styles.tdAge}>
                        <span className={styles.ageText}>{age}</span>
                        {isMilestone && (
                          <span className={styles.milestoneText}>
                            · Milestone
                          </span>
                        )}
                      </td>

                      <td className={styles.tdFamily}>
                        <button
                          type="button"
                          onClick={() => onNavigateToFamily(m.familyName)}
                          className={styles.familyBtn}
                        >
                          {m.familyName}
                        </button>
                      </td>

                      <td className={styles.tdPhone}>{m.phone || '—'}</td>

                      <td className={styles.tdAction}>
                        <button
                          type="button"
                          onClick={() => onSendBirthdayGreeting(m)}
                          disabled={alreadySent}
                          className={styles.greetingBtn(alreadySent)}
                        >
                          {alreadySent ? (
                            <>
                              <CheckCircle2 className={styles.greetingIcon} />
                              <span>Reminded</span>
                            </>
                          ) : (
                            <>
                              <Send className={styles.sendGreetingIcon} />
                              <span>Greet</span>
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
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredList.length}
          pageSize={pageSize}
          itemLabel="celebrants"
          onPageChange={setPage}
          variant="footer"
        />
      </section>
    </div>
  );
};
