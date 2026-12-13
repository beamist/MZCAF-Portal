export const attendanceViewStyles = {
  container: 'space-y-5',

  /* 1. Top Session Selector Bar */
  sessionBar:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4',
  sessionLeft: 'flex flex-wrap items-center gap-3',
  segmentedTrack: 'inline-flex items-center gap-1 p-1 bg-[#ECE8DE] rounded-lg',
  segmentedBtn: (isActive: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-white text-[#101B2E] shadow-sm'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  tabIcon: 'w-3.5 h-3.5 shrink-0',

  sessionPickers: 'flex flex-wrap items-center gap-2',
  yearSelect:
    'px-3 py-1.5 text-sm border border-[#E4DFD4] rounded-lg bg-[#FAF8F4] text-[#101B2E] font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  monthSelect:
    'px-3 py-1.5 text-sm border border-[#E4DFD4] rounded-lg bg-[#FAF8F4] text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  sundaySelect:
    'px-3 py-1.5 text-sm border border-[#E4DFD4] rounded-lg bg-[#FAF8F4] text-[#101B2E] font-mono tabular-nums max-w-xs sm:max-w-sm focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  eventSelect:
    'px-3 py-1.5 text-sm border border-[#E4DFD4] rounded-lg bg-[#FAF8F4] text-[#101B2E] max-w-xs sm:max-w-md focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  dateInput:
    'px-3 py-1.5 text-sm border border-[#E4DFD4] rounded-lg bg-[#FAF8F4] text-[#101B2E] font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  calendarToggleBtn: (open: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
      open
        ? 'bg-[#13223D] text-white border-[#13223D]'
        : 'bg-[#FAF8F4] text-[#13223D] border-[#E4DFD4] hover:bg-[#ECE8DE]'
    }`,

  headcountRight: 'flex items-baseline gap-2.5 lg:text-right shrink-0',
  headcountLabel: 'text-xs font-medium text-[#5E708A]',
  headcountValue: 'text-xl font-bold font-mono text-[#101B2E] tabular-nums',
  headcountPct: 'text-xs font-semibold text-[#1E6B43] font-mono tabular-nums',

  /* Monthly Worship & Event Calendar */
  calendarCard: 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden',
  calendarHeader:
    'px-5 py-3 border-b border-[#E4DFD4] bg-[#FAF8F4] flex flex-wrap items-center justify-between gap-3',
  calendarNavGroup: 'flex items-center gap-2',
  calendarNavBtn:
    'p-1.5 rounded-lg border border-[#E4DFD4] bg-white hover:bg-[#ECE8DE] text-[#13223D] transition-colors',
  calendarMonthTitle:
    'font-display font-semibold text-sm text-[#101B2E] min-w-36 text-center',
  calendarLegend: 'flex flex-wrap items-center gap-4 text-xs text-[#5E708A]',
  legendItem: 'inline-flex items-center gap-1.5',
  legendSundaySwatch: 'w-2.5 h-2.5 rounded-xs bg-[#13223D]',
  legendEventSwatch: 'w-2.5 h-2.5 rounded-xs bg-[#C8A24A]',
  calendarGridWrap: 'p-4',
  calendarWeekdays:
    'grid grid-cols-7 gap-1.5 mb-2 text-center text-[11px] font-semibold text-[#5E708A]',
  calendarDaysGrid: 'grid grid-cols-7 gap-1.5',
  calendarEmptyCell: 'h-16 sm:h-18 rounded-lg bg-[#FAF8F4]/50',
  calendarDayBtn: (
    isSelected: boolean,
    hasSunday: boolean,
    hasEvent: boolean
  ) =>
    `h-16 sm:h-18 p-2 rounded-lg border text-left flex flex-col justify-between transition-colors ${
      isSelected
        ? 'bg-[#13223D] border-[#13223D] text-white'
        : hasSunday
        ? 'bg-[#EBF0F7] border-[#C7D6EA] text-[#101B2E] hover:bg-[#DCE6F4]'
        : hasEvent
        ? 'bg-[#FAF3E0] border-[#E8D9B5] text-[#101B2E] hover:bg-[#F3E6C4]'
        : 'bg-white border-[#EDE9DF] text-[#6B7B93] cursor-default'
    }`,
  calendarDayNum: 'font-mono text-xs font-semibold tabular-nums',
  calendarDayTag: (isSelected: boolean, isSunday: boolean) =>
    `text-[10px] font-medium truncate ${
      isSelected
        ? 'text-[#E8C97A]'
        : isSunday
        ? 'text-[#13223D]'
        : 'text-[#9A701C]'
    }`,

  /* 2. Focused Check-In Desk */
  deskCard: 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden',
  deskHeader:
    'px-5 py-3 border-b border-[#E4DFD4] bg-[#FAF8F4] flex flex-wrap items-center justify-between gap-3',
  deskHeaderActions: 'flex items-center gap-2',
  headerActionBtn:
    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4DFD4] bg-white hover:bg-[#ECE8DE] text-xs font-medium text-[#13223D] transition-colors whitespace-nowrap',
  headerRotateBtn:
    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E8D9B5] bg-[#FAF3E0] hover:bg-[#F3E6C4] text-xs font-semibold text-[#9A701C] transition-colors whitespace-nowrap',

  deskBody: 'p-5 space-y-4',
  qrDeskGrid: 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-center',
  qrPreviewCol:
    'lg:col-span-5 flex items-center gap-4 pb-4 lg:pb-0 lg:pr-6 border-b lg:border-b-0 lg:border-r border-[#EDE9DF]',
  qrSvgBox: 'p-2.5 bg-white border border-[#E4DFD4] rounded-lg shrink-0',
  qrMetaWrap: 'min-w-0 space-y-0.5',
  qrSessionTitle: 'font-display font-semibold text-sm text-[#101B2E] truncate',
  qrTokenMono: 'font-mono text-xs text-[#5E708A] truncate tabular-nums',
  qrMemberScanHint: 'text-xs text-[#1E6B43] font-medium pt-0.5',

  scannerCol: 'lg:col-span-7 space-y-3',
  memberQrActionsRow: 'flex flex-wrap items-center gap-2',
  previewCheckInBtn:
    'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#13223D] hover:bg-[#1B2D4F] text-white text-xs font-medium transition-colors whitespace-nowrap',
  copyLinkBtn:
    'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E4DFD4] bg-[#FAF8F4] hover:bg-[#ECE8DE] text-xs font-medium text-[#13223D] transition-colors whitespace-nowrap',
  scannerForm: 'flex flex-col sm:flex-row gap-2.5',
  inputIconWrap: 'relative flex-1',
  inputIcon:
    'w-4 h-4 text-[#6B87A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none',
  scannerInput:
    'w-full pl-9 pr-3 py-2 text-sm border border-[#E4DFD4] rounded-lg bg-white text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  scannerSubmitBtn:
    'inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#E4DFD4] bg-white hover:bg-[#ECE8DE] text-[#13223D] text-xs font-semibold transition-colors whitespace-nowrap shrink-0',

  scannerOptionsRow:
    'flex flex-wrap items-center justify-between gap-3 text-xs text-[#5E708A]',
  checkboxLabel:
    'inline-flex items-center gap-2 text-xs text-[#2B3A52] cursor-pointer select-none',
  checkboxInput:
    'w-4 h-4 rounded border-[#C2CEDC] text-[#13223D] focus:ring-[#13223D]',
  assistHint: 'text-xs text-[#5E708A]',

  /* Manual Family Quick Check-In Strip (inside Desk when Manual Roll is active) */
  manualFamilyStrip:
    'flex flex-col sm:flex-row sm:items-center gap-2.5',
  manualFamilySelect:
    'flex-1 px-3 py-2 text-sm border border-[#E4DFD4] rounded-lg bg-white text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  manualFamilyBtn:
    'inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#13223D] hover:bg-[#1B2D4F] text-white text-xs font-medium disabled:opacity-50 transition-colors whitespace-nowrap shrink-0',

  feedbackBanner: (ok: boolean) =>
    `px-3.5 py-2 rounded-lg text-xs font-medium border ${
      ok
        ? 'bg-[#E9F5EE] border-[#BDE0CB] text-[#1E6B43]'
        : 'bg-[#FBECEB] border-[#E8C5C2] text-[#9E3830]'
    }`,

  /* 3. Unified Attendance Roll Table */
  rollCard: 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden',
  rollToolbar:
    'px-5 py-3.5 border-b border-[#E4DFD4] bg-[#FAF8F4] flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3',
  rollToolbarLeft: 'flex flex-wrap items-center gap-2.5',
  rollToolbarRight: 'flex flex-wrap items-center gap-2.5',
  rollFamilySelect:
    'px-3 py-1.5 text-sm border border-[#E4DFD4] rounded-lg bg-white text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  rollSearchWrap: 'relative w-full sm:w-64',
  rollSearchInput:
    'w-full pl-9 pr-3 py-1.5 text-sm border border-[#E4DFD4] rounded-lg bg-white text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  markVisibleBtn:
    'px-3 py-1.5 rounded-lg border border-[#E4DFD4] bg-white hover:bg-[#ECE8DE] text-xs font-medium text-[#13223D] transition-colors whitespace-nowrap',

  emptyState: 'p-10 text-center',
  emptyIcon: 'w-7 h-7 text-[#6B87A6] mx-auto mb-2',
  emptyText: 'text-sm font-medium text-[#2B3A52]',

  tableWrap: 'overflow-x-auto',
  table: 'w-full text-left border-collapse',
  thead: 'bg-[#F2EFE7] border-b border-[#E4DFD4]',
  theadRow: 'text-xs font-semibold text-[#2B3A52]',
  th: 'py-2.5 px-4',
  thRight: 'py-2.5 px-4 text-right',
  tbody: 'divide-y divide-[#EDE9DF] text-sm',
  rollRow: (isPresent: boolean) =>
    `transition-colors ${
      isPresent ? 'bg-[#E9F5EE]/45 hover:bg-[#E9F5EE]/75' : 'hover:bg-[#FAF8F4]'
    }`,
  tdQr: 'py-2.5 px-4 font-mono text-xs text-[#475871] tabular-nums whitespace-nowrap',
  qrLinkBtn: 'inline-flex items-center gap-1.5 text-[#13223D] hover:underline',
  tdMember: 'py-2.5 px-4',
  memberName: 'font-medium text-[#101B2E]',
  memberFamilySub: 'text-xs text-[#5E708A]',
  tdClass: 'py-2.5 px-4 text-xs text-[#5E708A] whitespace-nowrap',
  tdStatus: 'py-2.5 px-4 whitespace-nowrap',
  statusText: (isPresent: boolean) =>
    `text-xs font-semibold ${isPresent ? 'text-[#1E6B43]' : 'text-[#6B87A6]'}`,
  tdAction: 'py-2.5 px-4 text-right whitespace-nowrap',
  rowToggleBtn: (isPresent: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
      isPresent
        ? 'bg-[#E9F5EE] text-[#1E6B43] border border-[#BDE0CB] hover:bg-[#D7ECE0]'
        : 'bg-white text-[#13223D] border border-[#E4DFD4] hover:bg-[#ECE8DE]'
    }`,

  /* Printable Poster Modal */
  modalBackdrop:
    'fixed inset-0 z-50 bg-[#101B2E]/50 flex items-center justify-center p-4',
  modalCard:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl max-w-sm w-full p-6 text-center space-y-4',
  modalHeader: 'flex items-center justify-between',
  modalTitle: 'font-display font-semibold text-base text-[#101B2E]',
  modalCloseBtn: 'p-1 rounded-md text-[#5E708A] hover:bg-[#ECE8DE]',
  modalCloseIcon: 'w-5 h-5',
  modalServiceMeta: 'text-xs text-[#5E708A]',
  modalQrFrame: 'inline-block p-4 bg-white border border-[#E4DFD4] rounded-xl',
  modalTokenText: 'font-mono text-xs text-[#5E708A] tabular-nums',
  modalFooter: 'flex justify-center gap-2 pt-2',
  modalPrintBtn:
    'inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#13223D] text-[#FFFFFF] text-xs font-medium hover:bg-[#1B2D4F] whitespace-nowrap',
  modalDoneBtn:
    'px-3.5 py-2 rounded-lg border border-[#E4DFD4] bg-white text-xs font-medium text-[#2B3A52] hover:bg-[#ECE8DE] whitespace-nowrap',
} as const;
