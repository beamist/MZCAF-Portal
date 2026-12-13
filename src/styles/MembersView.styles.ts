export const membersViewStyles = {
  container: 'space-y-5',
  card: 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden',

  /* Single Clean Toolbar */
  toolbar:
    'px-5 py-3.5 border-b border-[#E4DFD4] bg-[#FAF8F4] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3',
  toolbarLeft: 'flex flex-wrap items-center gap-2.5',
  toolbarRight: 'flex flex-wrap items-center gap-2.5',

  segmentedTrack:
    'inline-flex flex-nowrap items-center gap-1 p-1 bg-[#ECE8DE] rounded-lg max-w-full overflow-x-auto no-scrollbar',
  statusBtn: (isActive: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
      isActive
        ? 'bg-white text-[#101B2E] shadow-sm'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  statusCount: (isActive: boolean) =>
    `font-mono text-[11px] tabular-nums ${
      isActive ? 'text-[#9A701C]' : 'text-[#6B7B93]'
    }`,

  searchWrap: 'relative w-full sm:w-64',
  searchIcon:
    'w-4 h-4 text-[#6B87A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none',
  searchInput:
    'w-full pl-9 pr-3 py-1.5 text-sm border border-[#E4DFD4] rounded-lg bg-white text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',

  /* Empty State */
  emptyState: 'p-10 text-center',
  emptyIcon: 'w-6 h-6 text-[#6B87A6] mx-auto mb-2',
  emptyTitle: 'text-sm font-medium text-[#2B3A52]',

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
  staticTr: 'hover:bg-[#FAF8F4] transition-colors',

  td: 'py-3 px-4',
  tdNowrap: 'py-3 px-4 whitespace-nowrap',
  tdMono:
    'py-3 px-4 font-mono text-xs text-[#475871] tabular-nums whitespace-nowrap',
  tdCount:
    'py-3 px-4 font-mono text-sm font-semibold text-[#101B2E] tabular-nums whitespace-nowrap',
  tdMuted: 'py-3 px-4 text-xs text-[#475871]',

  memberName: 'font-medium text-[#101B2E]',
  memberIdLine:
    'text-[11px] font-mono text-[#6B7B93] tabular-nums mt-0.5',

  familyBtn: 'text-sm font-medium text-[#2C4E78] hover:underline text-left',
  addressText: 'text-xs text-[#5E708A] max-w-xs truncate',

  statusText: (status: 'Active' | 'Inactive', reason?: string) =>
    `text-xs font-semibold whitespace-nowrap ${
      status === 'Active'
        ? 'text-[#1E6B43]'
        : reason === 'Deceased'
        ? 'text-[#B4433A]'
        : 'text-[#9A701C]'
    }`,

  actionsCell: 'py-3 px-4 text-right whitespace-nowrap',
  actionsGroup: 'inline-flex items-center justify-end gap-1',
  iconBtn:
    'p-1.5 rounded-md text-[#5E708A] hover:text-[#13223D] hover:bg-[#ECE8DE] transition-colors',
  editBtn:
    'inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#E4DFD4] bg-white text-xs font-medium text-[#13223D] hover:bg-[#ECE8DE] transition-colors',
  btnIcon: 'w-3.5 h-3.5 shrink-0',

  /* Selected Member / Family Profile Card */
  detailHeader:
    'px-5 py-4 border-b border-[#E4DFD4] bg-[#FAF8F4] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3',
  detailTitleGroup: 'min-w-0',
  detailTitle: 'font-display font-bold text-lg text-[#101B2E]',
  detailSub:
    'text-xs text-[#5E708A] mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1',
  detailHeaderActions: 'flex flex-wrap items-center gap-2 shrink-0',
  primaryBtn:
    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#13223D] hover:bg-[#1B2D4F] text-white text-xs font-medium transition-colors whitespace-nowrap',
  secondaryBtn:
    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4DFD4] bg-white hover:bg-[#ECE8DE] text-xs font-medium text-[#13223D] transition-colors whitespace-nowrap',
  closeBtn:
    'p-1.5 rounded-lg text-[#5E708A] hover:text-[#101B2E] hover:bg-[#ECE8DE] transition-colors',

  detailGrid:
    'p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-sm',
  detailCol: 'space-y-1.5',
  detailColLabel: 'text-xs font-semibold text-[#5E708A]',
  detailLine: 'text-sm text-[#101B2E]',
  detailMuted: 'text-xs text-[#5E708A]',
  detailMono: 'text-xs font-mono text-[#2B3A52] tabular-nums',
  detailLink: 'text-sm font-medium text-[#2C4E78] hover:underline text-left',
  detailMinistry: 'text-xs font-medium text-[#9A701C]',

  quickStatusRow:
    'px-5 py-3 border-t border-[#EDE9DF] bg-[#FAF8F4]/60 flex flex-wrap items-center justify-between gap-3',
  quickStatusLabel: 'text-xs text-[#5E708A]',
  quickStatusBtns: 'flex flex-wrap items-center gap-2',
  restoreBtn:
    'px-2.5 py-1 rounded-md border border-[#BDE0CB] bg-[#E9F5EE] hover:bg-[#D8EDE0] text-xs font-medium text-[#1E6B43] transition-colors whitespace-nowrap',
  deceasedBtn:
    'px-2.5 py-1 rounded-md border border-[#E8C5C2] bg-[#FBECEB] hover:bg-[#F5D8D6] text-xs font-medium text-[#9E3830] transition-colors whitespace-nowrap',
  transferredBtn:
    'px-2.5 py-1 rounded-md border border-[#E8D9B5] bg-[#FAF3E0] hover:bg-[#F3E6C4] text-xs font-medium text-[#9A701C] transition-colors whitespace-nowrap',

  /* Family Households Card Grid */
  familyGridWrap: 'p-5',
  familyGrid: 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4',
  familyCard: (selected: boolean) =>
    `group text-left bg-[#FFFFFF] border rounded-xl p-4 sm:p-5 transition-all flex flex-col justify-between gap-4 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#13223D] ${
      selected
        ? 'border-[#C8A24A] bg-[#FAF8F4] shadow-sm'
        : 'border-[#E4DFD4] hover:border-[#C8A24A] hover:shadow-sm'
    }`,
  familyCardTop: 'flex items-start justify-between gap-3',
  familyCardIdentity: 'flex items-start gap-3 min-w-0',
  familyCardIconBox:
    'w-10 h-10 rounded-xl bg-[#EEF3FA] border border-[#D4DFEE] text-[#13223D] flex items-center justify-center shrink-0 group-hover:bg-[#13223D] group-hover:text-[#E8C97A] group-hover:border-[#13223D] transition-colors',
  familyCardIcon: 'w-4 h-4',
  familyCardTitleWrap: 'min-w-0',
  familyCardTitle:
    'font-display font-bold text-base text-[#101B2E] leading-snug truncate',
  familyCardAddressRow:
    'flex items-center gap-1 text-xs text-[#5E708A] mt-0.5 min-w-0',
  familyCardPinIcon: 'w-3 h-3 text-[#9A701C] shrink-0',
  familyCardAddress: 'truncate',
  familyCardCountBox: 'text-right shrink-0',
  familyCardCountNum:
    'font-mono text-lg font-bold text-[#13223D] tabular-nums leading-none block',
  familyCardCountLabel: 'text-[11px] text-[#5E708A] block mt-0.5',

  familyCardMetaBox:
    'px-3 py-2.5 rounded-lg bg-[#FAF8F4] border border-[#EDE9DF] space-y-1',
  familyCardMetaRow: 'flex items-center justify-between gap-2 text-xs',
  familyCardMetaLabel: 'text-[#5E708A]',
  familyCardMetaValue: 'font-medium text-[#101B2E] truncate',
  familyCardMetaPhone:
    'font-mono text-[11px] text-[#475871] tabular-nums shrink-0',

  familyCardFooter:
    'pt-3 border-t border-[#EDE9DF] flex items-center justify-between gap-3',
  familyAvatarRow: 'flex items-center gap-2 min-w-0',
  familyAvatarStack: 'flex -space-x-1.5 shrink-0',
  familyAvatarCircle: (idx: number) =>
    `w-7 h-7 rounded-full border-2 border-[#FFFFFF] flex items-center justify-center text-[10px] font-bold ${
      idx % 2 === 0
        ? 'bg-[#13223D] text-[#E8C97A]'
        : 'bg-[#2C4E78] text-[#FFFFFF]'
    }`,
  familyPreviewNames: 'text-xs text-[#475871] truncate',
  familyCardCta:
    'inline-flex items-center gap-1 text-xs font-semibold text-[#2C4E78] group-hover:text-[#9A701C] transition-colors whitespace-nowrap shrink-0',
  familyCardCtaIcon: 'w-3.5 h-3.5',

  /* Family Household Members Modal */
  familyModalBackdrop:
    'fixed inset-0 z-40 bg-[#0B172C]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto',
  familyModalDialog:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl max-h-[88vh] flex flex-col',
  familyModalHeader:
    'px-5 sm:px-6 py-4 bg-[#FAF8F4] border-b border-[#E4DFD4] flex items-start justify-between gap-4 shrink-0',
  familyModalHeaderLeft: 'flex items-start gap-3.5 min-w-0',
  familyModalIconBox:
    'w-11 h-11 rounded-xl bg-[#13223D] text-[#E8C97A] flex items-center justify-center shrink-0',
  familyModalIcon: 'w-5 h-5',
  familyModalTitleWrap: 'min-w-0',
  familyModalTitle:
    'font-display font-bold text-lg text-[#101B2E] leading-tight',
  familyModalSub:
    'text-xs text-[#5E708A] mt-1 flex flex-wrap items-center gap-x-2 gap-y-1',
  familyModalBody: 'overflow-y-auto flex-1',
  familyModalFooter:
    'px-5 sm:px-6 py-3.5 bg-[#FAF8F4] border-t border-[#E4DFD4] flex items-center justify-between gap-3 shrink-0',
  familyModalFooterMeta: 'text-xs text-[#5E708A] tabular-nums',
  familyModalCloseBtn:
    'px-4 py-2 rounded-lg bg-[#13223D] hover:bg-[#1B2D4F] text-[#FFFFFF] text-xs font-semibold transition-colors whitespace-nowrap',
} as const;
