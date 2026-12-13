import type { CSSProperties } from 'react';
import { GroupCategory } from '../types/church';

export function getGroupCategoryClasses(category: GroupCategory) {
  switch (category) {
    case 'Care & Cell Group':
      return {
        boxClass: 'bg-[#FAF3E0] text-[#9A701C]',
        labelClass: 'text-[#9A701C]',
        barClass: 'bg-[#C8A24A]',
      };
    case 'Ministry Team':
      return {
        boxClass: 'bg-[#13223D] text-[#E8C97A]',
        labelClass: 'text-[#13223D]',
        barClass: 'bg-[#13223D]',
      };
    case 'Fellowship':
    default:
      return {
        boxClass: 'bg-[#EBF0F7] text-[#2C4E78]',
        labelClass: 'text-[#2C4E78]',
        barClass: 'bg-[#2C4E78]',
      };
  }
}

export const groupsViewStyles = {
  page: 'space-y-6',

  // Shared Detail Panel
  detailCard: 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden',
  detailTopBar:
    'px-5 py-3 border-b border-[#E4DFD4] bg-[#FAF8F4] flex flex-wrap items-center justify-between gap-3',
  backBtn:
    'inline-flex items-center gap-1.5 text-xs font-semibold text-[#13223D] hover:text-[#9A701C] transition-colors whitespace-nowrap',
  backIcon: 'w-4 h-4',
  switchGroupRow: 'flex items-center gap-2',
  switchGroupLabel: 'text-xs text-[#5E708A] hidden sm:inline',
  switchGroupSelect:
    'px-3 py-1.5 text-xs border border-[#E4DFD4] rounded-lg bg-white text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D] max-w-[260px]',

  detailHeader: 'p-5 sm:p-6 border-b border-[#E4DFD4] space-y-3',
  detailHeaderTop: 'flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4',
  detailIdentity: 'flex items-start gap-3.5 min-w-0',
  detailCategoryBox: (boxClass: string) =>
    `w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${boxClass}`,
  detailCategoryIcon: 'w-5 h-5',
  minW0: 'min-w-0',
  detailCategoryMeta: (labelClass: string) => `text-xs font-medium ${labelClass}`,
  monoText: 'font-mono',
  detailTitle: 'font-display font-bold text-xl text-[#101B2E] leading-snug mt-0.5',
  detailActions: 'flex flex-wrap items-center gap-2 shrink-0',
  editGroupBtn:
    'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E4DFD4] bg-white text-xs font-semibold text-[#13223D] hover:bg-[#ECE8DE] transition-colors whitespace-nowrap',
  editGroupIcon: 'w-3.5 h-3.5 text-[#9A701C]',
  confirmDeleteGroup: 'inline-flex items-center gap-1.5',
  confirmDeleteBtn:
    'px-3.5 py-2 rounded-lg bg-[#B4433A] text-white text-xs font-semibold hover:bg-[#96362E] whitespace-nowrap',
  cancelDeleteBtn:
    'px-3 py-2 rounded-lg border border-[#E4DFD4] bg-white text-xs text-[#475871] hover:bg-[#ECE8DE]',
  deleteGroupBtn:
    'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E4DFD4] bg-white text-xs font-semibold text-[#B4433A] hover:bg-[#FCECEC] transition-colors whitespace-nowrap',
  iconSm: 'w-3.5 h-3.5',
  detailDescription: 'text-sm text-[#475871] leading-relaxed max-w-3xl',

  metaStrip:
    'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 border-b border-[#E4DFD4] divide-y sm:divide-y-0 sm:divide-x divide-[#EDE9DF] bg-[#FAF8F4]/70',
  metaCell: 'px-5 py-3.5',
  metaLabel: 'text-[11px] font-medium text-[#5E708A] block',
  metaValueDark: 'text-sm font-semibold text-[#101B2E] mt-0.5 block',
  metaSubText: 'text-xs text-[#5E708A] block mt-0.5',
  metaValueNavy: 'text-sm font-semibold text-[#13223D] mt-0.5 block',
  metaValueBlue: 'text-sm font-semibold text-[#2C4E78] mt-0.5 block tabular-nums',

  rosterToolbar:
    'px-5 py-4 border-b border-[#E4DFD4] bg-[#FFFFFF] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3',
  rosterTitle: 'font-display font-semibold text-base text-[#101B2E]',
  rosterSub: 'text-xs text-[#5E708A] tabular-nums',
  rosterControls: 'flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5',
  searchWrapRelative: 'relative',
  searchIconSm:
    'w-3.5 h-3.5 text-[#6B87A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none',
  rosterSearchInput:
    'pl-8 pr-3 py-2 text-xs border border-[#E4DFD4] rounded-lg bg-[#FAF8F4] text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D] w-full sm:w-60',
  addMembersBtn:
    'inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#13223D] text-[#FFFFFF] text-xs font-semibold hover:bg-[#1B2D4F] transition-colors whitespace-nowrap shrink-0',
  addMembersIcon: 'w-3.5 h-3.5 text-[#E8C97A]',

  rosterEmpty: 'p-12 text-center',
  emptyIconLg: 'w-7 h-7 text-[#6B87A6] mx-auto mb-2',
  emptyTitle: 'text-sm font-medium text-[#2B3A52]',
  enrollFirstBtn:
    'mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#13223D] text-white text-xs font-medium hover:bg-[#1B2D4F]',

  rosterHeaderRow:
    'hidden md:grid md:grid-cols-12 gap-3 px-5 py-2.5 bg-[#F2EFE7] border-b border-[#E4DFD4] text-xs font-semibold text-[#2B3A52]',
  colSpan5: 'col-span-5',
  colSpan3: 'col-span-3',
  colSpan2: 'col-span-2',
  colSpan2Right: 'col-span-2 text-right',
  rosterList: 'divide-y divide-[#EDE9DF]',
  rosterRow:
    'px-5 py-3.5 hover:bg-[#FAF8F4] transition-colors grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-3 items-start md:items-center',
  rosterMemberCol: 'md:col-span-5 flex items-center gap-3 min-w-0',
  rosterAvatar:
    'w-9 h-9 rounded-full bg-[#13223D] text-[#E8C97A] text-xs font-bold flex items-center justify-center shrink-0',
  rosterMemberName: 'text-sm font-semibold text-[#101B2E] truncate',
  rosterMemberMeta: 'text-xs text-[#5E708A] font-mono tabular-nums truncate',
  rosterFamilyCol: 'md:col-span-3 min-w-0 pl-12 md:pl-0',
  rosterFamilyBtn:
    'text-xs font-medium text-[#2C4E78] hover:underline text-left truncate max-w-full block',
  rosterMobilePhone:
    'text-[11px] text-[#5E708A] md:hidden block mt-0.5 font-mono tabular-nums',
  rosterPhoneCol:
    'hidden md:flex md:col-span-2 items-center gap-1.5 text-xs font-mono text-[#475871] tabular-nums whitespace-nowrap',
  phoneIcon: 'w-3 h-3 text-[#6B87A6] shrink-0',
  rosterActionCol:
    'md:col-span-2 flex items-center justify-between md:justify-end gap-3 pl-12 md:pl-0',
  memberStatus: (isActive: boolean) =>
    `text-xs font-semibold whitespace-nowrap ${
      isActive ? 'text-[#1E6B43]' : 'text-[#9A701C]'
    }`,
  removeMemberBtn:
    'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E4DFD4] bg-white text-xs font-medium text-[#475871] hover:text-[#B4433A] hover:border-[#E5B8B4] hover:bg-[#FCECEC]/40 transition-colors whitespace-nowrap shrink-0',

  // KPI Strip
  kpiGrid: 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4',
  kpiCardNavy:
    'bg-gradient-to-br from-[#EEF3FA] via-[#E4ECF6] to-[#D8E3F2] border border-[#BDCBDD] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(19,34,61,0.12)] hover:shadow-[0_8px_20px_-4px_rgba(19,34,61,0.18)] hover:border-[#9FB4CE] transition-all duration-200',
  kpiCardGreen:
    'bg-gradient-to-br from-[#ECF7F0] via-[#E1F1E8] to-[#D1E9DC] border border-[#A8CEBA] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(30,107,67,0.12)] hover:shadow-[0_8px_20px_-4px_rgba(30,107,67,0.18)] hover:border-[#8AB9A0] transition-all duration-200',
  kpiCardBlue:
    'bg-gradient-to-br from-[#ECF4FC] via-[#E1ECFA] to-[#D2E2F5] border border-[#B3CBE6] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(44,78,120,0.12)] hover:shadow-[0_8px_20px_-4px_rgba(44,78,120,0.18)] hover:border-[#93B4DA] transition-all duration-200',
  kpiCardGold:
    'bg-gradient-to-br from-[#FBF4E2] via-[#F6EBD0] to-[#EFE0BA] border border-[#D8C18B] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(154,112,28,0.14)] hover:shadow-[0_8px_20px_-4px_rgba(154,112,28,0.2)] hover:border-[#C5A662] transition-all duration-200',
  kpiHeader: 'flex items-start justify-between gap-3',
  kpiLabel: 'text-xs font-semibold tracking-[0.01em] text-[#2B3A52]',
  kpiIconNavy:
    'w-10 h-10 rounded-xl bg-[#13223D] text-[#E8C97A] shadow-sm flex items-center justify-center shrink-0',
  kpiIconGreen:
    'w-10 h-10 rounded-xl bg-[#1E6B43] text-[#FFFFFF] shadow-sm flex items-center justify-center shrink-0',
  kpiIconBlue:
    'w-10 h-10 rounded-xl bg-[#2C4E78] text-[#FFFFFF] shadow-sm flex items-center justify-center shrink-0',
  kpiIconGold:
    'w-10 h-10 rounded-xl bg-gradient-to-br from-[#B88B2E] to-[#9A701C] text-[#FFFFFF] shadow-sm flex items-center justify-center shrink-0',
  kpiIcon: 'w-[18px] h-[18px]',
  kpiValueNavy:
    'mt-2.5 text-[26px] leading-tight font-bold font-display text-[#0D1729] tabular-nums',
  kpiValueGreen:
    'mt-2.5 text-[26px] leading-tight font-bold font-display text-[#165936] tabular-nums',
  kpiValueGold:
    'mt-2.5 text-[26px] leading-tight font-bold font-display text-[#855E12] tabular-nums',
  kpiSub: 'mt-2 text-xs text-[#475871]',
  kpiSubTabular: 'mt-2 text-xs text-[#475871] tabular-nums',
  kpiSubBlue: 'mt-2 text-xs text-[#1F3F68] font-medium truncate',

  // Filter & Layout Toolbar
  toolbarCard:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl p-4 sm:p-5 space-y-3.5',
  toolbarTopRow: 'flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3',
  categoryTabs:
    'inline-flex flex-nowrap items-center gap-1 p-1 bg-[#ECE8DE] rounded-lg w-fit max-w-full overflow-x-auto no-scrollbar',
  categoryTabBtn: (active: boolean) =>
    `px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
      active
        ? 'bg-white text-[#101B2E] shadow-sm'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  toolbarRight: 'flex flex-wrap items-center gap-2.5',
  layoutSwitch: 'flex items-center gap-1 p-1 bg-[#ECE8DE] rounded-lg',
  layoutBtn: (active: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
      active
        ? 'bg-white text-[#101B2E] shadow-sm'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  createGroupBtn:
    'inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#13223D] text-[#FFFFFF] text-xs font-semibold hover:bg-[#1B2D4F] transition-colors whitespace-nowrap shrink-0',
  createGroupIcon: 'w-4 h-4 text-[#E8C97A]',

  searchRow: 'flex flex-col sm:flex-row sm:items-center justify-between gap-2.5',
  searchWrapFlex: 'relative flex-1',
  searchIconMd:
    'w-4 h-4 text-[#6B87A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none',
  toolbarSearchInput:
    'w-full pl-9 pr-3 py-2 text-sm bg-[#FAF8F4] border border-[#E4DFD4] rounded-lg text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  matchCountText:
    'text-xs font-mono text-[#5E708A] tabular-nums whitespace-nowrap',

  // Empty State
  emptyCard: 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl p-12 text-center',
  emptySub: 'text-xs text-[#5E708A] mt-1',
  emptyCreateBtn:
    'mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#13223D] text-[#FFFFFF] text-xs font-medium hover:bg-[#1B2D4F]',

  // Cards Grid
  cardsWrapper: 'space-y-4',
  cardsGrid: 'grid grid-cols-1 lg:grid-cols-2 gap-4',
  groupCard:
    'bg-[#FFFFFF] border border-[#E4DFD4] hover:border-[#C8A24A] rounded-xl overflow-hidden flex flex-col justify-between transition-colors cursor-pointer group',
  cardBody: 'px-5 py-4 space-y-2.5',
  cardTop: 'flex items-start justify-between gap-3',
  cardIdentity: 'flex items-start gap-3 min-w-0',
  cardCategoryBox: (boxClass: string) =>
    `w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${boxClass}`,
  cardCategoryLabel: (labelClass: string) => `text-xs font-medium ${labelClass}`,
  cardTitle:
    'font-display font-semibold text-base text-[#101B2E] group-hover:text-[#13223D] leading-snug mt-0.5 truncate',
  cardCountCol: 'text-right shrink-0',
  cardCountNum:
    'font-display font-bold text-xl text-[#13223D] tabular-nums block leading-none',
  cardCountLabel: 'text-[11px] text-[#5E708A]',
  cardDesc: 'text-xs text-[#5E708A] leading-relaxed line-clamp-2',
  cardProgressRow: 'pt-0.5 flex items-center gap-3',
  cardProgressTrack: 'flex-1 h-1.5 rounded-full bg-[#ECE8DE] overflow-hidden',
  barFillRounded: (barClass: string) => `h-full rounded-full ${barClass}`,
  barWidthStyle: (pct: number): CSSProperties => ({ width: `${pct}%` }),
  cardCongPct: 'text-[11px] font-mono text-[#5E708A] tabular-nums shrink-0',

  cardMetaGrid:
    'px-5 py-3 border-t border-[#EDE9DF] grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#FAF8F4]/55',
  cardMetaLabel: 'text-[11px] font-medium text-[#5E708A]',
  cardMetaLeader: 'mt-0.5 text-xs font-semibold text-[#101B2E] truncate',
  cardMetaLabelInline:
    'text-[11px] font-medium text-[#5E708A] inline-flex items-center gap-1',
  iconSchedule: 'w-3 h-3 text-[#2C4E78]',
  iconVenue: 'w-3 h-3 text-[#9A701C]',
  cardMetaSchedule: 'mt-0.5 text-xs font-semibold text-[#13223D] truncate',
  cardMetaVenue: 'mt-0.5 text-xs font-medium text-[#2B3A52] truncate',

  cardFooter:
    'px-5 py-3 border-t border-[#EDE9DF] bg-[#FAF8F4] flex items-center justify-between gap-3',
  cardAvatarsWrap: 'flex items-center min-w-0',
  avatarRow: 'flex items-center',
  avatarStack: 'flex -space-x-2',
  avatarCircle: (idx: number) =>
    `w-7 h-7 rounded-full ring-2 ring-white text-[10px] font-bold flex items-center justify-center ${
      idx % 3 === 0
        ? 'bg-[#13223D] text-[#E8C97A]'
        : idx % 3 === 1
        ? 'bg-[#2C4E78] text-white'
        : 'bg-[#C8A24A] text-[#0B172C]'
    }`,
  extraCount: 'ml-2 text-xs font-mono text-[#5E708A] tabular-nums',
  noMembersYet: 'text-xs text-[#6B87A6]',
  cardFooterActions: 'flex items-center gap-1.5 shrink-0',
  cardEditBtn:
    'p-1.5 rounded-lg border border-[#E4DFD4] bg-white text-[#5E708A] hover:text-[#13223D] hover:bg-[#ECE8DE] transition-colors',
  manageRosterBtn:
    'inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E4DFD4] bg-white text-xs font-semibold text-[#13223D] hover:bg-[#13223D] hover:text-white hover:border-[#13223D] transition-colors whitespace-nowrap',

  // Table Mode
  tableSection: 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden',
  tableScroll: 'overflow-x-auto',
  table: 'w-full text-left border-collapse',
  thead: 'bg-[#F2EFE7] border-b border-[#E4DFD4]',
  thRow: 'text-xs font-semibold text-[#2B3A52]',
  thCell: 'py-3 px-4',
  thCellMembers: 'py-3 px-4 w-44',
  thCellRight: 'py-3 px-4 text-right',
  tbody: 'divide-y divide-[#EDE9DF] text-sm',
  tableTr: 'hover:bg-[#FAF8F4] transition-colors cursor-pointer',
  tdCell: 'py-3 px-4',
  tableGroupName: 'font-semibold text-[#101B2E]',
  tableGroupId: 'text-xs font-mono text-[#5E708A]',
  tdCategory: 'py-3 px-4 text-xs font-medium whitespace-nowrap',
  tdLeader: 'py-3 px-4 text-xs font-medium text-[#2B3A52]',
  tdSchedule: 'py-3 px-4 text-xs text-[#475871]',
  tableScheduleText: 'font-medium text-[#13223D]',
  tableLocationText: 'text-[#5E708A]',
  tableBarRow: 'flex items-center gap-2.5',
  tableBarTrack: 'flex-1 h-2 rounded-full bg-[#ECE8DE] overflow-hidden',
  tableMemberCount:
    'font-mono text-xs font-semibold text-[#13223D] tabular-nums w-8 text-right',
  tdActionRight: 'py-3 px-4 text-right whitespace-nowrap',
  tableActionsInline: 'inline-flex items-center gap-1.5',
  tableEditBtn:
    'p-1.5 rounded-lg border border-[#E4DFD4] bg-white text-[#5E708A] hover:text-[#13223D] hover:bg-[#ECE8DE]',
  tableRosterBtn:
    'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E4DFD4] bg-white text-xs font-semibold text-[#13223D] hover:bg-[#13223D] hover:text-white transition-colors',

  // Modals
  modalBackdrop:
    'fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#101B2E]/45',
  groupDialog:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl max-w-lg w-full overflow-hidden shadow-xl',
  modalHeader:
    'px-5 py-4 border-b border-[#E4DFD4] flex items-center justify-between',
  modalTitle: 'font-display font-semibold text-base text-[#101B2E]',
  modalCloseBtn:
    'p-1.5 rounded-lg text-[#5E708A] hover:bg-[#ECE8DE] hover:text-[#101B2E]',
  modalCloseIcon: 'w-4 h-4',
  modalForm: 'p-5 space-y-4',
  fieldLabel: 'block text-xs font-medium text-[#2B3A52] mb-1',
  modalInput:
    'w-full px-3 py-2 text-sm border border-[#E4DFD4] rounded-lg bg-white text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  modalGridTwo: 'grid grid-cols-1 sm:grid-cols-2 gap-3',
  modalFooter: 'pt-2 flex items-center justify-end gap-2',
  modalCancelBtn:
    'px-4 py-2 rounded-lg border border-[#E4DFD4] bg-white text-sm font-medium text-[#2B3A52] hover:bg-[#ECE8DE]',
  modalSubmitBtn:
    'px-4 py-2 rounded-lg bg-[#13223D] text-[#FFFFFF] text-sm font-medium hover:bg-[#1B2D4F]',

  // Add Members Picker Modal
  pickerDialog:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl max-w-lg w-full overflow-hidden shadow-xl flex flex-col max-h-[85vh]',
  pickerHeader:
    'px-5 py-4 border-b border-[#E4DFD4] flex items-center justify-between shrink-0',
  pickerSub: 'text-xs text-[#5E708A]',
  pickerToolbar: 'p-4 border-b border-[#EDE9DF] space-y-2.5 shrink-0',
  pickerSearchInput:
    'w-full pl-9 pr-3 py-2 text-sm border border-[#E4DFD4] rounded-lg bg-[#FAF8F4] text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  pickerMetaBar: 'flex items-center justify-between text-xs',
  pickerAvailableCount: 'text-[#5E708A] tabular-nums',
  pickerActions: 'flex items-center gap-3',
  pickerSelectPageBtn: 'font-medium text-[#2C4E78] hover:underline',
  pickerClearBtn: 'font-medium text-[#5E708A] hover:text-[#101B2E]',
  pickerList: 'flex-1 overflow-y-auto divide-y divide-[#EDE9DF]',
  pickerEmpty: 'p-8 text-center text-sm text-[#5E708A]',
  pickerRow: (checked: boolean) =>
    `flex items-center justify-between px-4 py-2.5 cursor-pointer transition-colors ${
      checked ? 'bg-[#FAF3E0]/70' : 'hover:bg-[#FAF8F4]'
    }`,
  pickerRowLeft: 'flex items-center gap-3 min-w-0',
  pickerCheckbox: 'w-4 h-4 rounded border-[#C2CEDC] accent-[#13223D]',
  pickerAvatar:
    'w-8 h-8 rounded-full bg-[#13223D] text-[#E8C97A] text-[10px] font-bold flex items-center justify-center shrink-0',
  pickerMemberName: 'text-sm font-medium text-[#101B2E] truncate',
  pickerMemberMeta: 'text-xs text-[#5E708A] truncate',
  pickerStatusTag: 'text-xs text-[#475871] whitespace-nowrap ml-2',
  pickerFooter:
    'px-5 py-3.5 border-t border-[#E4DFD4] bg-[#FAF8F4] flex items-center justify-between shrink-0',
  pickerSelectedText: 'text-xs font-mono text-[#475871] tabular-nums',
  pickerFooterBtns: 'flex items-center gap-2',
  pickerCancelBtn:
    'px-3.5 py-1.5 rounded-lg border border-[#E4DFD4] bg-white text-xs font-medium text-[#2B3A52] hover:bg-[#ECE8DE]',
  pickerConfirmBtn:
    'px-4 py-1.5 rounded-lg bg-[#13223D] text-[#FFFFFF] text-xs font-medium hover:bg-[#1B2D4F] disabled:opacity-45',
} as const;
