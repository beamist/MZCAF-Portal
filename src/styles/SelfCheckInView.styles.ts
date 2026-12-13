export const selfCheckInViewStyles = {
  page: 'min-h-screen bg-[#F7F5F0] text-[#101B2E] flex flex-col items-center justify-start sm:justify-center p-4 sm:p-6',
  modalBackdrop:
    'fixed inset-0 z-50 bg-[#101B2E]/55 flex items-center justify-center p-4 overflow-y-auto',

  card: 'w-full max-w-md bg-[#FFFFFF] border border-[#E4DFD4] rounded-2xl overflow-hidden shadow-sm',
  header:
    'bg-[#13223D] text-white px-5 py-4 flex items-center justify-between gap-3 border-b-2 border-[#C8A24A]',
  brandGroup: 'flex items-center gap-3 min-w-0',
  logo: 'w-9 h-9 shrink-0',
  brandText: 'min-w-0',
  kicker: 'text-[11px] font-semibold uppercase tracking-wider text-[#E8C97A]',
  churchTitle: 'font-display font-bold text-sm text-white truncate',
  closeBtn:
    'p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors shrink-0',
  closeIcon: 'w-4 h-4',

  sessionStrip:
    'px-5 py-3.5 bg-[#FAF8F4] border-b border-[#E4DFD4] space-y-1',
  sessionTitle: 'font-display font-bold text-base text-[#101B2E]',
  sessionMeta:
    'text-xs text-[#5E708A] flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums',

  body: 'p-5 space-y-4',

  loadingBox: 'py-8 flex flex-col items-center justify-center text-center gap-2',
  loadingIcon: 'w-6 h-6 text-[#13223D] animate-spin',
  loadingText: 'text-xs text-[#5E708A]',

  errorBox:
    'p-4 rounded-xl bg-[#FBECEB] border border-[#E8C5C2] text-[#9E3830] space-y-1.5',
  errorTitleRow: 'flex items-center gap-2 font-semibold text-sm',
  errorIcon: 'w-4 h-4 shrink-0',
  errorSub: 'text-xs leading-relaxed',

  searchLabel: 'block text-xs font-medium text-[#2B3A52] mb-1.5',
  searchWrap: 'relative',
  searchIcon:
    'w-4 h-4 text-[#6B87A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none',
  searchInput:
    'w-full pl-9 pr-3 py-2.5 text-sm border border-[#E4DFD4] rounded-xl bg-white text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  helperHint: 'text-xs text-[#5E708A] mt-1.5',

  resultsList: 'divide-y divide-[#EDE9DF] border border-[#E4DFD4] rounded-xl overflow-hidden',
  resultBtn: (selected: boolean) =>
    `w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors ${
      selected ? 'bg-[#F5F1E6]' : 'bg-white hover:bg-[#FAF8F4]'
    }`,
  resultName: 'text-sm font-semibold text-[#101B2E]',
  resultSub: 'text-xs text-[#5E708A] font-mono tabular-nums',
  resultPresentTag: 'text-xs font-semibold text-[#1E6B43] whitespace-nowrap',
  resultPickTag: 'text-xs font-medium text-[#13223D] whitespace-nowrap',

  emptySearch: 'py-4 text-center text-xs text-[#5E708A]',

  confirmCard:
    'p-4 bg-[#FAF8F4] border border-[#E4DFD4] rounded-xl space-y-3',
  confirmHeader: 'flex items-start justify-between gap-2',
  confirmTitle: 'font-semibold text-sm text-[#101B2E]',
  confirmMeta: 'text-xs text-[#5E708A]',
  changeBtn: 'text-xs font-medium text-[#2C4E78] hover:underline shrink-0',

  familyListWrap: 'space-y-1.5 pt-2 border-t border-[#E4DFD4]',
  familyListTitle: 'text-xs font-medium text-[#2B3A52]',
  familyCheckRow:
    'flex items-center justify-between gap-2 text-xs text-[#101B2E] py-1 cursor-pointer select-none',
  familyCheckLeft: 'flex items-center gap-2',
  checkboxInput:
    'w-4 h-4 rounded border-[#C2CEDC] text-[#13223D] focus:ring-[#13223D]',
  familyPresentNote: 'text-[11px] font-medium text-[#1E6B43]',

  submitBtn:
    'w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#1E6B43] hover:bg-[#175535] disabled:opacity-50 text-white text-sm font-semibold transition-colors',
  btnIcon: 'w-4 h-4 shrink-0',

  successCard:
    'p-5 bg-[#E9F5EE] border border-[#BDE0CB] rounded-xl text-center space-y-2.5',
  successIcon: 'w-8 h-8 text-[#1E6B43] mx-auto',
  successTitle: 'font-display font-bold text-base text-[#101B2E]',
  successNames: 'text-sm font-medium text-[#1E6B43]',
  successMeta: 'text-xs text-[#475871]',
  anotherBtn:
    'mt-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#BDE0CB] bg-white hover:bg-[#FAF8F4] text-xs font-medium text-[#13223D] transition-colors',
} as const;
