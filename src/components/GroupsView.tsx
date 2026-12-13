import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CalendarClock,
  ChevronRight,
  HeartHandshake,
  Home,
  Layers,
  LayoutGrid,
  List,
  MapPin,
  Mic2,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { ChurchGroup, GroupCategory, Member } from '../types/church';
import { PaginationBar } from './PaginationBar';
import { ConfirmActionModal } from './ConfirmActionModal';
import {
  getGroupCategoryClasses,
  groupsViewStyles as styles,
} from '../styles/GroupsView.styles';

interface GroupsViewProps {
  groups: ChurchGroup[];
  members: Member[];
  onSaveGroup: (
    data: Omit<ChurchGroup, 'id' | 'createdAt' | 'memberIds'>,
    existingId?: string
  ) => void;
  onDeleteGroup: (groupId: string) => void;
  onAddMembersToGroup: (groupId: string, memberIds: string[]) => void;
  onRemoveMemberFromGroup: (groupId: string, memberId: string) => void;
  onNavigateToFamily: (familyName: string) => void;
}

type GroupsLayoutMode = 'cards' | 'table';

const GROUP_CATEGORIES: GroupCategory[] = [
  'Care & Cell Group',
  'Ministry Team',
  'Fellowship',
];

function getInitials(firstName: string, lastName: string): string {
  const cleaned = firstName.replace(/^Pastor\s+/i, '').trim();
  const a = cleaned.charAt(0).toUpperCase();
  const b = lastName.trim().charAt(0).toUpperCase();
  return `${a}${b}` || 'MZ';
}

function getCategoryStyle(category: GroupCategory) {
  const classes = getGroupCategoryClasses(category);
  switch (category) {
    case 'Care & Cell Group':
      return { icon: HeartHandshake, ...classes };
    case 'Ministry Team':
      return { icon: Mic2, ...classes };
    case 'Fellowship':
    default:
      return { icon: Users, ...classes };
  }
}

export const GroupsView: React.FC<GroupsViewProps> = ({
  groups,
  members,
  onSaveGroup,
  onDeleteGroup,
  onAddMembersToGroup,
  onRemoveMemberFromGroup,
  onNavigateToFamily,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | GroupCategory>('all');
  const [layoutMode, setLayoutMode] = useState<GroupsLayoutMode>('cards');
  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id || '');
  const [detailOpen, setDetailOpen] = useState(false);
  const [rosterSearch, setRosterSearch] = useState('');
  const [groupsPage, setGroupsPage] = useState(1);
  const [rosterPage, setRosterPage] = useState(1);

  type PendingGroupConfirm =
    | { kind: 'delete-group'; group: ChurchGroup }
    | { kind: 'remove-member'; group: ChurchGroup; member: Member };

  const [pendingConfirm, setPendingConfirm] =
    useState<PendingGroupConfirm | null>(null);

  // Create / Edit Group Modal state
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<ChurchGroup | null>(null);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<GroupCategory>('Care & Cell Group');
  const [formLeaderId, setFormLeaderId] = useState('');
  const [formLeaderName, setFormLeaderName] = useState('');
  const [formSchedule, setFormSchedule] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formDescription, setFormDescription] = useState('');

  // Add Members Picker Modal state
  const [addMemberModalOpen, setAddMemberModalOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerPage, setPickerPage] = useState(1);
  const [pickerSelectedIds, setPickerSelectedIds] = useState<Set<string>>(new Set());
  const pageSize = 10;

  const activeMembers = useMemo(
    () =>
      members
        .filter((m) => m.status === 'Active')
        .sort((a, b) => a.lastName.localeCompare(b.lastName)),
    [members]
  );

  const memberMap = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<GroupCategory, number> = {
      'Care & Cell Group': 0,
      'Ministry Team': 0,
      Fellowship: 0,
    };
    for (const g of groups) {
      counts[g.category] = (counts[g.category] || 0) + 1;
    }
    return counts;
  }, [groups]);

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return groups.filter((g) => {
      if (categoryFilter !== 'all' && g.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.leaderName.toLowerCase().includes(q) ||
        g.location.toLowerCase().includes(q) ||
        g.meetingSchedule.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
      );
    });
  }, [groups, categoryFilter, searchQuery]);

  const groupsTotalPages = Math.max(1, Math.ceil(filteredGroups.length / pageSize));
  const groupsCurrentPage = Math.min(groupsPage, groupsTotalPages);
  const paginatedGroups = filteredGroups.slice(
    (groupsCurrentPage - 1) * pageSize,
    groupsCurrentPage * pageSize
  );

  const activeGroup = useMemo(() => {
    return (
      filteredGroups.find((g) => g.id === selectedGroupId) ||
      groups.find((g) => g.id === selectedGroupId) ||
      filteredGroups[0] ||
      groups[0] ||
      null
    );
  }, [filteredGroups, groups, selectedGroupId]);

  const activeGroupAllMembers = useMemo(() => {
    if (!activeGroup) return [];
    return activeGroup.memberIds
      .map((id) => memberMap.get(id))
      .filter((m): m is Member => Boolean(m));
  }, [activeGroup, memberMap]);

  const activeGroupFamilyCount = useMemo(() => {
    const famIds = new Set<string>();
    for (const m of activeGroupAllMembers) {
      famIds.add(m.familyId);
    }
    return famIds.size;
  }, [activeGroupAllMembers]);

  const activeGroupMembers = useMemo(() => {
    const q = rosterSearch.trim().toLowerCase();
    return activeGroupAllMembers
      .filter((m) => {
        if (!q) return true;
        return (
          `${m.firstName} ${m.lastName}`.toLowerCase().includes(q) ||
          m.familyName.toLowerCase().includes(q) ||
          m.position.toLowerCase().includes(q) ||
          m.qrCode.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.lastName.localeCompare(b.lastName));
  }, [activeGroupAllMembers, rosterSearch]);

  const rosterTotalPages = Math.max(
    1,
    Math.ceil(activeGroupMembers.length / pageSize)
  );
  const rosterCurrentPage = Math.min(rosterPage, rosterTotalPages);
  const paginatedGroupMembers = activeGroupMembers.slice(
    (rosterCurrentPage - 1) * pageSize,
    rosterCurrentPage * pageSize
  );

  // KPI Metrics
  const stats = useMemo(() => {
    const uniqueIds = new Set<string>();
    let totalEnrollments = 0;
    let maxGroupSize = 1;
    let largestGroup: ChurchGroup | null = null;

    for (const g of groups) {
      totalEnrollments += g.memberIds.length;
      if (g.memberIds.length > maxGroupSize) maxGroupSize = g.memberIds.length;
      for (const id of g.memberIds) uniqueIds.add(id);
      if (!largestGroup || g.memberIds.length > largestGroup.memberIds.length) {
        largestGroup = g;
      }
    }

    const connectedPct =
      activeMembers.length > 0
        ? Math.round((uniqueIds.size / activeMembers.length) * 100)
        : 0;

    return {
      totalGroups: groups.length,
      uniqueEnrolledCount: uniqueIds.size,
      connectedPct,
      totalEnrollments,
      avgSize: groups.length > 0 ? Math.round(totalEnrollments / groups.length) : 0,
      maxGroupSize,
      largestGroup,
    };
  }, [groups, activeMembers.length]);

  // Picker candidates (active members not already in activeGroup)
  const availableMembersToAdd = useMemo(() => {
    if (!activeGroup) return [];
    const existingSet = new Set(activeGroup.memberIds);
    const q = pickerSearch.trim().toLowerCase();
    return activeMembers
      .filter((m) => !existingSet.has(m.id))
      .filter((m) => {
        if (!q) return true;
        return (
          `${m.firstName} ${m.lastName}`.toLowerCase().includes(q) ||
          m.familyName.toLowerCase().includes(q) ||
          m.qrCode.toLowerCase().includes(q)
        );
      });
  }, [activeGroup, activeMembers, pickerSearch]);

  const pickerTotalPages = Math.max(
    1,
    Math.ceil(availableMembersToAdd.length / pageSize)
  );
  const pickerCurrentPage = Math.min(pickerPage, pickerTotalPages);
  const paginatedAvailableMembers = availableMembersToAdd.slice(
    (pickerCurrentPage - 1) * pageSize,
    pickerCurrentPage * pageSize
  );

  const openGroupRoster = (groupId: string) => {
    setSelectedGroupId(groupId);
    setPendingConfirm(null);
    setRosterSearch('');
    setRosterPage(1);
    setDetailOpen(true);
  };

  const openCreateModal = () => {
    setEditingGroup(null);
    setFormName('');
    setFormCategory('Care & Cell Group');
    const defaultLeader = activeMembers[0];
    setFormLeaderId(defaultLeader?.id || '');
    setFormLeaderName(
      defaultLeader ? `${defaultLeader.firstName} ${defaultLeader.lastName}` : ''
    );
    setFormSchedule('Wednesdays · 7:00 PM');
    setFormLocation('Main Fellowship Hall');
    setFormDescription('');
    setGroupModalOpen(true);
  };

  const openEditModal = (group: ChurchGroup) => {
    setEditingGroup(group);
    setFormName(group.name);
    setFormCategory(group.category);
    setFormLeaderId(group.leaderId || '');
    setFormLeaderName(group.leaderName);
    setFormSchedule(group.meetingSchedule);
    setFormLocation(group.location);
    setFormDescription(group.description);
    setGroupModalOpen(true);
  };

  const handleGroupFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    onSaveGroup(
      {
        name: formName.trim(),
        category: formCategory,
        leaderId: formLeaderId || undefined,
        leaderName: formLeaderName.trim() || 'Assigned Leader',
        meetingSchedule: formSchedule.trim() || 'Weekly Schedule TBD',
        location: formLocation.trim() || 'Church Sanctuary',
        description: formDescription.trim(),
      },
      editingGroup?.id
    );
    setGroupModalOpen(false);
  };

  const handleOpenAddMembers = () => {
    setPickerSearch('');
    setPickerPage(1);
    setPickerSelectedIds(new Set());
    setAddMemberModalOpen(true);
  };

  const togglePickerMember = (id: string) => {
    setPickerSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAllShownPicker = () => {
    setPickerSelectedIds((prev) => {
      const next = new Set(prev);
      paginatedAvailableMembers.forEach((m) => next.add(m.id));
      return next;
    });
  };

  const handleConfirmAddMembers = () => {
    if (!activeGroup || pickerSelectedIds.size === 0) return;
    onAddMembersToGroup(activeGroup.id, Array.from(pickerSelectedIds));
    setAddMemberModalOpen(false);
  };

  // Shared spacious Group Detail & Roster component (Zero horizontal overflow, zero double scrollbars)
  const renderGroupDetailPanel = (group: ChurchGroup) => {
    const style = getCategoryStyle(group.category);
    const CategoryIcon = style.icon;
    const leaderMember = group.leaderId ? memberMap.get(group.leaderId) : undefined;

    return (
      <div className={styles.detailCard}>
        {/* Top Navigation Bar */}
        <div className={styles.detailTopBar}>
            <button
              type="button"
              onClick={() => {
                setDetailOpen(false);
                setPendingConfirm(null);
              }}
              className={styles.backBtn}
            >
              <ArrowLeft className={styles.backIcon} />
              <span>Back to All Groups</span>
            </button>

            <div className={styles.switchGroupRow}>
              <label
                htmlFor="quick-switch-group"
                className={styles.switchGroupLabel}
              >
                Switch group:
              </label>
              <select
                id="quick-switch-group"
                value={group.id}
                onChange={(e) => {
                  setSelectedGroupId(e.target.value);
                  setRosterSearch('');
                  setRosterPage(1);
                  setPendingConfirm(null);
                }}
                className={styles.switchGroupSelect}
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.memberIds.length})
                  </option>
                ))}
              </select>
            </div>
          </div>

        {/* Group Identity Header */}
        <div className={styles.detailHeader}>
          <div className={styles.detailHeaderTop}>
            <div className={styles.detailIdentity}>
              <div className={styles.detailCategoryBox(style.boxClass)}>
                <CategoryIcon className={styles.detailCategoryIcon} />
              </div>
              <div className={styles.minW0}>
                <p className={styles.detailCategoryMeta(style.labelClass)}>
                  {group.category} · <span className={styles.monoText}>{group.id}</span>
                </p>
                <h2 className={styles.detailTitle}>
                  {group.name}
                </h2>
              </div>
            </div>

            <div className={styles.detailActions}>
              <button
                type="button"
                onClick={() => openEditModal(group)}
                className={styles.editGroupBtn}
              >
                <Pencil className={styles.editGroupIcon} />
                <span>Edit Group</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setPendingConfirm({
                    kind: 'delete-group',
                    group,
                  })
                }
                className={styles.deleteGroupBtn}
                aria-label={`Delete ${group.name}`}
              >
                <Trash2 className={styles.iconSm} />
                <span>Delete</span>
              </button>
            </div>
          </div>

          {group.description && (
            <p className={styles.detailDescription}>
              {group.description}
            </p>
          )}
        </div>

        {/* Un-truncated 4-Column Metadata Strip (2x2 on narrow, 4-col on wide) */}
        <div className={styles.metaStrip}>
          <div className={styles.metaCell}>
            <span className={styles.metaLabel}>
              Group Leader
            </span>
            <span className={styles.metaValueDark}>
              {group.leaderName}
            </span>
            {leaderMember && (
              <span className={styles.metaSubText}>
                {leaderMember.position}
              </span>
            )}
          </div>

          <div className={styles.metaCell}>
            <span className={styles.metaLabel}>
              Meeting Schedule
            </span>
            <span className={styles.metaValueNavy}>
              {group.meetingSchedule}
            </span>
          </div>

          <div className={styles.metaCell}>
            <span className={styles.metaLabel}>
              Venue / Room
            </span>
            <span className={styles.metaValueDark}>
              {group.location}
            </span>
          </div>

          <div className={styles.metaCell}>
            <span className={styles.metaLabel}>
              Participation
            </span>
            <span className={styles.metaValueBlue}>
              {group.memberIds.length} members · {activeGroupFamilyCount} families
            </span>
          </div>
        </div>

        {/* Roster Toolbar */}
        <div className={styles.rosterToolbar}>
          <div>
            <h3 className={styles.rosterTitle}>
              Enrolled Roster
            </h3>
            <p className={styles.rosterSub}>
              {activeGroupMembers.length} enrolled member
              {activeGroupMembers.length === 1 ? '' : 's'}
            </p>
          </div>

          <div className={styles.rosterControls}>
            <div className={styles.searchWrapRelative}>
              <Search className={styles.searchIconSm} />
              <input
                type="search"
                value={rosterSearch}
                onChange={(e) => {
                  setRosterSearch(e.target.value);
                  setRosterPage(1);
                }}
                placeholder="Search name, family, role, or QR..."
                className={styles.rosterSearchInput}
              />
            </div>

            <button
              type="button"
              onClick={handleOpenAddMembers}
              className={styles.addMembersBtn}
            >
              <UserPlus className={styles.addMembersIcon} />
              <span>Add Members</span>
            </button>
          </div>
        </div>

        {/* Responsive Zero-Overflow Member Roster Rows */}
        {activeGroupMembers.length === 0 ? (
          <div className={styles.rosterEmpty}>
            <Users className={styles.emptyIconLg} />
            <p className={styles.emptyTitle}>
              {rosterSearch
                ? 'No enrolled members match your search.'
                : 'No members enrolled in this group yet.'}
            </p>
            {!rosterSearch && (
              <button
                type="button"
                onClick={handleOpenAddMembers}
                className={styles.enrollFirstBtn}
              >
                <UserPlus className={styles.addMembersIcon} />
                <span>Enroll First Members</span>
              </button>
            )}
          </div>
        ) : (
          <div>
            {/* Column Header on md+ */}
            <div className={styles.rosterHeaderRow}>
              <div className={styles.colSpan5}>Member &amp; Church Role</div>
              <div className={styles.colSpan3}>Family Household</div>
              <div className={styles.colSpan2}>Phone</div>
              <div className={styles.colSpan2Right}>Status &amp; Action</div>
            </div>

            <div className={styles.rosterList}>
              {paginatedGroupMembers.map((m) => (
                <div key={m.id} className={styles.rosterRow}>
                  {/* Member */}
                  <div className={styles.rosterMemberCol}>
                    <div className={styles.rosterAvatar}>
                      {getInitials(m.firstName, m.lastName)}
                    </div>
                    <div className={styles.minW0}>
                      <div className={styles.rosterMemberName}>
                        {m.firstName} {m.lastName}
                      </div>
                      <div className={styles.rosterMemberMeta}>
                        {m.qrCode} · {m.position}
                      </div>
                    </div>
                  </div>

                  {/* Family */}
                  <div className={styles.rosterFamilyCol}>
                    <button
                      type="button"
                      onClick={() => onNavigateToFamily(m.familyName)}
                      className={styles.rosterFamilyBtn}
                    >
                      {m.familyName}
                    </button>
                    <span className={styles.rosterMobilePhone}>
                      {m.phone}
                    </span>
                  </div>

                  {/* Phone */}
                  <div className={styles.rosterPhoneCol}>
                    <Phone className={styles.phoneIcon} />
                    <span>{m.phone}</span>
                  </div>

                  {/* Status + Remove */}
                  <div className={styles.rosterActionCol}>
                    <span className={styles.memberStatus(m.status === 'Active')}>
                      {m.status}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingConfirm({
                          kind: 'remove-member',
                          group,
                          member: m,
                        })
                      }
                      className={styles.removeMemberBtn}
                      title={`Remove ${m.firstName} ${m.lastName} from group`}
                    >
                      <UserMinus className={styles.iconSm} />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <PaginationBar
          currentPage={rosterCurrentPage}
          totalPages={rosterTotalPages}
          totalItems={activeGroupMembers.length}
          pageSize={pageSize}
          itemLabel="members"
          onPageChange={setRosterPage}
          variant="footer"
        />
      </div>
    );
  };

  return (
    <div className={styles.page}>
      {/* Full-Page Group Detail & Roster View when a group is opened */}
      {detailOpen && activeGroup ? (
        renderGroupDetailPanel(activeGroup)
      ) : (
        <>
          {/* 4-Column KPI Summary Strip */}
          <div className={styles.kpiGrid}>
            <div className={styles.kpiCardNavy}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Total Church Groups
                </p>
                <div className={styles.kpiIconNavy}>
                  <Layers className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueNavy}>
                {stats.totalGroups}
              </p>
              <p className={styles.kpiSub}>
                {categoryCounts['Care & Cell Group']} Care ·{' '}
                {categoryCounts['Ministry Team']} Ministry ·{' '}
                {categoryCounts.Fellowship} Fellowship
              </p>
            </div>

            <div className={styles.kpiCardGreen}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Members Connected
                </p>
                <div className={styles.kpiIconGreen}>
                  <UserCheck className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueGreen}>
                {stats.uniqueEnrolledCount.toLocaleString()}
              </p>
              <p className={styles.kpiSubTabular}>
                {stats.connectedPct}% of {activeMembers.length.toLocaleString()}{' '}
                active members
              </p>
            </div>

            <div className={styles.kpiCardBlue}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Total Group Enrollments
                </p>
                <div className={styles.kpiIconBlue}>
                  <Users className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueNavy}>
                {stats.totalEnrollments.toLocaleString()}
              </p>
              <p className={styles.kpiSubTabular}>
                Avg {stats.avgSize} members per group
              </p>
            </div>

            <div className={styles.kpiCardGold}>
              <div className={styles.kpiHeader}>
                <p className={styles.kpiLabel}>
                  Largest Active Group
                </p>
                <div className={styles.kpiIconGold}>
                  <Award className={styles.kpiIcon} />
                </div>
              </div>
              <p className={styles.kpiValueGold}>
                {stats.largestGroup ? stats.largestGroup.memberIds.length : 0}
              </p>
              <p className={styles.kpiSubBlue}>
                {stats.largestGroup
                  ? stats.largestGroup.name
                  : 'No groups created yet'}
              </p>
            </div>
          </div>

          {/* Filter & Layout Toolbar */}
          <div className={styles.toolbarCard}>
            <div className={styles.toolbarTopRow}>
              {/* Category Segmented Tabs */}
              <div className={styles.categoryTabs}>
                <button
                  type="button"
                  onClick={() => {
                    setCategoryFilter('all');
                    setGroupsPage(1);
                  }}
                  className={styles.categoryTabBtn(categoryFilter === 'all')}
                >
                  All Groups ({groups.length})
                </button>
                {GROUP_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategoryFilter(cat);
                      setGroupsPage(1);
                    }}
                    className={styles.categoryTabBtn(categoryFilter === cat)}
                  >
                    {cat} ({categoryCounts[cat]})
                  </button>
                ))}
              </div>

              {/* View Mode + Create Button */}
              <div className={styles.toolbarRight}>
                <div className={styles.layoutSwitch}>
                  <button
                    type="button"
                    onClick={() => {
                      setLayoutMode('cards');
                      setDetailOpen(false);
                    }}
                    className={styles.layoutBtn(layoutMode === 'cards')}
                  >
                    <LayoutGrid className={styles.iconSm} />
                    <span>Cards</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLayoutMode('table');
                      setDetailOpen(false);
                    }}
                    className={styles.layoutBtn(layoutMode === 'table')}
                  >
                    <List className={styles.iconSm} />
                    <span>Table</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={openCreateModal}
                  className={styles.createGroupBtn}
                >
                  <Plus className={styles.createGroupIcon} />
                  <span>Create Group</span>
                </button>
              </div>
            </div>

            {/* Search Input Row */}
            <div className={styles.searchRow}>
              <div className={styles.searchWrapFlex}>
                <Search className={styles.searchIconMd} />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setGroupsPage(1);
                  }}
                  placeholder="Search group name, leader, schedule, or venue..."
                  className={styles.toolbarSearchInput}
                />
              </div>
              <span className={styles.matchCountText}>
                {filteredGroups.length} matching group
                {filteredGroups.length === 1 ? '' : 's'}
              </span>
            </div>
          </div>

          {/* Empty State */}
          {filteredGroups.length === 0 ? (
            <section className={styles.emptyCard}>
              <Layers className={styles.emptyIconLg} />
              <p className={styles.emptyTitle}>
                No church groups match your current filter.
              </p>
              <p className={styles.emptySub}>
                Try clearing your search or create a new care group or ministry team.
              </p>
              <button
                type="button"
                onClick={openCreateModal}
                className={styles.emptyCreateBtn}
              >
                <Plus className={styles.addMembersIcon} />
                <span>Create New Group</span>
              </button>
            </section>
          ) : layoutMode === 'cards' ? (
            /* Balanced 2-Column Group Cards */
            <div className={styles.cardsWrapper}>
              <div className={styles.cardsGrid}>
                {paginatedGroups.map((group) => {
                const style = getCategoryStyle(group.category);
                const CategoryIcon = style.icon;
                const previewMembers = group.memberIds
                  .slice(0, 5)
                  .map((id) => memberMap.get(id))
                  .filter((m): m is Member => Boolean(m));
                const extraCount = Math.max(
                  0,
                  group.memberIds.length - previewMembers.length
                );
                const relativePct = Math.round(
                  (group.memberIds.length / stats.maxGroupSize) * 100
                );

                return (
                  <article
                    key={group.id}
                    onClick={() => openGroupRoster(group.id)}
                    className={styles.groupCard}
                  >
                    <div>
                      <div className={styles.cardBody}>
                        <div className={styles.cardTop}>
                          <div className={styles.cardIdentity}>
                            <div className={styles.cardCategoryBox(style.boxClass)}>
                              <CategoryIcon className={styles.detailCategoryIcon} />
                            </div>
                            <div className={styles.minW0}>
                              <p className={styles.cardCategoryLabel(style.labelClass)}>
                                {group.category}
                              </p>
                              <h3 className={styles.cardTitle}>
                                {group.name}
                              </h3>
                            </div>
                          </div>

                          <div className={styles.cardCountCol}>
                            <span className={styles.cardCountNum}>
                              {group.memberIds.length}
                            </span>
                            <span className={styles.cardCountLabel}>
                              members
                            </span>
                          </div>
                        </div>

                        {group.description && (
                          <p className={styles.cardDesc}>
                            {group.description}
                          </p>
                        )}

                        <div className={styles.cardProgressRow}>
                          <div className={styles.cardProgressTrack}>
                            <div
                              className={styles.barFillRounded(style.barClass)}
                              style={styles.barWidthStyle(
                                Math.max(group.memberIds.length > 0 ? 4 : 0, relativePct)
                              )}
                            />
                          </div>
                          <span className={styles.cardCongPct}>
                            {activeMembers.length > 0
                              ? `${Math.round(
                                  (group.memberIds.length / activeMembers.length) *
                                    100
                                )}% of congregation`
                              : '0%'}
                          </span>
                        </div>
                      </div>

                      <div className={styles.cardMetaGrid}>
                        <div className={styles.minW0}>
                          <p className={styles.cardMetaLabel}>
                            Group Leader
                          </p>
                          <p className={styles.cardMetaLeader}>
                            {group.leaderName}
                          </p>
                        </div>

                        <div className={styles.minW0}>
                          <p className={styles.cardMetaLabelInline}>
                            <CalendarClock className={styles.iconSchedule} />
                            <span>Schedule</span>
                          </p>
                          <p className={styles.cardMetaSchedule}>
                            {group.meetingSchedule}
                          </p>
                        </div>

                        <div className={styles.minW0}>
                          <p className={styles.cardMetaLabelInline}>
                            <MapPin className={styles.iconVenue} />
                            <span>Venue</span>
                          </p>
                          <p className={styles.cardMetaVenue}>
                            {group.location}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className={styles.cardFooter}>
                      <div className={styles.cardAvatarsWrap}>
                        {previewMembers.length > 0 ? (
                          <div className={styles.avatarRow}>
                            <div className={styles.avatarStack}>
                              {previewMembers.map((m, idx) => (
                                <span
                                  key={m.id}
                                  title={`${m.firstName} ${m.lastName}`}
                                  className={styles.avatarCircle(idx)}
                                >
                                  {getInitials(m.firstName, m.lastName)}
                                </span>
                              ))}
                            </div>
                            {extraCount > 0 && (
                              <span className={styles.extraCount}>
                                +{extraCount} more
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className={styles.noMembersYet}>
                            No members yet
                          </span>
                        )}
                      </div>

                      <div
                        className={styles.cardFooterActions}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => openEditModal(group)}
                          className={styles.cardEditBtn}
                          aria-label={`Edit ${group.name}`}
                          title="Edit group details"
                        >
                          <Pencil className={styles.iconSm} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openGroupRoster(group.id)}
                          className={styles.manageRosterBtn}
                        >
                          <span>Manage Roster</span>
                          <ChevronRight className={styles.iconSm} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
              </div>
              <PaginationBar
                currentPage={groupsCurrentPage}
                totalPages={groupsTotalPages}
                totalItems={filteredGroups.length}
                pageSize={pageSize}
                itemLabel="groups"
                onPageChange={setGroupsPage}
                variant="card"
              />
            </div>
          ) : (
            /* Clean Groups Table View */
            <section className={styles.tableSection}>
              <div className={styles.tableScroll}>
                <table className={styles.table}>
                  <thead className={styles.thead}>
                    <tr className={styles.thRow}>
                      <th className={styles.thCell}>Group / Ministry</th>
                      <th className={styles.thCell}>Category</th>
                      <th className={styles.thCell}>Leader</th>
                      <th className={styles.thCell}>Schedule &amp; Venue</th>
                      <th className={styles.thCellMembers}>Members</th>
                      <th className={styles.thCellRight}>Action</th>
                    </tr>
                  </thead>
                  <tbody className={styles.tbody}>
                    {paginatedGroups.map((group) => {
                      const style = getCategoryStyle(group.category);
                      const relativePct = Math.round(
                        (group.memberIds.length / stats.maxGroupSize) * 100
                      );
                      return (
                        <tr
                          key={group.id}
                          onClick={() => openGroupRoster(group.id)}
                          className={styles.tableTr}
                        >
                          <td className={styles.tdCell}>
                            <div className={styles.tableGroupName}>
                              {group.name}
                            </div>
                            <div className={styles.tableGroupId}>
                              {group.id}
                            </div>
                          </td>
                          <td className={styles.tdCategory}>
                            <span className={style.labelClass}>
                              {group.category}
                            </span>
                          </td>
                          <td className={styles.tdLeader}>
                            {group.leaderName}
                          </td>
                          <td className={styles.tdSchedule}>
                            <div className={styles.tableScheduleText}>
                              {group.meetingSchedule}
                            </div>
                            <div className={styles.tableLocationText}>{group.location}</div>
                          </td>
                          <td className={styles.tdCell}>
                            <div className={styles.tableBarRow}>
                              <div className={styles.tableBarTrack}>
                                <div
                                  className={styles.barFillRounded(style.barClass)}
                                  style={styles.barWidthStyle(
                                    Math.max(group.memberIds.length > 0 ? 4 : 0, relativePct)
                                  )}
                                />
                              </div>
                              <span className={styles.tableMemberCount}>
                                {group.memberIds.length}
                              </span>
                            </div>
                          </td>
                          <td
                            className={styles.tdActionRight}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className={styles.tableActionsInline}>
                              <button
                                type="button"
                                onClick={() => openEditModal(group)}
                                className={styles.tableEditBtn}
                                aria-label={`Edit ${group.name}`}
                              >
                                <Pencil className={styles.iconSm} />
                              </button>
                              <button
                                type="button"
                                onClick={() => openGroupRoster(group.id)}
                                className={styles.tableRosterBtn}
                              >
                                <span>Roster</span>
                                <ChevronRight className={styles.iconSm} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <PaginationBar
                currentPage={groupsCurrentPage}
                totalPages={groupsTotalPages}
                totalItems={filteredGroups.length}
                pageSize={pageSize}
                itemLabel="groups"
                onPageChange={setGroupsPage}
                variant="footer"
              />
            </section>
          )}
        </>
      )}

      {/* Create / Edit Group Modal */}
      {groupModalOpen && (
        <div className={styles.modalBackdrop}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingGroup ? 'Edit Group' : 'Create Group'}
            className={styles.groupDialog}
          >
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {editingGroup ? 'Edit Church Group' : 'Create New Church Group'}
              </h3>
              <button
                type="button"
                onClick={() => setGroupModalOpen(false)}
                className={styles.modalCloseBtn}
                aria-label="Close modal"
              >
                <X className={styles.modalCloseIcon} />
              </button>
            </div>

            <form onSubmit={handleGroupFormSubmit} className={styles.modalForm}>
              <div>
                <label className={styles.fieldLabel}>
                  Group / Ministry Name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g., Lenienza District Care Group"
                  className={styles.modalInput}
                />
              </div>

              <div className={styles.modalGridTwo}>
                <div>
                  <label className={styles.fieldLabel}>
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) =>
                      setFormCategory(e.target.value as GroupCategory)
                    }
                    className={styles.modalInput}
                  >
                    {GROUP_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={styles.fieldLabel}>
                    Assign Leader from Directory
                  </label>
                  <select
                    value={formLeaderId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setFormLeaderId(id);
                      const picked = memberMap.get(id);
                      if (picked) {
                        setFormLeaderName(`${picked.firstName} ${picked.lastName}`);
                      }
                    }}
                    className={styles.modalInput}
                  >
                    <option value="">Custom leader name...</option>
                    {activeMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.firstName} {m.lastName} ({m.position})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={styles.fieldLabel}>
                  Leader Display Name
                </label>
                <input
                  type="text"
                  value={formLeaderName}
                  onChange={(e) => {
                    setFormLeaderName(e.target.value);
                    setFormLeaderId('');
                  }}
                  placeholder="Leader full name"
                  className={styles.modalInput}
                />
              </div>

              <div className={styles.modalGridTwo}>
                <div>
                  <label className={styles.fieldLabel}>
                    Meeting Schedule
                  </label>
                  <input
                    type="text"
                    value={formSchedule}
                    onChange={(e) => setFormSchedule(e.target.value)}
                    placeholder="e.g., Wednesdays · 7:00 PM"
                    className={styles.modalInput}
                  />
                </div>

                <div>
                  <label className={styles.fieldLabel}>
                    Venue / Location
                  </label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    placeholder="e.g., Fellowship Hall"
                    className={styles.modalInput}
                  />
                </div>
              </div>

              <div>
                <label className={styles.fieldLabel}>
                  Description / Purpose
                </label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Brief summary of group activities and focus..."
                  className={styles.modalInput}
                />
              </div>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  onClick={() => setGroupModalOpen(false)}
                  className={styles.modalCancelBtn}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.modalSubmitBtn}>
                  {editingGroup ? 'Save Changes' : 'Create Group'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Members to Group Modal */}
      {addMemberModalOpen && activeGroup && (
        <div className={styles.modalBackdrop}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Add members to group"
            className={styles.pickerDialog}
          >
            <div className={styles.pickerHeader}>
              <div>
                <h3 className={styles.modalTitle}>
                  Add Members to {activeGroup.name}
                </h3>
                <p className={styles.pickerSub}>
                  Select active congregation members to enroll.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddMemberModalOpen(false)}
                className={styles.modalCloseBtn}
                aria-label="Close modal"
              >
                <X className={styles.modalCloseIcon} />
              </button>
            </div>

            <div className={styles.pickerToolbar}>
              <div className={styles.searchWrapRelative}>
                <Search className={styles.searchIconMd} />
                <input
                  type="search"
                  value={pickerSearch}
                  onChange={(e) => {
                    setPickerSearch(e.target.value);
                    setPickerPage(1);
                  }}
                  placeholder="Search member name, family, or QR ID..."
                  className={styles.pickerSearchInput}
                />
              </div>

              {availableMembersToAdd.length > 0 && (
                <div className={styles.pickerMetaBar}>
                  <span className={styles.pickerAvailableCount}>
                    {availableMembersToAdd.length} available member
                    {availableMembersToAdd.length === 1 ? '' : 's'}
                  </span>
                  <div className={styles.pickerActions}>
                    <button
                      type="button"
                      onClick={handleSelectAllShownPicker}
                      className={styles.pickerSelectPageBtn}
                    >
                      Select page ({paginatedAvailableMembers.length})
                    </button>
                    {pickerSelectedIds.size > 0 && (
                      <button
                        type="button"
                        onClick={() => setPickerSelectedIds(new Set())}
                        className={styles.pickerClearBtn}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className={styles.pickerList}>
              {paginatedAvailableMembers.length === 0 ? (
                <div className={styles.pickerEmpty}>
                  No matching active members available to add.
                </div>
              ) : (
                paginatedAvailableMembers.map((m) => {
                  const checked = pickerSelectedIds.has(m.id);
                  return (
                    <label key={m.id} className={styles.pickerRow(checked)}>
                      <div className={styles.pickerRowLeft}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePickerMember(m.id)}
                          className={styles.pickerCheckbox}
                        />
                        <div className={styles.pickerAvatar}>
                          {getInitials(m.firstName, m.lastName)}
                        </div>
                        <div className={styles.minW0}>
                          <div className={styles.pickerMemberName}>
                            {m.firstName} {m.lastName}
                          </div>
                          <div className={styles.pickerMemberMeta}>
                            {m.familyName} · {m.qrCode}
                          </div>
                        </div>
                      </div>
                      <span className={styles.pickerStatusTag}>
                        {m.membershipStatus}
                      </span>
                    </label>
                  );
                })
              )}
            </div>

            <PaginationBar
              currentPage={pickerCurrentPage}
              totalPages={pickerTotalPages}
              totalItems={availableMembersToAdd.length}
              pageSize={pageSize}
              itemLabel="available"
              onPageChange={setPickerPage}
              variant="compact"
            />

            <div className={styles.pickerFooter}>
              <span className={styles.pickerSelectedText}>
                {pickerSelectedIds.size} selected
              </span>
              <div className={styles.pickerFooterBtns}>
                <button
                  type="button"
                  onClick={() => setAddMemberModalOpen(false)}
                  className={styles.pickerCancelBtn}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmAddMembers}
                  disabled={pickerSelectedIds.size === 0}
                  className={styles.pickerConfirmBtn}
                >
                  Add Selected Members
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmActionModal
        open={pendingConfirm !== null}
        title={
          pendingConfirm?.kind === 'delete-group'
            ? 'Delete Church Group?'
            : 'Remove Member from Group?'
        }
        message={
          pendingConfirm?.kind === 'delete-group'
            ? 'Are you sure you want to permanently delete this church group?'
            : pendingConfirm?.kind === 'remove-member'
              ? `Are you sure you want to remove this member from ${pendingConfirm.group.name}?`
              : ''
        }
        itemLabel={
          pendingConfirm?.kind === 'delete-group'
            ? `${pendingConfirm.group.name} (${pendingConfirm.group.category})`
            : pendingConfirm?.kind === 'remove-member'
              ? `${pendingConfirm.member.firstName} ${pendingConfirm.member.lastName} · ${pendingConfirm.member.familyName}`
              : undefined
        }
        detailNote={
          pendingConfirm?.kind === 'delete-group'
            ? `${pendingConfirm.group.memberIds.length} enrolled member(s) will be detached from this group. Member profiles in the directory will not be deleted.`
            : 'They will remain in the main congregation directory and can be re-enrolled anytime.'
        }
        confirmLabel={
          pendingConfirm?.kind === 'delete-group'
            ? 'Yes, Delete Group'
            : 'Yes, Remove Member'
        }
        tone="danger"
        onCancel={() => setPendingConfirm(null)}
        onConfirm={() => {
          if (!pendingConfirm) return;
          if (pendingConfirm.kind === 'delete-group') {
            onDeleteGroup(pendingConfirm.group.id);
            setDetailOpen(false);
          } else {
            onRemoveMemberFromGroup(
              pendingConfirm.group.id,
              pendingConfirm.member.id
            );
          }
          setPendingConfirm(null);
        }}
      />
    </div>
  );
};
