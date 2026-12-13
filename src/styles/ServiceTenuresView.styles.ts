export const serviceTenuresViewStyles = {
  container: 'space-y-5',
  card: 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden',

  /* Compact 3-Card Summary Strip */
  summaryGrid: 'grid grid-cols-1 md:grid-cols-3 gap-4',
  summaryCardNavy:
    'bg-gradient-to-br from-[#13223D] via-[#17294A] to-[#0E1A30] border border-[#1E3356] rounded-2xl p-5 text-white shadow-md flex items-center justify-between gap-4',
  summaryCardGreen:
    'bg-gradient-to-br from-[#ECF7F0] via-[#E1F1E8] to-[#D1E9DC] border border-[#A8CEBA] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(30,107,67,0.12)] flex items-center justify-between gap-4',
  summaryCardGold:
    'bg-gradient-to-br from-[#FBF4E2] via-[#F6EBD0] to-[#EFE0BA] border border-[#D8C18B] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(154,112,28,0.14)] flex items-center justify-between gap-4',
  summaryTextGroup: 'min-w-0',
  summaryLabelLight: 'text-xs font-semibold tracking-[0.01em] text-[#CBD5E1]',
  summaryLabel: 'text-xs font-semibold tracking-[0.01em] text-[#2B3A52]',
  summaryValueGold:
    'mt-1.5 text-[26px] leading-tight font-bold font-display text-[#E8C97A] tabular-nums',
  summaryValueDark:
    'mt-1.5 text-[26px] leading-tight font-bold font-display text-[#0D1729] tabular-nums',
  summarySubLight: 'mt-1.5 text-xs text-[#94A3B8] truncate',
  summarySubMuted: 'mt-1.5 text-xs text-[#475871] truncate',
  summaryIconBoxNavy:
    'w-10 h-10 rounded-xl bg-white/10 border border-white/15 text-[#E8C97A] flex items-center justify-center shrink-0',
  summaryIconBoxGreen:
    'w-10 h-10 rounded-xl bg-[#1E6B43] text-[#FFFFFF] shadow-sm flex items-center justify-center shrink-0',
  summaryIconBoxGold:
    'w-10 h-10 rounded-xl bg-gradient-to-br from-[#B88B2E] to-[#9A701C] text-[#FFFFFF] shadow-sm flex items-center justify-center shrink-0',
  summaryIcon: 'w-5 h-5',

  /* Single Clean Toolbar */
  toolbar:
    'px-5 py-3.5 border-b border-[#E4DFD4] bg-[#FAF8F4] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3',
  toolbarLeft: 'flex flex-wrap items-center gap-2.5',
  toolbarRight: 'flex flex-wrap items-center gap-2.5',

  tabsTrack:
    'inline-flex flex-nowrap items-center gap-1 p-1 bg-[#ECE8DE] rounded-lg max-w-full overflow-x-auto no-scrollbar',
  tabBtn: (isActive: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
      isActive
        ? 'bg-white text-[#101B2E] shadow-sm'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  tabCount: (isActive: boolean) =>
    `font-mono text-[11px] tabular-nums ${
      isActive ? 'text-[#9A701C]' : 'text-[#6B7B93]'
    }`,

  searchWrap: 'relative w-full sm:w-60',
  searchIcon:
    'w-4 h-4 text-[#6B87A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none',
  searchInput:
    'w-full pl-9 pr-3 py-1.5 text-sm bg-white border border-[#E4DFD4] rounded-lg text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',

  /* Empty State */
  emptyState: 'p-10 text-center',
  emptyIcon: 'w-6 h-6 text-[#6B87A6] mx-auto mb-2',
  emptyTitle: 'text-sm font-medium text-[#2B3A52]',

  /* 2-Column Structured Tenure Cards (Matching Reference) */
  cardsGrid:
    'p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-2 gap-4 bg-[#FAF8F4]/40',
  tenureCard: (selected: boolean) =>
    `bg-[#FFFFFF] border rounded-xl overflow-hidden flex flex-col justify-between cursor-pointer transition-all ${
      selected
        ? 'border-[#C8A24A] shadow-sm'
        : 'border-[#E4DFD4] hover:border-[#C8A24A]/70 hover:shadow-xs'
    }`,
  cardTop: 'px-5 py-4 flex items-start justify-between gap-3',
  identityGroup: 'flex items-center gap-3 min-w-0',
  avatarCircle: (isCompleted: boolean) =>
    `w-10 h-10 rounded-full flex items-center justify-center font-display text-xs font-bold shrink-0 ${
      isCompleted
        ? 'bg-[#ECE8DE] text-[#475871]'
        : 'bg-[#13223D] text-[#E8C97A]'
    }`,
  avatarCircleSm: (isCompleted: boolean) =>
    `w-8 h-8 rounded-full flex items-center justify-center font-display text-[11px] font-bold shrink-0 ${
      isCompleted
        ? 'bg-[#ECE8DE] text-[#475871]'
        : 'bg-[#13223D] text-[#E8C97A]'
    }`,
  identityTextWrap: 'min-w-0',
  leaderName:
    'font-display font-semibold text-base text-[#101B2E] truncate',
  familyLinkBtn:
    'text-xs text-[#2C4E78] hover:underline font-medium text-left truncate',
  statusIndicator: (isCompleted: boolean) =>
    `inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
      isCompleted ? 'text-[#9A701C]' : 'text-[#1E6B43]'
    }`,
  statusIcon: 'w-3.5 h-3.5 shrink-0',

  metricsGrid:
    'px-5 py-3.5 border-t border-[#EDE9DF] grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#FAF8F4]/55',
  metricLabel: 'text-[11px] font-medium text-[#5E708A]',
  metricRole: 'mt-0.5 text-sm font-semibold text-[#13223D]',
  metricDates: 'mt-0.5 text-xs font-mono text-[#2B3A52] tabular-nums',
  metricDuration:
    'mt-0.5 text-sm font-bold font-display text-[#101B2E] tabular-nums',

  successorBanner:
    'px-5 py-2.5 border-t border-[#EDE9DF] bg-[#FAF3E0]/55 flex items-center gap-2 text-xs text-[#9A701C] font-medium',
  successorIcon: 'w-3.5 h-3.5 shrink-0',
  successorName: 'font-semibold',

  historySection: 'px-5 py-3 border-t border-[#EDE9DF] space-y-2',
  historyHeading: 'text-[11px] font-semibold text-[#5E708A]',
  historyList: 'space-y-1.5',
  historyRow:
    'flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-xs',
  historyRole: 'font-medium text-[#2B3A52]',
  historyReplacedBy: 'text-[#9A701C] font-normal',
  historyDates: 'font-mono text-[11px] text-[#5E708A] tabular-nums',
  historyNotes: 'text-[11px] text-[#5E708A] mt-0.5',

  cardFooter:
    'px-5 py-3 border-t border-[#EDE9DF] bg-[#FAF8F4] flex items-center justify-between gap-3',
  joinedDateText: 'text-xs text-[#5E708A] font-mono tabular-nums',
  editCardBtn:
    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4DFD4] bg-white text-xs font-medium text-[#13223D] hover:bg-[#ECE8DE] transition-colors whitespace-nowrap shrink-0',
  editCardIcon: 'w-3.5 h-3.5 text-[#9A701C] shrink-0',

  /* Clean Scannable Table */
  tableWrap: 'overflow-x-auto',
  table: 'w-full text-left border-collapse',
  thead: 'bg-[#F2EFE7] border-b border-[#E4DFD4]',
  theadRow: 'text-xs font-semibold text-[#2B3A52]',
  th: 'py-2.5 px-4 whitespace-nowrap',
  thRight: 'py-2.5 px-4 text-right whitespace-nowrap',
  tbody: 'divide-y divide-[#EDE9DF] text-sm',
  tr: (selected: boolean) =>
    `cursor-pointer transition-colors ${
      selected ? 'bg-[#F5F1E6]' : 'hover:bg-[#FAF8F4]'
    }`,

  tdLeader: 'py-3 px-4 whitespace-nowrap',
  tableLeaderWrap: 'flex items-center gap-2.5',
  tableLeaderName: 'font-semibold text-[#101B2E]',
  tdRole: 'py-3 px-4 text-sm font-medium text-[#13223D] whitespace-nowrap',
  tdFamily: 'py-3 px-4 whitespace-nowrap',
  tdMono:
    'py-3 px-4 font-mono text-xs text-[#475871] tabular-nums whitespace-nowrap',
  tdDuration:
    'py-3 px-4 font-display text-sm font-bold text-[#13223D] tabular-nums whitespace-nowrap',
  tdStatus: 'py-3 px-4 whitespace-nowrap',
  tdAction: 'py-3 px-4 text-right whitespace-nowrap',
  editBtn:
    'inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#E4DFD4] bg-white text-xs font-medium text-[#13223D] hover:bg-[#ECE8DE] transition-colors shrink-0',
  btnIcon: 'w-3.5 h-3.5 shrink-0',

  /* Leader Tenure Detail Modal */
  modalBackdrop:
    'fixed inset-0 z-50 bg-[#101B2E]/50 flex items-center justify-center p-4 overflow-y-auto',
  modalDialog:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col',
  modalHeader:
    'px-5 py-4 border-b border-[#E4DFD4] bg-[#FAF8F4] flex items-center justify-between gap-3 shrink-0',
  modalIdentityRow: 'flex items-center gap-3.5 min-w-0',
  modalTitleGroup: 'min-w-0',
  modalTitle: 'font-display font-bold text-lg text-[#101B2E] truncate',
  modalSub:
    'text-xs text-[#5E708A] mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5',
  modalCloseBtn:
    'p-1.5 rounded-lg text-[#5E708A] hover:text-[#101B2E] hover:bg-[#ECE8DE] transition-colors shrink-0',
  modalCloseIcon: 'w-5 h-5',

  modalBody: 'overflow-y-auto flex-1',
  modalInfoGrid:
    'px-5 py-4 border-t border-[#EDE9DF] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm',
  modalCol: 'space-y-1',
  modalColLabel: 'text-xs font-semibold text-[#5E708A]',
  modalValue: 'text-sm font-medium text-[#101B2E]',
  modalMono: 'text-xs font-mono text-[#2B3A52] tabular-nums',
  modalMuted: 'text-xs text-[#5E708A]',
  modalLink: 'text-sm font-medium text-[#2C4E78] hover:underline text-left',

  modalHistoryItem: 'py-2 border-b border-[#EDE9DF] last:border-b-0',

  modalFooter:
    'px-5 py-3.5 border-t border-[#E4DFD4] bg-[#FAF8F4] flex items-center justify-end gap-2.5 shrink-0',
  cancelBtn:
    'px-3.5 py-2 rounded-lg border border-[#E4DFD4] bg-white hover:bg-[#ECE8DE] text-xs font-medium text-[#2B3A52] transition-colors whitespace-nowrap',
  primaryBtn:
    'inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#13223D] hover:bg-[#1B2D4F] text-white text-xs font-semibold transition-colors whitespace-nowrap',
  primaryBtnIcon: 'w-3.5 h-3.5 text-[#E8C97A] shrink-0',
} as const;
