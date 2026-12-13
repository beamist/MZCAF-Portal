import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronRight,
  Edit3,
  Home,
  MapPin,
  QrCode,
  Search,
  Users,
  X,
} from 'lucide-react';
import { Member } from '../types/church';
import {
  formatServiceDuration,
  formatShortDate,
} from '../utils/churchHelpers';
import { REFERENCE_TODAY } from '../data/seedData';
import { PaginationBar } from './PaginationBar';
import { ConfirmActionModal } from './ConfirmActionModal';
import { membersViewStyles as styles } from '../styles/MembersView.styles';

interface MembersViewProps {
  sectionMode: 'members' | 'families';
  members: Member[];
  initialFamilyFilter?: string;
  onClearInitialFamily?: () => void;
  onSelectFamily?: (familyName: string) => void;
  onEditMember: (member: Member) => void;
  onOpenMemberQr: (member: Member) => void;
  onQuickStatusChange: (
    memberId: string,
    status: Member['status'],
    reason?: Member['inactiveReason']
  ) => void;
}

export const MembersView: React.FC<MembersViewProps> = ({
  sectionMode,
  members,
  initialFamilyFilter = '',
  onClearInitialFamily,
  onSelectFamily,
  onEditMember,
  onOpenMemberQr,
  onQuickStatusChange,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialFamilyFilter);
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Inactive'>(
    'all'
  );
  const [inactiveSubFilter, setInactiveSubFilter] = useState<
    'all' | 'Deceased' | 'Transferred'
  >('all');
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [selectedFamilyId, setSelectedFamilyId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pendingStatusChange, setPendingStatusChange] = useState<{
    member: Member;
    status: Member['status'];
    reason?: Member['inactiveReason'];
  } | null>(null);
  const pageSize = sectionMode === 'families' ? 12 : 10;

  const getInitials = (firstName: string, lastName: string) => {
    const cleaned = firstName.replace(/^Pastor\s+/i, '').trim();
    const a = cleaned.charAt(0).toUpperCase();
    const b = lastName.trim().charAt(0).toUpperCase();
    return `${a}${b}` || 'MZ';
  };

  const roleOrder: Record<Member['householdRole'], number> = {
    Head: 0,
    Spouse: 1,
    Child: 2,
    Relative: 3,
    Individual: 4,
  };

  useEffect(() => {
    setPage(1);
    setSelectedMemberId(null);
    setSelectedFamilyId(null);
  }, [sectionMode]);

  useEffect(() => {
    if (initialFamilyFilter) {
      setSearchQuery(initialFamilyFilter);
      setPage(1);
    }
  }, [initialFamilyFilter]);

  const counts = useMemo(() => {
    const active = members.filter((m) => m.status === 'Active').length;
    const inactive = members.filter((m) => m.status === 'Inactive').length;
    const deceased = members.filter(
      (m) => m.status === 'Inactive' && m.inactiveReason === 'Deceased'
    ).length;
    const transferred = members.filter(
      (m) => m.status === 'Inactive' && m.inactiveReason === 'Transferred'
    ).length;
    return {
      total: members.length,
      active,
      inactive,
      deceased,
      transferred,
    };
  }, [members]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = members.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (statusFilter === 'Inactive' && inactiveSubFilter !== 'all') {
        if (m.inactiveReason !== inactiveSubFilter) return false;
      }
      if (!q) return true;
      return (
        `${m.firstName} ${m.lastName}`.toLowerCase().includes(q) ||
        (m.preferredName || '').toLowerCase().includes(q) ||
        m.familyName.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.address.toLowerCase().includes(q) ||
        (m.email || '').toLowerCase().includes(q) ||
        (m.ministryInterests || '').toLowerCase().includes(q) ||
        m.membershipStatus.toLowerCase().includes(q) ||
        m.qrCode.toLowerCase().includes(q)
      );
    });

    if (sectionMode === 'members') {
      return [...list].sort((a, b) =>
        `${a.lastName} ${a.firstName}`.localeCompare(
          `${b.lastName} ${b.firstName}`
        )
      );
    }
    return list;
  }, [
    members,
    searchQuery,
    statusFilter,
    inactiveSubFilter,
    sectionMode,
  ]);

  const groupedFamilies = useMemo(() => {
    const map = new Map<
      string,
      { familyId: string; familyName: string; address: string; members: Member[] }
    >();
    filteredMembers.forEach((m) => {
      const existing = map.get(m.familyId);
      if (existing) {
        existing.members.push(m);
      } else {
        map.set(m.familyId, {
          familyId: m.familyId,
          familyName: m.familyName,
          address: m.address,
          members: [m],
        });
      }
    });
    return Array.from(map.values()).sort((a, b) =>
      a.familyName.localeCompare(b.familyName)
    );
  }, [filteredMembers]);

  // Auto-select matching family when navigated via family link
  useEffect(() => {
    if (sectionMode === 'families' && initialFamilyFilter && groupedFamilies.length > 0) {
      setSelectedFamilyId(groupedFamilies[0].familyId);
    }
  }, [sectionMode, initialFamilyFilter, groupedFamilies]);

  const totalItems =
    sectionMode === 'members'
      ? filteredMembers.length
      : groupedFamilies.length;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(page, totalPages);

  const paginatedMembers = filteredMembers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );
  const paginatedFamilies = groupedFamilies.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const selectedMember = useMemo(
    () =>
      selectedMemberId
        ? members.find((m) => m.id === selectedMemberId) ?? null
        : null,
    [members, selectedMemberId]
  );

  const selectedFamily = useMemo(() => {
    if (!selectedFamilyId) return null;
    const found = groupedFamilies.find((f) => f.familyId === selectedFamilyId);
    if (!found) return null;
    return {
      ...found,
      members: [...found.members].sort((a, b) => {
        const roleDiff = roleOrder[a.householdRole] - roleOrder[b.householdRole];
        if (roleDiff !== 0) return roleDiff;
        return a.firstName.localeCompare(b.firstName);
      }),
    };
  }, [groupedFamilies, selectedFamilyId]);

  useEffect(() => {
    if (sectionMode !== 'families' || !selectedFamilyId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedFamilyId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sectionMode, selectedFamilyId]);

  const getStatusLabel = (m: Member) => {
    if (m.status === 'Active') return 'Active';
    if (m.inactiveReason === 'Deceased') return 'Deceased';
    if (m.inactiveReason === 'Transferred') return 'Transferred';
    return 'Inactive';
  };

  return (
    <div className={styles.container}>
      {/* Section 1: Clean Directory Card (Single Toolbar + Crisp Table) */}
      <section className={styles.card}>
        <div className={styles.toolbar}>
          <div className={styles.toolbarLeft}>
            <div className={styles.segmentedTrack}>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setPage(1);
                }}
                className={styles.statusBtn(statusFilter === 'all')}
              >
                <span>All</span>
                <span className={styles.statusCount(statusFilter === 'all')}>
                  ({counts.total})
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('Active');
                  setPage(1);
                }}
                className={styles.statusBtn(statusFilter === 'Active')}
              >
                <span>Active</span>
                <span className={styles.statusCount(statusFilter === 'Active')}>
                  ({counts.active})
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('Inactive');
                  setPage(1);
                }}
                className={styles.statusBtn(statusFilter === 'Inactive')}
              >
                <span>Inactive</span>
                <span className={styles.statusCount(statusFilter === 'Inactive')}>
                  ({counts.inactive})
                </span>
              </button>
            </div>

            {statusFilter === 'Inactive' && (
              <div className={styles.segmentedTrack}>
                <button
                  type="button"
                  onClick={() => {
                    setInactiveSubFilter('all');
                    setPage(1);
                  }}
                  className={styles.statusBtn(inactiveSubFilter === 'all')}
                >
                  <span>All Inactive</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInactiveSubFilter('Deceased');
                    setPage(1);
                  }}
                  className={styles.statusBtn(inactiveSubFilter === 'Deceased')}
                >
                  <span>Deceased / Patay</span>
                  <span
                    className={styles.statusCount(
                      inactiveSubFilter === 'Deceased'
                    )}
                  >
                    ({counts.deceased})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInactiveSubFilter('Transferred');
                    setPage(1);
                  }}
                  className={styles.statusBtn(
                    inactiveSubFilter === 'Transferred'
                  )}
                >
                  <span>Transferred / Ning Transfer</span>
                  <span
                    className={styles.statusCount(
                      inactiveSubFilter === 'Transferred'
                    )}
                  >
                    ({counts.transferred})
                  </span>
                </button>
              </div>
            )}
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
                  if (!e.target.value && onClearInitialFamily) {
                    onClearInitialFamily();
                  }
                }}
                placeholder="Search name, family, phone..."
                className={styles.searchInput}
              />
            </div>
          </div>
        </div>

        {/* Members Table vs Family Households Table */}
        {sectionMode === 'members' ? (
          paginatedMembers.length === 0 ? (
            <div className={styles.emptyState}>
              <Users className={styles.emptyIcon} />
              <p className={styles.emptyTitle}>
                No members match your current filters.
              </p>
            </div>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead className={styles.thead}>
                  <tr className={styles.theadRow}>
                    <th className={styles.th}>Member</th>
                    <th className={styles.th}>Family</th>
                    <th className={styles.th}>Phone</th>
                    <th className={styles.th}>Classification</th>
                    <th className={styles.th}>Status</th>
                    <th className={styles.thRight}>Actions</th>
                  </tr>
                </thead>
                <tbody className={styles.tbody}>
                  {paginatedMembers.map((m) => {
                    const isSelected = selectedMemberId === m.id;
                    return (
                      <tr
                        key={m.id}
                        onClick={() =>
                          setSelectedMemberId((prev) =>
                            prev === m.id ? null : m.id
                          )
                        }
                        className={styles.tr(isSelected)}
                      >
                        <td className={styles.td}>
                          <div className={styles.memberName}>
                            {m.firstName} {m.lastName}
                          </div>
                          <div className={styles.memberIdLine}>
                            {m.qrCode}
                            {m.position !== 'Congregation Member'
                              ? ` · ${m.position}`
                              : ''}
                          </div>
                        </td>

                        <td
                          className={styles.tdNowrap}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              if (onSelectFamily) {
                                onSelectFamily(m.familyName);
                              } else {
                                setSearchQuery(m.familyName);
                                setPage(1);
                              }
                            }}
                            className={styles.familyBtn}
                          >
                            {m.familyName}
                          </button>
                        </td>

                        <td className={styles.tdMono}>{m.phone || '—'}</td>

                        <td className={styles.tdMuted}>{m.membershipStatus}</td>

                        <td className={styles.tdNowrap}>
                          <span
                            className={styles.statusText(
                              m.status,
                              m.inactiveReason
                            )}
                          >
                            {getStatusLabel(m)}
                          </span>
                        </td>

                        <td
                          className={styles.actionsCell}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className={styles.actionsGroup}>
                            <button
                              type="button"
                              onClick={() => onOpenMemberQr(m)}
                              className={styles.iconBtn}
                              title="View Member QR Pass"
                              aria-label={`View QR pass for ${m.firstName} ${m.lastName}`}
                            >
                              <QrCode className={styles.btnIcon} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditMember(m)}
                              className={styles.editBtn}
                            >
                              <Edit3 className={styles.btnIcon} />
                              <span>Edit</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : paginatedFamilies.length === 0 ? (
          <div className={styles.emptyState}>
            <Users className={styles.emptyIcon} />
            <p className={styles.emptyTitle}>
              No families match your search.
            </p>
          </div>
        ) : (
          <div className={styles.familyGridWrap}>
            <div className={styles.familyGrid}>
              {paginatedFamilies.map((fam) => {
                const orderedMembers = [...fam.members].sort(
                  (a, b) => roleOrder[a.householdRole] - roleOrder[b.householdRole]
                );
                const head = orderedMembers[0];
                const activeCount = fam.members.filter(
                  (m) => m.status === 'Active'
                ).length;
                const previewMembers = orderedMembers.slice(0, 4);
                const previewNames =
                  orderedMembers
                    .slice(0, 2)
                    .map((m) => m.firstName.replace(/^Pastor\s+/i, ''))
                    .join(', ') +
                  (orderedMembers.length > 2
                    ? `, +${orderedMembers.length - 2} more`
                    : '');
                const isSelected = selectedFamilyId === fam.familyId;

                return (
                  <button
                    key={fam.familyId}
                    type="button"
                    onClick={() => setSelectedFamilyId(fam.familyId)}
                    className={styles.familyCard(isSelected)}
                  >
                    <div className={styles.familyCardTop}>
                      <div className={styles.familyCardIdentity}>
                        <div className={styles.familyCardIconBox}>
                          <Home className={styles.familyCardIcon} />
                        </div>
                        <div className={styles.familyCardTitleWrap}>
                          <h3 className={styles.familyCardTitle}>
                            {fam.familyName}
                          </h3>
                          <div className={styles.familyCardAddressRow}>
                            <MapPin className={styles.familyCardPinIcon} />
                            <span className={styles.familyCardAddress}>
                              {fam.address}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className={styles.familyCardCountBox}>
                        <span className={styles.familyCardCountNum}>
                          {fam.members.length}
                        </span>
                        <span className={styles.familyCardCountLabel}>
                          {fam.members.length === 1 ? 'member' : 'members'}
                        </span>
                      </div>
                    </div>

                    <div className={styles.familyCardMetaBox}>
                      <div className={styles.familyCardMetaRow}>
                        <span className={styles.familyCardMetaLabel}>
                          Head / Contact
                        </span>
                        <span className={styles.familyCardMetaPhone}>
                          {head?.phone || '—'}
                        </span>
                      </div>
                      <div className={styles.familyCardMetaRow}>
                        <span className={styles.familyCardMetaValue}>
                          {head ? `${head.firstName} ${head.lastName}` : '—'}
                        </span>
                        <span className={styles.familyCardMetaLabel}>
                          {activeCount}/{fam.members.length} active
                        </span>
                      </div>
                    </div>

                    <div className={styles.familyCardFooter}>
                      <div className={styles.familyAvatarRow}>
                        <div className={styles.familyAvatarStack}>
                          {previewMembers.map((m, idx) => (
                            <span
                              key={m.id}
                              className={styles.familyAvatarCircle(idx)}
                            >
                              {getInitials(m.firstName, m.lastName)}
                            </span>
                          ))}
                        </div>
                        <span className={styles.familyPreviewNames}>
                          {previewNames}
                        </span>
                      </div>

                      <span className={styles.familyCardCta}>
                        <span>Members</span>
                        <ChevronRight className={styles.familyCardCtaIcon} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <PaginationBar
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          itemLabel={sectionMode === 'members' ? 'members' : 'families'}
          onPageChange={setPage}
          variant="footer"
        />
      </section>

      {/* Section 2 (Members Mode): Clean Selected Member Profile Card */}
      {sectionMode === 'members' && selectedMember && (
        <section className={styles.card}>
          <div className={styles.detailHeader}>
            <div className={styles.detailTitleGroup}>
              <h2 className={styles.detailTitle}>
                {selectedMember.firstName} {selectedMember.lastName}
                {selectedMember.preferredName
                  ? ` (“${selectedMember.preferredName}”)`
                  : ''}
              </h2>
              <div className={styles.detailSub}>
                <span className={styles.detailMono}>
                  {selectedMember.qrCode}
                </span>
                <span>·</span>
                <span>{selectedMember.position}</span>
                <span>·</span>
                <span
                  className={styles.statusText(
                    selectedMember.status,
                    selectedMember.inactiveReason
                  )}
                >
                  {getStatusLabel(selectedMember)}
                  {selectedMember.status === 'Inactive' &&
                  selectedMember.inactiveDate
                    ? ` (${formatShortDate(selectedMember.inactiveDate)})`
                    : ''}
                </span>
              </div>
            </div>

            <div className={styles.detailHeaderActions}>
              <button
                type="button"
                onClick={() => onOpenMemberQr(selectedMember)}
                className={styles.secondaryBtn}
              >
                <QrCode className={styles.btnIcon} />
                <span>QR Pass</span>
              </button>
              <button
                type="button"
                onClick={() => onEditMember(selectedMember)}
                className={styles.primaryBtn}
              >
                <Edit3 className={styles.btnIcon} />
                <span>Edit Profile</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedMemberId(null)}
                aria-label="Close member details"
                className={styles.closeBtn}
              >
                <X className={styles.btnIcon} />
              </button>
            </div>
          </div>

          <div className={styles.detailGrid}>
            <div className={styles.detailCol}>
              <p className={styles.detailColLabel}>Personal</p>
              <p className={styles.detailLine}>
                Birthday: {formatShortDate(selectedMember.birthday)}
              </p>
              <p className={styles.detailMuted}>
                {[selectedMember.sex, selectedMember.maritalStatus]
                  .filter(Boolean)
                  .join(' · ') || '—'}
              </p>
            </div>

            <div className={styles.detailCol}>
              <p className={styles.detailColLabel}>Contact & Address</p>
              <p className={styles.detailMono}>
                {selectedMember.phone || '—'}
              </p>
              {selectedMember.email && (
                <p className={styles.detailMuted}>{selectedMember.email}</p>
              )}
              <p className={styles.detailMuted}>{selectedMember.address}</p>
            </div>

            <div className={styles.detailCol}>
              <p className={styles.detailColLabel}>Family Household</p>
              <button
                type="button"
                onClick={() => {
                  if (onSelectFamily) {
                    onSelectFamily(selectedMember.familyName);
                  } else {
                    setSearchQuery(selectedMember.familyName);
                  }
                }}
                className={styles.detailLink}
              >
                {selectedMember.familyName}
              </button>
              <p className={styles.detailMuted}>
                Role: {selectedMember.householdRole}
              </p>
              {selectedMember.emergencyContact && (
                <p className={styles.detailMuted}>
                  Emergency: {selectedMember.emergencyContact}
                </p>
              )}
            </div>

            <div className={styles.detailCol}>
              <p className={styles.detailColLabel}>Church Record</p>
              <p className={styles.detailLine}>
                {selectedMember.membershipStatus}
              </p>
              <p className={styles.detailMuted}>
                Joined {formatShortDate(selectedMember.joinedDate)}
                {selectedMember.baptismDate
                  ? ` · Baptized ${formatShortDate(selectedMember.baptismDate)}`
                  : ''}
              </p>
              {selectedMember.ministryInterests && (
                <p className={styles.detailMinistry}>
                  {selectedMember.ministryInterests}
                </p>
              )}
            </div>
          </div>

          <div className={styles.quickStatusRow}>
            <span className={styles.quickStatusLabel}>Quick Status Update</span>
            <div className={styles.quickStatusBtns}>
              {selectedMember.status === 'Active' ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setPendingStatusChange({
                        member: selectedMember,
                        status: 'Inactive',
                        reason: 'Transferred',
                      })
                    }
                    className={styles.transferredBtn}
                  >
                    Mark Transferred
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPendingStatusChange({
                        member: selectedMember,
                        status: 'Inactive',
                        reason: 'Deceased',
                      })
                    }
                    className={styles.deceasedBtn}
                  >
                    Mark Deceased
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setPendingStatusChange({
                      member: selectedMember,
                      status: 'Active',
                    })
                  }
                  className={styles.restoreBtn}
                >
                  Restore to Active
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Section 2 (Families Mode): Family Household Members Modal */}
      {sectionMode === 'families' && selectedFamily && (
        <div
          className={styles.familyModalBackdrop}
          onClick={() => setSelectedFamilyId(null)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedFamily.familyName} members`}
            className={styles.familyModalDialog}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.familyModalHeader}>
              <div className={styles.familyModalHeaderLeft}>
                <div className={styles.familyModalIconBox}>
                  <Home className={styles.familyModalIcon} />
                </div>
                <div className={styles.familyModalTitleWrap}>
                  <h2 className={styles.familyModalTitle}>
                    {selectedFamily.familyName}
                  </h2>
                  <div className={styles.familyModalSub}>
                    <span>{selectedFamily.address}</span>
                    <span aria-hidden="true">·</span>
                    <span className={styles.detailMono}>
                      {selectedFamily.members.length} member
                      {selectedFamily.members.length === 1 ? '' : 's'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {
                        selectedFamily.members.filter(
                          (m) => m.status === 'Active'
                        ).length
                      }{' '}
                      active
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedFamilyId(null)}
                aria-label="Close family household modal"
                className={styles.closeBtn}
              >
                <X className={styles.btnIcon} />
              </button>
            </div>

            <div className={styles.familyModalBody}>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead className={styles.thead}>
                    <tr className={styles.theadRow}>
                      <th className={styles.th}>Member</th>
                      <th className={styles.th}>Household Role</th>
                      <th className={styles.th}>Phone</th>
                      <th className={styles.th}>Birthday</th>
                      <th className={styles.th}>Status</th>
                      <th className={styles.thRight}>Actions</th>
                    </tr>
                  </thead>
                  <tbody className={styles.tbody}>
                    {selectedFamily.members.map((m) => (
                      <tr key={m.id} className={styles.staticTr}>
                        <td className={styles.td}>
                          <div className={styles.memberName}>
                            {m.firstName} {m.lastName}
                            {m.preferredName ? ` (“${m.preferredName}”)` : ''}
                          </div>
                          <div className={styles.memberIdLine}>
                            {m.qrCode} · {m.membershipStatus}
                            {m.position !== 'Congregation Member'
                              ? ` · ${m.position} (${formatServiceDuration(
                                  m.serviceStartDate,
                                  m.serviceEndDate || REFERENCE_TODAY
                                )})`
                              : ''}
                          </div>
                        </td>
                        <td className={styles.tdMuted}>{m.householdRole}</td>
                        <td className={styles.tdMono}>{m.phone || '—'}</td>
                        <td className={styles.tdMono}>
                          {formatShortDate(m.birthday)}
                        </td>
                        <td className={styles.tdNowrap}>
                          <span
                            className={styles.statusText(
                              m.status,
                              m.inactiveReason
                            )}
                          >
                            {getStatusLabel(m)}
                          </span>
                        </td>
                        <td className={styles.actionsCell}>
                          <div className={styles.actionsGroup}>
                            <button
                              type="button"
                              onClick={() => onOpenMemberQr(m)}
                              className={styles.iconBtn}
                              title="QR Pass"
                              aria-label={`View QR pass for ${m.firstName} ${m.lastName}`}
                            >
                              <QrCode className={styles.btnIcon} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditMember(m)}
                              className={styles.editBtn}
                            >
                              <Edit3 className={styles.btnIcon} />
                              <span>Edit</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={styles.familyModalFooter}>
              <span className={styles.familyModalFooterMeta}>
                Showing {selectedFamily.members.length} household member
                {selectedFamily.members.length === 1 ? '' : 's'}
              </span>
              <button
                type="button"
                onClick={() => setSelectedFamilyId(null)}
                className={styles.familyModalCloseBtn}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmActionModal
        open={pendingStatusChange !== null}
        title={
          pendingStatusChange?.status === 'Active'
            ? 'Restore Member to Active?'
            : pendingStatusChange?.reason === 'Deceased'
              ? 'Mark Member as Deceased?'
              : 'Mark Member as Transferred?'
        }
        message={
          pendingStatusChange?.status === 'Active'
            ? 'Are you sure you want to restore this member to the active congregation roster?'
            : pendingStatusChange?.reason === 'Deceased'
              ? 'Are you sure you want to update this member profile as Deceased (Inactive)?'
              : 'Are you sure you want to update this member profile as Transferred (Inactive)?'
        }
        itemLabel={
          pendingStatusChange
            ? `${pendingStatusChange.member.firstName} ${pendingStatusChange.member.lastName} · ${pendingStatusChange.member.familyName}`
            : undefined
        }
        detailNote={
          pendingStatusChange?.status === 'Active'
            ? 'They will be included again in active Sunday attendance expectations and reports.'
            : 'They will move to the Inactive archive and stop receiving Sunday absence alerts.'
        }
        confirmLabel={
          pendingStatusChange?.status === 'Active'
            ? 'Yes, Restore Active'
            : pendingStatusChange?.reason === 'Deceased'
              ? 'Yes, Mark Deceased'
              : 'Yes, Mark Transferred'
        }
        tone={
          pendingStatusChange?.reason === 'Deceased'
            ? 'danger'
            : pendingStatusChange?.status === 'Inactive'
              ? 'warning'
              : 'navy'
        }
        onCancel={() => setPendingStatusChange(null)}
        onConfirm={() => {
          if (!pendingStatusChange) return;
          onQuickStatusChange(
            pendingStatusChange.member.id,
            pendingStatusChange.status,
            pendingStatusChange.reason
          );
          setPendingStatusChange(null);
        }}
      />
    </div>
  );
};
