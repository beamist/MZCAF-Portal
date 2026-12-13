export const reportPreviewModalStyles = {
  backdrop:
    'fixed inset-0 z-50 bg-[#0B172C]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 print:hidden',
  dialog:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden',

  header:
    'px-5 sm:px-6 py-4 bg-[#FAF8F4] border-b border-[#E4DFD4] flex items-start justify-between gap-4 shrink-0',
  headerLeft: 'flex items-start gap-3 min-w-0',
  headerIconBox:
    'w-9 h-9 rounded-xl bg-[#13223D] text-[#E8C97A] flex items-center justify-center shrink-0 mt-0.5',
  headerIcon: 'w-4 h-4',
  titleGroup: 'min-w-0',
  title: 'font-display font-bold text-base sm:text-lg text-[#101B2E] truncate',
  subtitle: 'text-xs text-[#5E708A] mt-0.5 truncate tabular-nums',
  fileMeta:
    'mt-1 flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#475871] tabular-nums',
  fileSeparator: 'text-[#C8C0B0]',
  closeBtn:
    'p-2 rounded-lg text-[#5E708A] hover:text-[#101B2E] hover:bg-[#ECE8DE] transition-colors shrink-0',
  closeIcon: 'w-4 h-4',

  filterBar:
    'px-5 sm:px-6 py-3 bg-[#FAF8F4] border-b border-[#EDE9DF] shrink-0',

  controlsBar:
    'px-5 sm:px-6 py-3 bg-[#FFFFFF] border-b border-[#EDE9DF] flex flex-col md:flex-row md:items-center md:justify-between gap-3 shrink-0',
  sheetTabsWrap:
    'inline-flex flex-nowrap items-center gap-1 p-1 bg-[#ECE8DE] rounded-lg self-start max-w-full overflow-x-auto no-scrollbar',
  sheetTabBtn: (active: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#13223D] ${
      active
        ? 'bg-[#FFFFFF] text-[#101B2E] shadow-xs'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  sheetCountText: (active: boolean) =>
    `font-mono text-[11px] tabular-nums ${
      active ? 'text-[#9A701C]' : 'text-[#6B7B93]'
    }`,
  singleSheetLabel:
    'text-xs font-semibold text-[#13223D] inline-flex items-center gap-2',
  singleSheetCount: 'font-mono text-xs text-[#5E708A] font-normal tabular-nums',

  searchBoxWrap: 'relative w-full md:w-72 shrink-0',
  searchIcon:
    'w-3.5 h-3.5 text-[#6B87A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none',
  searchInput:
    'w-full pl-8 pr-3 py-1.5 text-xs bg-[#FAF8F4] border border-[#E4DFD4] rounded-lg text-[#101B2E] placeholder:text-[#6B7B93] focus:outline-none focus:ring-2 focus:ring-[#13223D]',

  bodyScroll: 'flex-1 overflow-auto bg-[#FFFFFF]',
  emptyState:
    'py-16 px-6 text-center flex flex-col items-center justify-center',
  emptyIcon: 'w-7 h-7 text-[#6B87A6] mb-2',
  emptyTitle: 'text-sm font-medium text-[#2B3A52]',
  emptySub: 'text-xs text-[#5E708A] mt-1',

  table: 'w-full text-left border-collapse',
  thead: 'sticky top-0 z-10 bg-[#F2EFE7] border-b border-[#E4DFD4]',
  thRow: 'text-[11px] font-semibold text-[#2B3A52]',
  thIndex:
    'py-2.5 px-3 font-mono text-[#6B7B93] w-12 text-right border-r border-[#E4DFD4] whitespace-nowrap',
  thCell: (numeric: boolean) =>
    `py-2.5 px-3.5 whitespace-nowrap ${numeric ? 'text-right' : 'text-left'}`,
  tbody: 'divide-y divide-[#EDE9DF] text-xs',
  tr: 'hover:bg-[#FAF8F4] transition-colors',
  tdIndex:
    'py-2 px-3 font-mono text-[11px] text-[#6B7B93] tabular-nums text-right border-r border-[#EDE9DF] bg-[#FAF8F4]/60 whitespace-nowrap',
  tdCell: (numeric: boolean) =>
    `py-2 px-3.5 whitespace-nowrap max-w-xs truncate ${
      numeric
        ? 'text-right font-mono font-medium text-[#101B2E] tabular-nums'
        : 'text-[#2B3A52]'
    }`,

  footer:
    'bg-[#FAF8F4] border-t border-[#E4DFD4] flex flex-col shrink-0',
  footerActionsBar:
    'px-5 sm:px-6 py-3.5 border-t border-[#EDE9DF] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3',
  footerHint: 'text-xs text-[#5E708A]',
  footerBtns: 'flex items-center justify-end gap-2.5 shrink-0',
  cancelBtn:
    'px-4 py-2 rounded-lg border border-[#E4DFD4] bg-[#FFFFFF] text-xs font-medium text-[#2B3A52] hover:bg-[#ECE8DE] transition-colors whitespace-nowrap',
  downloadBtn:
    'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#13223D] hover:bg-[#1B2D4F] text-[#FFFFFF] text-xs font-semibold transition-colors whitespace-nowrap shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#13223D]',
  downloadBtnIcon: 'w-3.5 h-3.5 text-[#E8C97A]',
} as const;
