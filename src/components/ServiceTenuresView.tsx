import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Edit3,
  History,
  LayoutGrid,
  List,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import { Member } from '../types/church';
import {
  formatServiceDuration,
  formatShortDate,
} from '../utils/churchHelpers';
import { REFERENCE_TODAY } from '../data/seedData';
import { PaginationBar } from './PaginationBar';
import { serviceTenuresViewStyles as styles } from '../styles/ServiceTenuresView.styles';

interface ServiceTenuresViewProps {
  members: Member[];
  onEditMember: (member: Member) => void;
  onSelectFamily: (familyName: string) => void;
}

type TenureFilterTab = 'all' | 'serving' | 'completed' | 'pastors-elders';
type TenureLayoutMode = 'grid' | 'table';

function getRoleRank(pos: string): number {
  switch (pos) {
    case 'Senior Pastor':
      return 0;
    case 'Associate Pastor':
      return 1;
    case 'Elder':
      return 2;
    case 'Deacon':
    case 'Deaconess':
      return 3;
    case 'Worship Leader':
    case 'Youth Leader':
    case 'Sunday School Teacher':
      return 4;
    default:
      return 5;
  }
}

function getInitials(firstName: string, lastName: string): string {
  const cleanedFirst = firstName.replace(/^Pastor\s+/i, '').trim();
  const a = cleanedFirst.charAt(0).toUpperCase();
  const b = lastName.trim().charAt(0).toUpperCase();
  return `${a}${b}` || 'MZ';
}

function getDurationMonths(startStr: string, endStr = REFERENCE_TODAY): number {
  if (!startStr) return 0;
  const [sy, sm, sd] = startStr.split('-').map(Number);
  const [ey, em, ed] = endStr.split('-').map(Number);
  let months = (ey - sy) * 12 + (em - sm);
  if (ed < sd) months -= 1;
  return Math.max(0, months);
}

function getPriorHistory(member: Member) {
  if (!member.serviceHistory || member.serviceHistory.length === 0) return [];
  return member.serviceHistory.filter(
    (term) =>
      !(
        term.position === member.position &&
        term.startDate === member.serviceStartDate &&
        (term.endDate || '') === (member.serviceEndDate || '')
      )
  );
}

export const ServiceTenuresView: React.FC<ServiceTenuresViewProps> = ({
  members,
  onEditMember,
  onSelectFamily,
}) => {
  const [filterTab, setFilterTab] = useState<TenureFilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [layoutMode, setLayoutMode] = useState<TenureLayoutMode>('grid');
  const [selectedLeaderId, setSelectedLeaderId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    if (!selectedLeaderId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedLeaderId(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedLeaderId]);

  const allTenureMembers = useMemo(() => {
    return members
      .filter(
        (m) =>
          m.position !== 'Congregation Member' ||
          (m.serviceHistory && m.serviceHistory.length > 0) ||
          Boolean(m.serviceEndDate)
      )
      .sort((a, b) => {
        const rankDiff = getRoleRank(a.position) - getRoleRank(b.position);
        if (rankDiff !== 0) return rankDiff;
        const aEnded = Boolean(a.serviceEndDate) ? 1 : 0;
        const bEnded = Boolean(b.serviceEndDate) ? 1 : 0;
        if (aEnded !== bEnded) return aEnded - bEnded;
        return a.serviceStartDate.localeCompare(b.serviceStartDate);
      });
  }, [members]);

  const counts = useMemo(() => {
    const serving = allTenureMembers.filter((m) => !m.serviceEndDate);
    const completed = allTenureMembers.filter((m) => Boolean(m.serviceEndDate));
    const pastorsEldersCount = allTenureMembers.filter((m) =>
      ['Senior Pastor', 'Associate Pastor', 'Elder'].includes(m.position)
    ).length;

    let longestLeader: Member | null = null;
    let longestMonths = -1;
    for (const m of serving) {
      const mos = getDurationMonths(m.serviceStartDate, REFERENCE_TODAY);
      if (mos > longestMonths) {
        longestMonths = mos;
        longestLeader = m;
      }
    }

    return {
      total: allTenureMembers.length,
      servingCount: serving.length,
      completedCount: completed.length,
      pastorsEldersCount,
      longestLeader,
      longestDuration: longestLeader
        ? formatServiceDuration(longestLeader.serviceStartDate, REFERENCE_TODAY)
        : '—',
    };
  }, [allTenureMembers]);

  const filteredTenures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allTenureMembers.filter((m) => {
      if (filterTab === 'serving' && m.serviceEndDate) return false;
      if (filterTab === 'completed' && !m.serviceEndDate) return false;
      if (
        filterTab === 'pastors-elders' &&
        !['Senior Pastor', 'Associate Pastor', 'Elder'].includes(m.position)
      ) {
        return false;
      }

      if (!q) return true;
      return (
        `${m.firstName} ${m.lastName}`.toLowerCase().includes(q) ||
        m.position.toLowerCase().includes(q) ||
        m.familyName.toLowerCase().includes(q) ||
        (m.replacedBy || '').toLowerCase().includes(q)
      );
    });
  }, [allTenureMembers, filterTab, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredTenures.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedTenures = filteredTenures.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const selectedLeader = useMemo(
    () =>
      selectedLeaderId
        ? allTenureMembers.find((m) => m.id === selectedLeaderId) ?? null
        : null,
    [allTenureMembers, selectedLeaderId]
  );

  const selectedPriorHistory = useMemo(
    () => (selectedLeader ? getPriorHistory(selectedLeader) : []),
    [selectedLeader]
  );

  const tabs: Array<{ id: TenureFilterTab; label: string; count: number }> = [
    { id: 'all', label: 'All', count: counts.total },
    { id: 'serving', label: 'Serving', count: counts.servingCount },
    { id: 'completed', label: 'Completed', count: counts.completedCount },
    {
      id: 'pastors-elders',
      label: 'Pastors & Elders',
      count: counts.pastorsEldersCount,
    },
  ];

  return (
    <div className={styles.container}>
      {/* Compact 3-Card Summary Strip */}
      <div className={styles.summaryGrid}>
        <div className={styles.summaryCardNavy}>
          <div className={styles.summaryTextGroup}>
            <p className={styles.summaryLabelLight}>
              Church Leaders &amp; Workers
            </p>
            <p className={styles.summaryValueGold}>{counts.total}</p>
            <p className={styles.summarySubLight}>
              {counts.pastorsEldersCount} Pastors &amp; Elders ·{' '}
              {counts.completedCount} Completed
            </p>
          </div>
          <div className={styles.summaryIconBoxNavy}>
            <Award className={styles.summaryIcon} />
          </div>
        </div>

        <div className={styles.summaryCardGreen}>
          <div className={styles.summaryTextGroup}>
            <p className={styles.summaryLabel}>Currently Serving</p>
            <p className={styles.summaryValueDark}>{counts.servingCount}</p>
            <p className={styles.summarySubMuted}>Active ministry terms</p>
          </div>
          <div className={styles.summaryIconBoxGreen}>
            <UserCheck className={styles.summaryIcon} />
          </div>
        </div>

        <div className={styles.summaryCardGold}>
          <div className={styles.summaryTextGroup}>
            <p className={styles.summaryLabel}>Longest Active Tenure</p>
            <p className={styles.summaryValueDark}>{counts.longestDuration}</p>
            <p className={styles.summarySubMuted}>
              {counts.longestLeader
                ? `${counts.longestLeader.firstName} ${counts.longestLeader.lastName}`
                : 'No active term'}
            </p>
          </div>
          <div className={styles.summaryIconBoxGold}>
            <Clock className={styles.summaryIcon} />
          </div>
        </div>
      </div>

      {/* Main Directory Card (2-Column Grid & Table) */}
      <section className={styles.card}>
        <div className={styles.toolbar}>
          <div className={styles.toolbarLeft}>
            <div className={styles.tabsTrack}>
              {tabs.map((tab) => {
                const active = filterTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setFilterTab(tab.id);
                      setPage(1);
                    }}
                    className={styles.tabBtn(active)}
                  >
                    <span>{tab.label}</span>
                    <span className={styles.tabCount(active)}>
                      ({tab.count})
                    </span>
                  </button>
                );
              })}
            </div>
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
                placeholder="Search name, role, family..."
                className={styles.searchInput}
              />
            </div>

            <div className={styles.tabsTrack}>
              <button
                type="button"
                onClick={() => {
                  setLayoutMode('grid');
                  setPage(1);
                }}
                className={styles.tabBtn(layoutMode === 'grid')}
              >
                <LayoutGrid className={styles.btnIcon} />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setLayoutMode('table');
                  setPage(1);
                }}
                className={styles.tabBtn(layoutMode === 'table')}
              >
                <List className={styles.btnIcon} />
                <span>Table</span>
              </button>
            </div>
          </div>
        </div>

        {paginatedTenures.length === 0 ? (
          <div className={styles.emptyState}>
            <Award className={styles.emptyIcon} />
            <p className={styles.emptyTitle}>
              No service tenure records match your filter.
            </p>
          </div>
        ) : layoutMode === 'grid' ? (
          <div className={styles.cardsGrid}>
            {paginatedTenures.map((m) => {
              const isCompleted = Boolean(m.serviceEndDate);
              const isSelected = selectedLeaderId === m.id;
              const priorHistory = getPriorHistory(m);
              const durationText = formatServiceDuration(
                m.serviceStartDate,
                m.serviceEndDate || REFERENCE_TODAY
              );

              return (
                <article
                  key={m.id}
                  onClick={() => setSelectedLeaderId(m.id)}
                  className={styles.tenureCard(isSelected)}
                >
                  <div>
                    <div className={styles.cardTop}>
                      <div className={styles.identityGroup}>
                        <div className={styles.avatarCircle(isCompleted)}>
                          {getInitials(m.firstName, m.lastName)}
                        </div>
                        <div className={styles.identityTextWrap}>
                          <h3 className={styles.leaderName}>
                            {m.firstName} {m.lastName}
                          </h3>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectFamily(m.familyName);
                            }}
                            className={styles.familyLinkBtn}
                          >
                            {m.familyName}
                          </button>
                        </div>
                      </div>

                      <span className={styles.statusIndicator(isCompleted)}>
                        {isCompleted ? (
                          <History className={styles.statusIcon} />
                        ) : (
                          <CheckCircle2 className={styles.statusIcon} />
                        )}
                        <span>{isCompleted ? 'Completed' : 'Serving'}</span>
                      </span>
                    </div>

                    <div className={styles.metricsGrid}>
                      <div>
                        <p className={styles.metricLabel}>Church Role</p>
                        <p className={styles.metricRole}>{m.position}</p>
                      </div>

                      <div>
                        <p className={styles.metricLabel}>Term Dates</p>
                        <p className={styles.metricDates}>
                          {formatShortDate(m.serviceStartDate)} –{' '}
                          {m.serviceEndDate
                            ? formatShortDate(m.serviceEndDate)
                            : 'Present'}
                        </p>
                      </div>

                      <div>
                        <p className={styles.metricLabel}>Length of Service</p>
                        <p className={styles.metricDuration}>{durationText}</p>
                      </div>
                    </div>
                  </div>

                  <div className={styles.cardFooter}>
                    <span className={styles.joinedDateText}>
                      {priorHistory.length > 0
                        ? `${priorHistory.length} prior role${priorHistory.length > 1 ? 's' : ''} · View details`
                        : m.serviceEndDate && m.replacedBy
                        ? 'Has successor · View details'
                        : 'View full tenure & contact'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditMember(m);
                      }}
                      className={styles.editCardBtn}
                    >
                      <Edit3 className={styles.editCardIcon} />
                      <span>Edit</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead className={styles.thead}>
                <tr className={styles.theadRow}>
                  <th className={styles.th}>Leader</th>
                  <th className={styles.th}>Role</th>
                  <th className={styles.th}>Family</th>
                  <th className={styles.th}>Started</th>
                  <th className={styles.th}>Duration</th>
                  <th className={styles.th}>Status</th>
                  <th className={styles.thRight}>Action</th>
                </tr>
              </thead>
              <tbody className={styles.tbody}>
                {paginatedTenures.map((m) => {
                  const isCompleted = Boolean(m.serviceEndDate);
                  const isSelected = selectedLeaderId === m.id;
                  return (
                    <tr
                      key={m.id}
                      onClick={() => setSelectedLeaderId(m.id)}
                      className={styles.tr(isSelected)}
                    >
                      <td className={styles.tdLeader}>
                        <div className={styles.tableLeaderWrap}>
                          <div className={styles.avatarCircleSm(isCompleted)}>
                            {getInitials(m.firstName, m.lastName)}
                          </div>
                          <span className={styles.tableLeaderName}>
                            {m.firstName} {m.lastName}
                          </span>
                        </div>
                      </td>
                      <td className={styles.tdRole}>{m.position}</td>
                      <td
                        className={styles.tdFamily}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectFamily(m.familyName)}
                          className={styles.familyLinkBtn}
                        >
                          {m.familyName}
                        </button>
                      </td>
                      <td className={styles.tdMono}>
                        {formatShortDate(m.serviceStartDate)}
                      </td>
                      <td className={styles.tdDuration}>
                        {formatServiceDuration(
                          m.serviceStartDate,
                          m.serviceEndDate || REFERENCE_TODAY
                        )}
                      </td>
                      <td className={styles.tdStatus}>
                        <span className={styles.statusIndicator(isCompleted)}>
                          {isCompleted ? (
                            <History className={styles.statusIcon} />
                          ) : (
                            <CheckCircle2 className={styles.statusIcon} />
                          )}
                          <span>{isCompleted ? 'Completed' : 'Serving'}</span>
                        </span>
                      </td>
                      <td
                        className={styles.tdAction}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => onEditMember(m)}
                          className={styles.editBtn}
                        >
                          <Edit3 className={styles.btnIcon} />
                          <span>Edit</span>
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
          totalItems={filteredTenures.length}
          pageSize={pageSize}
          itemLabel="leaders"
          onPageChange={setPage}
          variant="footer"
        />
      </section>

      {/* Leader Tenure Detail Modal (Opens on Card or Row Click) */}
      {selectedLeader && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setSelectedLeaderId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tenure-modal-title"
            className={styles.modalDialog}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div className={styles.modalIdentityRow}>
                <div
                  className={styles.avatarCircle(
                    Boolean(selectedLeader.serviceEndDate)
                  )}
                >
                  {getInitials(
                    selectedLeader.firstName,
                    selectedLeader.lastName
                  )}
                </div>
                <div className={styles.modalTitleGroup}>
                  <h2 id="tenure-modal-title" className={styles.modalTitle}>
                    {selectedLeader.firstName} {selectedLeader.lastName}
                  </h2>
                  <div className={styles.modalSub}>
                    <span>{selectedLeader.position}</span>
                    <span>·</span>
                    <span
                      className={styles.statusIndicator(
                        Boolean(selectedLeader.serviceEndDate)
                      )}
                    >
                      {selectedLeader.serviceEndDate
                        ? 'Completed Term'
                        : 'Serving'}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedLeaderId(null)}
                aria-label="Close leader tenure modal"
                className={styles.modalCloseBtn}
              >
                <X className={styles.modalCloseIcon} />
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.metricsGrid}>
                <div>
                  <p className={styles.metricLabel}>Church Role</p>
                  <p className={styles.metricRole}>{selectedLeader.position}</p>
                </div>
                <div>
                  <p className={styles.metricLabel}>Term Dates</p>
                  <p className={styles.metricDates}>
                    {formatShortDate(selectedLeader.serviceStartDate)} –{' '}
                    {selectedLeader.serviceEndDate
                      ? formatShortDate(selectedLeader.serviceEndDate)
                      : 'Present'}
                  </p>
                </div>
                <div>
                  <p className={styles.metricLabel}>Length of Service</p>
                  <p className={styles.metricDuration}>
                    {formatServiceDuration(
                      selectedLeader.serviceStartDate,
                      selectedLeader.serviceEndDate || REFERENCE_TODAY
                    )}
                  </p>
                </div>
              </div>

              {selectedLeader.serviceEndDate && selectedLeader.replacedBy && (
                <div className={styles.successorBanner}>
                  <ArrowRight className={styles.successorIcon} />
                  <span>
                    Succeeded / Replaced by{' '}
                    <strong className={styles.successorName}>
                      {selectedLeader.replacedBy}
                    </strong>
                  </span>
                </div>
              )}

              <div className={styles.modalInfoGrid}>
                <div className={styles.modalCol}>
                  <p className={styles.modalColLabel}>Family Household</p>
                  <button
                    type="button"
                    onClick={() => {
                      const fam = selectedLeader.familyName;
                      setSelectedLeaderId(null);
                      onSelectFamily(fam);
                    }}
                    className={styles.modalLink}
                  >
                    {selectedLeader.familyName}
                  </button>
                  <p className={styles.modalMuted}>
                    Role: {selectedLeader.householdRole}
                  </p>
                </div>

                <div className={styles.modalCol}>
                  <p className={styles.modalColLabel}>Contact &amp; Address</p>
                  <p className={styles.modalMono}>
                    {selectedLeader.phone || '—'}
                  </p>
                  {selectedLeader.email && (
                    <p className={styles.modalMuted}>{selectedLeader.email}</p>
                  )}
                  <p className={styles.modalMuted}>{selectedLeader.address}</p>
                </div>

                <div className={styles.modalCol}>
                  <p className={styles.modalColLabel}>Church Membership</p>
                  <p className={styles.modalValue}>
                    {selectedLeader.membershipStatus}
                  </p>
                  <p className={styles.modalMuted}>
                    Joined {formatShortDate(selectedLeader.joinedDate)}
                    {selectedLeader.baptismDate
                      ? ` · Baptized ${formatShortDate(selectedLeader.baptismDate)}`
                      : ''}
                  </p>
                </div>

                <div className={styles.modalCol}>
                  <p className={styles.modalColLabel}>Ministry &amp; ID</p>
                  <p className={styles.modalValue}>
                    {selectedLeader.ministryInterests || selectedLeader.position}
                  </p>
                  <p className={styles.modalMono}>
                    QR Pass: {selectedLeader.qrCode}
                  </p>
                </div>
              </div>

              {selectedPriorHistory.length > 0 && (
                <div className={styles.historySection}>
                  <p className={styles.historyHeading}>
                    Earlier Ministry History
                  </p>
                  <div className={styles.historyList}>
                    {selectedPriorHistory.map((term) => (
                      <div key={term.id} className={styles.modalHistoryItem}>
                        <div className={styles.historyRow}>
                          <span className={styles.historyRole}>
                            {term.position}
                            {term.replacedBy ? (
                              <span className={styles.historyReplacedBy}>
                                {' '}
                                · Replaced by {term.replacedBy}
                              </span>
                            ) : null}
                          </span>
                          <span className={styles.historyDates}>
                            {formatShortDate(term.startDate)} –{' '}
                            {term.endDate
                              ? formatShortDate(term.endDate)
                              : 'Present'}{' '}
                            (
                            {formatServiceDuration(
                              term.startDate,
                              term.endDate || REFERENCE_TODAY
                            )}
                            )
                          </span>
                        </div>
                        {term.notes && (
                          <p className={styles.historyNotes}>{term.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className={styles.modalFooter}>
              <button
                type="button"
                onClick={() => setSelectedLeaderId(null)}
                className={styles.cancelBtn}
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedLeader;
                  setSelectedLeaderId(null);
                  onEditMember(target);
                }}
                className={styles.primaryBtn}
              >
                <Edit3 className={styles.primaryBtnIcon} />
                <span>Edit Tenure</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
