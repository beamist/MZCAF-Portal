export const birthdaysViewStyles = {
  container: 'space-y-5',
  card: 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden',

  /* Clean Toolbar */
  toolbar:
    'px-5 py-3.5 border-b border-[#E4DFD4] bg-[#FAF8F4] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3',
  toolbarLeft: 'flex flex-wrap items-center gap-2.5',
  toolbarRight: 'flex flex-wrap items-center gap-2.5',

  segmentedTrack:
    'inline-flex flex-nowrap items-center gap-1 p-1 bg-[#ECE8DE] rounded-lg max-w-full overflow-x-auto no-scrollbar',
  segmentedBtn: (isActive: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
      isActive
        ? 'bg-white text-[#101B2E] shadow-sm'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  segmentedCount: (isActive: boolean) =>
    `font-mono text-[11px] tabular-nums ${
      isActive ? 'text-[#9A701C]' : 'text-[#6B7B93]'
    }`,

  monthSelect:
    'px-3 py-1.5 text-sm bg-white border border-[#E4DFD4] rounded-lg text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  calendarToggleBtn: (open: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
      open
        ? 'bg-[#13223D] text-white border-[#13223D]'
        : 'bg-white text-[#13223D] border-[#E4DFD4] hover:bg-[#ECE8DE]'
    }`,
  btnIcon: 'w-3.5 h-3.5 shrink-0',

  searchWrap: 'relative w-full sm:w-56',
  searchIcon:
    'w-4 h-4 text-[#6B87A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none',
  searchInput:
    'w-full pl-9 pr-3 py-1.5 text-sm bg-white border border-[#E4DFD4] rounded-lg text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  exportBtn:
    'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#E4DFD4] bg-white hover:bg-[#ECE8DE] text-xs font-medium text-[#13223D] transition-colors whitespace-nowrap shrink-0',
  exportIcon: 'w-3.5 h-3.5 text-[#9A701C] shrink-0',

  /* Birthday Calendar Card */
  calendarCard: 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden',
  calendarHeader:
    'px-5 py-3 border-b border-[#E4DFD4] bg-[#FAF8F4] flex flex-wrap items-center justify-between gap-3',
  calendarNavGroup: 'flex items-center gap-2',
  calendarNavBtn:
    'p-1.5 rounded-lg border border-[#E4DFD4] bg-white hover:bg-[#ECE8DE] text-[#13223D] transition-colors',
  calendarMonthTitle:
    'font-display font-semibold text-sm text-[#101B2E] min-w-36 text-center',
  calendarRight: 'flex flex-wrap items-center gap-3 text-xs text-[#5E708A]',
  legendItem: 'inline-flex items-center gap-1.5',
  legendSwatch: 'w-2.5 h-2.5 rounded-xs bg-[#C8A24A]',
  clearDayBtn:
    'px-2.5 py-1 rounded-md border border-[#E4DFD4] bg-white hover:bg-[#ECE8DE] text-xs font-medium text-[#13223D] transition-colors',

  calendarGridWrap: 'p-4',
  calendarWeekdays:
    'grid grid-cols-7 gap-1.5 mb-2 text-center text-[11px] font-semibold text-[#5E708A]',
  calendarDaysGrid: 'grid grid-cols-7 gap-1.5',
  calendarEmptyCell: 'h-14 sm:h-16 rounded-lg bg-[#FAF8F4]/50',
  calendarDayBtn: (isSelected: boolean, count: number) =>
    `h-14 sm:h-16 p-2 rounded-lg border text-left flex flex-col justify-between transition-colors ${
      isSelected
        ? 'bg-[#13223D] border-[#13223D] text-white'
        : count > 0
        ? 'bg-[#FAF3E0] border-[#E8D9B5] text-[#101B2E] hover:bg-[#F3E6C4]'
        : 'bg-white border-[#EDE9DF] text-[#6B7B93] cursor-default'
    }`,
  calendarDayNum: 'font-mono text-xs font-semibold tabular-nums',
  calendarDayCount: (isSelected: boolean) =>
    `text-[10px] font-medium truncate ${
      isSelected ? 'text-[#E8C97A]' : 'text-[#9A701C]'
    }`,

  /* Slim 12-Month Strip (All Year mode) */
  monthStrip: 'px-5 py-3.5 border-b border-[#E4DFD4] bg-[#FAF8F4]/60',
  monthGrid: 'grid grid-cols-4 sm:grid-cols-6 xl:grid-cols-12 gap-2',
  monthTile: (isSelected: boolean) =>
    `px-2.5 py-2 rounded-lg border text-center transition-colors ${
      isSelected
        ? 'bg-[#FAF3E0] border-[#C8A24A] text-[#101B2E]'
        : 'bg-white border-[#E4DFD4] hover:bg-[#FAF8F4] text-[#101B2E]'
    }`,
  monthTileName: 'text-[11px] font-medium text-[#5E708A]',
  monthTileCount:
    'mt-0.5 font-mono font-bold text-sm text-[#13223D] tabular-nums',

  /* Empty State */
  emptyState: 'p-10 text-center',
  emptyIcon: 'w-6 h-6 text-[#6B87A6] mx-auto mb-2',
  emptyTitle: 'text-sm font-medium text-[#2B3A52]',

  /* Clean Table */
  tableWrap: 'overflow-x-auto',
  table: 'w-full text-left border-collapse',
  thead: 'bg-[#F2EFE7] border-b border-[#E4DFD4]',
  theadRow: 'text-xs font-semibold text-[#2B3A52]',
  th: 'py-2.5 px-4 whitespace-nowrap',
  thRight: 'py-2.5 px-4 text-right whitespace-nowrap',
  tbody: 'divide-y divide-[#EDE9DF] text-sm',
  tr: 'hover:bg-[#FAF8F4] transition-colors',

  tdDate: 'py-3 px-4 whitespace-nowrap',
  birthdayDate: 'font-mono text-xs font-semibold text-[#101B2E] tabular-nums',
  birthdayWeekday: 'text-xs text-[#5E708A] ml-1.5',

  tdMember: 'py-3 px-4',
  celebrantName: 'font-medium text-[#101B2E]',
  celebrantMeta: 'text-xs text-[#5E708A] mt-0.5 flex flex-wrap items-center gap-1.5',
  remindedMetaTag:
    'inline-flex items-center gap-1 font-semibold text-[#1E6B43]',
  remindedMetaIcon: 'w-3 h-3 shrink-0',

  tdAge: 'py-3 px-4 whitespace-nowrap font-mono text-sm tabular-nums',
  ageText: 'font-semibold text-[#101B2E]',
  milestoneText: 'ml-1.5 text-xs font-sans font-semibold text-[#9A701C]',

  tdFamily: 'py-3 px-4 whitespace-nowrap',
  familyBtn: 'text-sm text-[#2C4E78] hover:underline font-medium text-left',

  tdPhone:
    'py-3 px-4 font-mono text-xs text-[#475871] tabular-nums whitespace-nowrap',

  tdAction: 'py-3 px-4 text-right whitespace-nowrap',
  greetingBtn: (alreadySent: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
      alreadySent
        ? 'bg-[#E9F5EE] text-[#1E6B43] border border-[#BDE0CB] cursor-default'
        : 'bg-white border border-[#E4DFD4] text-[#13223D] hover:bg-[#ECE8DE]'
    }`,
  greetingIcon: 'w-3.5 h-3.5 shrink-0',
  sendGreetingIcon: 'w-3.5 h-3.5 text-[#9A701C] shrink-0',
} as const;
