import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpenCheck,
  CalendarDays,
  CreditCard,
  Plus,
  Search,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  Member,
  PaymentMethod,
  STANDARD_GIVING_TYPES,
  SundayService,
  TitheRecord,
} from '../types/church';
import {
  formatCurrency,
  formatShortDate,
  MONTH_NAMES,
} from '../utils/churchHelpers';
import { tithesViewStyles as styles } from '../styles/TithesView.styles';

interface TithesViewProps {
  tithes: TitheRecord[];
  members?: Member[];
  services: SundayService[];
  selectedYear: number;
  selectedMonth: number | 'all';
  onChangeYear: (year: number) => void;
  onChangeMonth: (month: number | 'all') => void;
  onAddTitheRecord: (record: Omit<TitheRecord, 'id' | 'recordedAt'>) => void;
}

const METHODS: PaymentMethod[] = ['Cash', 'GCash / Bank', 'Check'];

export const TithesView: React.FC<TithesViewProps> = ({
  tithes,
  services,
  selectedYear,
  selectedMonth,
  onChangeYear,
  onChangeMonth,
  onAddTitheRecord,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [methodFilter, setMethodFilter] = useState<'all' | PaymentMethod>('all');
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states (whole-congregation giving per type)
  const [sundayDate, setSundayDate] = useState('2026-12-06');
  const [category, setCategory] = useState<string>('Tithes');
  const [customCategory, setCustomCategory] = useState('');
  const [amount, setAmount] = useState('5000');
  const [method, setMethod] = useState<PaymentMethod>('Cash');
  const [notes, setNotes] = useState('');

  const pageSize = 10;

  const periodLabel =
    selectedMonth === 'all'
      ? `Full Year ${selectedYear}`
      : `${MONTH_NAMES[selectedMonth]} ${selectedYear}`;

  const allGivingTypes = useMemo(() => {
    const set = new Set<string>(STANDARD_GIVING_TYPES);
    for (const t of tithes) {
      if (t.category) set.add(t.category);
    }
    return Array.from(set);
  }, [tithes]);

  const availableSundays = useMemo(
    () =>
      services
        .filter((s) => s.date.startsWith(String(selectedYear)))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [services, selectedYear]
  );

  // Records matching selected year & month (before category/method/search filters)
  const periodGiving = useMemo(() => {
    return tithes.filter((t) => {
      const [y, m] = t.sundayDate.split('-').map(Number);
      if (y !== selectedYear) return false;
      if (selectedMonth !== 'all' && m - 1 !== selectedMonth) return false;
      return true;
    });
  }, [tithes, selectedYear, selectedMonth]);

  const filteredGiving = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return periodGiving
      .filter((t) => {
        if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
        if (methodFilter !== 'all' && t.method !== methodFilter) return false;
        if (!q) return true;
        return (
          t.category.toLowerCase().includes(q) ||
          (t.notes || '').toLowerCase().includes(q) ||
          t.method.toLowerCase().includes(q) ||
          t.sundayDate.includes(q)
        );
      })
      .sort((a, b) => b.sundayDate.localeCompare(a.sundayDate));
  }, [periodGiving, categoryFilter, methodFilter, searchQuery]);

  // Period totals per giving type (based on period + method filter so category cards remain clickable)
  const typeTotals = useMemo(() => {
    const map = new Map<string, { type: string; total: number; count: number }>();
    for (const gt of allGivingTypes) {
      map.set(gt, { type: gt, total: 0, count: 0 });
    }

    for (const t of periodGiving) {
      if (methodFilter !== 'all' && t.method !== methodFilter) continue;
      const prev = map.get(t.category) || {
        type: t.category,
        total: 0,
        count: 0,
      };
      map.set(t.category, {
        type: t.category,
        total: prev.total + t.amount,
        count: prev.count + 1,
      });
    }

    return Array.from(map.values())
      .filter((item) => STANDARD_GIVING_TYPES.includes(item.type) || item.count > 0)
      .sort((a, b) => b.total - a.total);
  }, [allGivingTypes, periodGiving, methodFilter]);

  const methodTotal = useMemo(
    () => typeTotals.reduce((sum, item) => sum + item.total, 0),
    [typeTotals]
  );

  // KPI summary stats based on filteredGiving
  const stats = useMemo(() => {
    let grandTotal = 0;
    let cashTotal = 0;
    let gcashTotal = 0;
    let checkTotal = 0;
    const sundayTotals = new Map<string, number>();

    for (const t of filteredGiving) {
      grandTotal += t.amount;
      if (t.method === 'Cash') cashTotal += t.amount;
      else if (t.method === 'GCash / Bank') gcashTotal += t.amount;
      else if (t.method === 'Check') checkTotal += t.amount;
      sundayTotals.set(
        t.sundayDate,
        (sundayTotals.get(t.sundayDate) || 0) + t.amount
      );
    }

    const sundayCount = sundayTotals.size;
    const avgPerSunday =
      sundayCount > 0 ? Math.round(grandTotal / sundayCount) : 0;

    let topType: { type: string; total: number; count: number } | null = null;
    for (const item of typeTotals) {
      if (!topType || item.total > topType.total) {
        topType = item;
      }
    }

    const topTypePct =
      topType && methodTotal > 0
        ? Math.round((topType.total / methodTotal) * 100)
        : 0;

    const nonCashTotal = gcashTotal + checkTotal;
    const nonCashPct =
      grandTotal > 0 ? Math.round((nonCashTotal / grandTotal) * 100) : 0;

    return {
      grandTotal,
      sundayCount,
      avgPerSunday,
      topType,
      topTypePct,
      cashTotal,
      gcashTotal,
      checkTotal,
      nonCashPct,
    };
  }, [filteredGiving, typeTotals, methodTotal]);

  const totalPages = Math.max(1, Math.ceil(filteredGiving.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedGiving = filteredGiving.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) return;

    const finalType =
      category === '__custom__' ? customCategory.trim() : category;
    if (!finalType) return;

    onAddTitheRecord({
      sundayDate,
      category: finalType,
      amount: numericAmount,
      method,
      notes: notes.trim() || `Consolidated ${finalType} collection`,
    });

    setShowAddModal(false);
    setCategory('Tithes');
    setCustomCategory('');
    setAmount('5000');
    setNotes('');
  };

  return (
    <div className={styles.container}>
      {/* 4-Column KPI Summary Strip */}
      <div className={styles.kpiGrid}>
        <div className={styles.kpiCardGold}>
          <div className={styles.kpiTopRow}>
            <p className={styles.kpiLabel}>
              Total Stewardship Collection
            </p>
            <div className={styles.kpiIconBoxGold}>
              <BookOpenCheck className={styles.kpiIcon} />
            </div>
          </div>
          <p className={styles.kpiValueGold}>
            {formatCurrency(stats.grandTotal)}
          </p>
          <p className={styles.kpiSubtextTabular}>
            {filteredGiving.length.toLocaleString()} entries · {periodLabel}
          </p>
        </div>

        <div className={styles.kpiCardNavy}>
          <div className={styles.kpiTopRow}>
            <p className={styles.kpiLabel}>
              Average per Sunday
            </p>
            <div className={styles.kpiIconBoxNavy}>
              <TrendingUp className={styles.kpiIcon} />
            </div>
          </div>
          <p className={styles.kpiValueDark}>
            {formatCurrency(stats.avgPerSunday)}
          </p>
          <p className={styles.kpiSubtextTabular}>
            Across {stats.sundayCount} Sunday{' '}
            {stats.sundayCount === 1 ? 'service' : 'services'}
          </p>
        </div>

        <div className={styles.kpiCardGreen}>
          <div className={styles.kpiTopRow}>
            <p className={styles.kpiLabel}>
              Leading Giving Fund
            </p>
            <div className={styles.kpiIconBoxGreen}>
              <Award className={styles.kpiIcon} />
            </div>
          </div>
          <p className={styles.kpiValueGreen}>
            {stats.topType && stats.topType.total > 0
              ? stats.topType.type
              : '—'}
          </p>
          <p className={styles.kpiSubtextTruncate}>
            {stats.topType && stats.topType.total > 0
              ? `${formatCurrency(stats.topType.total)} (${stats.topTypePct}% of period)`
              : 'No collections recorded'}
          </p>
        </div>

        <div className={styles.kpiCardBlue}>
          <div className={styles.kpiTopRow}>
            <p className={styles.kpiLabel}>
              Cash vs Digital / Check
            </p>
            <div className={styles.kpiIconBoxBlue}>
              <CreditCard className={styles.kpiIcon} />
            </div>
          </div>
          <p className={styles.kpiValueDark}>
            {100 - stats.nonCashPct}% Cash
          </p>
          <p className={styles.kpiSubtextTruncate}>
            {formatCurrency(stats.gcashTotal)} GCash/Bank ·{' '}
            {formatCurrency(stats.checkTotal)} Check
          </p>
        </div>
      </div>

      {/* Clean Filter & Action Toolbar */}
      <div className={styles.toolbarCard}>
        <div className={styles.toolbarTopRow}>
          {/* Payment Method Segmented Filter */}
          <div className={styles.methodTrack}>
            {(['all', ...METHODS] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMethodFilter(m);
                  setPage(1);
                }}
                className={styles.methodBtn(methodFilter === m)}
              >
                {m === 'all' ? 'All Methods' : m}
              </button>
            ))}
          </div>

          {/* Period Selectors & Primary Action */}
          <div className={styles.periodActionsRow}>
            <div className={styles.yearWrap}>
              <CalendarDays className={styles.yearIcon} />
              <select
                aria-label="Filter year"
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
            </div>

            <select
              aria-label="Filter month"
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

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className={styles.recordBtn}
            >
              <Plus className={styles.recordBtnIcon} />
              <span>Record Giving</span>
            </button>
          </div>
        </div>

        {/* Search & Giving Type Dropdown */}
        <div className={styles.searchFilterRow}>
          <div className={styles.searchWrap}>
            <Search className={styles.searchIcon} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search giving type, notes, payment method, or Sunday date..."
              className={styles.searchInput}
            />
          </div>

          <select
            aria-label="Filter giving type"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className={styles.categorySelect}
          >
            <option value="all">All Giving Types</option>
            {allGivingTypes.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Interactive Fund Allocation Breakdown */}
      <section className={styles.allocationSection}>
        <div className={styles.allocationHeader}>
          <div>
            <h2 className={styles.allocationTitle}>
              Collection by Giving Type · {periodLabel}
            </h2>
            <p className={styles.allocationSubtitle}>
              Click any fund card to filter the ledger below.
            </p>
          </div>
          {categoryFilter !== 'all' && (
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('all');
                setPage(1);
              }}
              className={styles.showAllBtn}
            >
              Show all giving types
            </button>
          )}
        </div>

        <div className={styles.fundsGrid}>
          {typeTotals.map((item) => {
            const isActive = categoryFilter === item.type;
            const sharePct =
              methodTotal > 0 ? Math.round((item.total / methodTotal) * 100) : 0;

            return (
              <button
                key={item.type}
                type="button"
                onClick={() => {
                  setCategoryFilter(isActive ? 'all' : item.type);
                  setPage(1);
                }}
                className={styles.fundCardBtn(isActive)}
              >
                <div className={styles.fundTopRow}>
                  <span className={styles.fundTitle}>
                    {item.type}
                  </span>
                  <span className={styles.fundSharePct}>
                    {sharePct}%
                  </span>
                </div>

                <div className={styles.fundAmountRow}>
                  <span className={styles.fundTotalAmount}>
                    {formatCurrency(item.total)}
                  </span>
                  <span className={styles.fundRecordCount}>
                    {item.count} {item.count === 1 ? 'record' : 'records'}
                  </span>
                </div>

                {/* Proportional Share Bar */}
                <div className={styles.fundProgressTrack}>
                  <div
                    className={styles.fundProgressBar(isActive)}
                    style={styles.fundProgressStyle(item.total, sharePct)}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Giving Records Ledger Table */}
      <section className={styles.ledgerCard}>
        <div className={styles.ledgerHeader}>
          <div>
            <h2 className={styles.ledgerTitle}>
              Consolidated Giving Ledger
            </h2>
            <p className={styles.ledgerSubtitle}>
              {filteredGiving.length.toLocaleString()} entries · Whole congregation
              {categoryFilter !== 'all' ? ` · ${categoryFilter}` : ''}
              {methodFilter !== 'all' ? ` · ${methodFilter}` : ''}
            </p>
          </div>
          <div className={styles.ledgerTotal}>
            {formatCurrency(stats.grandTotal)}
          </div>
        </div>

        {paginatedGiving.length === 0 ? (
          <div className={styles.emptyState}>
            <BookOpenCheck className={styles.emptyIcon} />
            <p className={styles.emptyTitle}>
              No giving records match your current filter.
            </p>
            <p className={styles.emptySubtitle}>
              Try switching months, clearing search, or recording a new Sunday offering.
            </p>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className={styles.emptyCtaBtn}
            >
              <Plus className={styles.emptyCtaIcon} />
              <span>Record Giving</span>
            </button>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead className={styles.thead}>
                <tr className={styles.theadRow}>
                  <th className={styles.th}>Sunday Date</th>
                  <th className={styles.th}>Giving Fund & Notes</th>
                  <th className={styles.th}>Method</th>
                  <th className={styles.th}>Scope</th>
                  <th className={styles.thRight}>Amount</th>
                </tr>
              </thead>
              <tbody className={styles.tbody}>
                {paginatedGiving.map((t) => (
                  <tr key={t.id} className={styles.tr}>
                    <td className={styles.tdDate}>
                      {formatShortDate(t.sundayDate)}
                    </td>
                    <td className={styles.tdFund}>
                      <div className={styles.fundCategoryText}>
                        {t.category}
                      </div>
                      {t.notes && (
                        <div className={styles.fundNotesText}>
                          {t.notes}
                        </div>
                      )}
                    </td>
                    <td className={styles.tdMethod}>
                      {t.method}
                    </td>
                    <td className={styles.tdScope}>
                      Whole Congregation
                    </td>
                    <td className={styles.tdAmount}>
                      {formatCurrency(t.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Pagination Bar */}
      {filteredGiving.length > 0 && (
        <div className={styles.paginationBar}>
          <span className={styles.paginationSummary}>
            Showing {(currentPage - 1) * pageSize + 1}–
            {Math.min(currentPage * pageSize, filteredGiving.length)} of{' '}
            {filteredGiving.length} records
          </span>
          <div className={styles.paginationControls}>
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className={styles.paginationBtn}
            >
              Previous
            </button>
            <span className={styles.paginationPageLabel}>
              Page {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className={styles.paginationBtn}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Record Whole-Church Giving Modal */}
      {showAddModal && (
        <div className={styles.modalBackdrop}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Record Weekly Giving"
            className={styles.modalDialog}
          >
            <div className={styles.modalHeader}>
              <div>
                <h3 className={styles.modalTitle}>
                  Record Weekly Giving
                </h3>
                <p className={styles.modalSubtitle}>
                  Recorded as a consolidated whole total per giving type.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className={styles.modalCloseBtn}
                aria-label="Close modal"
              >
                <X className={styles.modalCloseIcon} />
              </button>
            </div>

            <form onSubmit={handleCreate} className={styles.modalForm}>
              <div className={styles.modalGrid2}>
                <div>
                  <label className={styles.formLabel}>
                    Sunday Date
                  </label>
                  <select
                    value={sundayDate}
                    onChange={(e) => setSundayDate(e.target.value)}
                    className={styles.formSelectMono}
                  >
                    {availableSundays.map((s) => (
                      <option key={s.date} value={s.date}>
                        {s.date}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={styles.formLabel}>
                    Giving Type
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className={styles.formInput}
                  >
                    {allGivingTypes.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    <option value="__custom__">+ Other / Custom Type...</option>
                  </select>
                </div>
              </div>

              {category === '__custom__' && (
                <div>
                  <label className={styles.formLabel}>
                    Custom Giving Type Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="e.g., Youth Camp Fund, Benevolence, Relief Offering..."
                    className={styles.formInput}
                  />
                </div>
              )}

              <div className={styles.modalGrid2}>
                <div>
                  <label className={styles.formLabel}>
                    Total Amount (PHP ₱)
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className={styles.formInputMono}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>
                    Payment Method
                  </label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                    className={styles.formInput}
                  >
                    {METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={styles.formLabel}>
                  Notes (optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Consolidated morning service tally"
                  className={styles.formInput}
                />
              </div>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className={styles.cancelBtn}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.submitBtn}
                >
                  Save Giving Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
