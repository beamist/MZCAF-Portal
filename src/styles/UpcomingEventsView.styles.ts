import { EventCategory, EventTransactionType } from '../types/church';

export const upcomingEventsViewStyles = {
  page: 'space-y-5',

  /* Section Cards */
  card: 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden',
  toolbar:
    'px-5 py-3.5 border-b border-[#E4DFD4] bg-[#FAF8F4] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3',
  toolbarLeft: 'flex flex-wrap items-center gap-2.5',
  toolbarRight: 'flex flex-wrap items-center gap-2.5',

  segmentedTrack: 'inline-flex items-center gap-1 p-1 bg-[#ECE8DE] rounded-lg',
  segmentedBtn: (active: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
      active
        ? 'bg-white text-[#101B2E] shadow-sm'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  segmentedCount: (active: boolean) =>
    `font-mono text-[11px] tabular-nums ${
      active ? 'text-[#9A701C]' : 'text-[#6B7B93]'
    }`,

  searchWrap: 'relative w-full sm:w-56',
  searchIcon:
    'w-4 h-4 text-[#6B87A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none',
  searchInput:
    'w-full pl-9 pr-3 py-1.5 text-sm border border-[#E4DFD4] rounded-lg bg-white text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  filterSelect:
    'px-3 py-1.5 text-sm border border-[#E4DFD4] rounded-lg bg-white text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',

  primaryBtn:
    'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#13223D] hover:bg-[#1B2D4F] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0',
  primaryBtnIcon: 'w-3.5 h-3.5 text-[#E8C97A] shrink-0',

  /* Tables */
  tableWrap: 'overflow-x-auto',
  innerTableWrap: 'overflow-x-auto border border-[#E4DFD4] rounded-lg',
  table: 'w-full text-left border-collapse',
  thead: 'bg-[#F2EFE7] border-b border-[#E4DFD4]',
  thRow: 'text-xs font-semibold text-[#2B3A52]',
  th: 'py-2.5 px-4 whitespace-nowrap',
  thRight: 'py-2.5 px-4 text-right whitespace-nowrap',
  tbody: 'divide-y divide-[#EDE9DF] text-sm',

  eventTr: (selected: boolean) =>
    `cursor-pointer transition-colors ${
      selected ? 'bg-[#F5F1E6]' : 'hover:bg-[#FAF8F4]'
    }`,
  tr: 'hover:bg-[#FAF8F4] transition-colors',

  tdDateCol: 'py-3 px-4 whitespace-nowrap align-top',
  dateText: 'font-mono text-xs font-semibold text-[#101B2E] tabular-nums',
  timeText: 'text-xs text-[#5E708A] tabular-nums mt-0.5',
  countdownText: 'text-[11px] font-medium text-[#9A701C] mt-0.5',
  doneStatusText:
    'inline-flex items-center gap-1 text-[11px] font-medium text-[#1E6B43] mt-0.5',
  doneIcon: 'w-3 h-3 shrink-0',

  tdEventCol: 'py-3 px-4 align-top',
  eventTitle: 'font-semibold text-sm text-[#101B2E]',
  eventMetaLine: 'text-xs text-[#5E708A] mt-0.5 flex flex-wrap items-center gap-1.5',
  eventCategory: (category: EventCategory) =>
    `font-medium ${
      category === 'Worship Service' || category === 'Celebration'
        ? 'text-[#9A701C]'
        : category === 'Prayer Meeting'
        ? 'text-[#1E6B43]'
        : 'text-[#2C4E78]'
    }`,
  eventRemindedTag:
    'inline-flex items-center gap-1 font-semibold text-[#1E6B43]',
  eventRemindedIcon: 'w-3 h-3 shrink-0',

  tdNumeric:
    'py-3 px-4 text-right font-mono text-sm font-semibold text-[#101B2E] tabular-nums whitespace-nowrap align-top',
  tdNumericMuted:
    'py-3 px-4 text-right font-mono text-xs text-[#6B7B93] tabular-nums whitespace-nowrap align-top',
  tdNetFunds: (net: number) =>
    `py-3 px-4 text-right font-mono text-sm font-semibold tabular-nums whitespace-nowrap align-top ${
      net > 0 ? 'text-[#1E6B43]' : net < 0 ? 'text-[#9E3830]' : 'text-[#5E708A]'
    }`,

  tdActions: 'py-3 px-4 text-right whitespace-nowrap align-top',
  rowIconGroup: 'inline-flex items-center justify-end gap-1',
  rowIconBtn:
    'p-1.5 rounded-md text-[#5E708A] hover:text-[#13223D] hover:bg-[#ECE8DE] transition-colors',
  rowDeleteBtn:
    'p-1.5 rounded-md text-[#6B87A6] hover:text-[#9E3830] hover:bg-[#FBECEB] transition-colors',

  /* Inline Forms */
  inlinePanelForm: 'p-5 bg-[#FAF8F4] border-b border-[#E4DFD4] space-y-3',
  inlinePanelSuccess: 'p-5 bg-[#F5F9F6] border-b border-[#D5E6DA] space-y-3',
  inlineFormHeader: 'flex items-center justify-between gap-3',
  inlineFormTitle: 'font-display font-semibold text-sm text-[#101B2E]',
  inlineCompleteTitle:
    'font-display font-semibold text-sm text-[#1E6B43] inline-flex items-center gap-1.5',
  formGrid3: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3',
  formCol2: 'sm:col-span-2',
  formLabel: 'block text-xs font-medium text-[#2B3A52] mb-1',
  formInput:
    'w-full px-3 py-1.5 text-sm bg-white border border-[#E4DFD4] rounded-lg text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  formInputMono:
    'w-full px-3 py-1.5 text-sm bg-white border border-[#E4DFD4] rounded-lg text-[#101B2E] font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  formFooter: 'flex items-center justify-end gap-2 pt-1',
  cancelBtn:
    'px-3 py-1.5 text-xs font-medium text-[#475871] hover:text-[#101B2E] rounded-lg whitespace-nowrap',
  saveGoldBtn:
    'px-4 py-1.5 text-xs font-semibold bg-[#C8A24A] hover:bg-[#B08B35] text-[#101B2E] rounded-lg transition-colors whitespace-nowrap',
  saveGreenBtn:
    'inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-[#1E6B43] hover:bg-[#175535] text-white rounded-lg transition-colors whitespace-nowrap',

  /* Selected Event Header */
  detailHeader: 'px-5 py-4 border-b border-[#E4DFD4] bg-[#FAF8F4] space-y-3',
  detailTopRow:
    'flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3',
  detailTitleWrap: 'min-w-0',
  detailTitle: 'font-display font-bold text-lg text-[#101B2E]',
  detailMeta:
    'text-xs text-[#475871] mt-1 flex flex-wrap items-center gap-x-2 gap-y-1',
  detailLocation: 'inline-flex items-center gap-1',
  detailNotes: 'text-xs text-[#5E708A] mt-1.5',
  detailActions: 'flex flex-wrap items-center gap-2 shrink-0',

  actionBtnAttendance:
    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#13223D] hover:bg-[#1B2D4F] text-white text-xs font-medium transition-colors whitespace-nowrap',
  actionBtnOutline:
    'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E4DFD4] bg-white hover:bg-[#ECE8DE] text-xs font-medium text-[#13223D] transition-colors whitespace-nowrap',
  actionBtnReminded:
    'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#BDE0CB] bg-[#E9F5EE] text-xs font-semibold text-[#1E6B43] cursor-default whitespace-nowrap',
  actionBtnComplete:
    'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1E6B43] hover:bg-[#175535] text-white text-xs font-medium transition-colors whitespace-nowrap',
  actionBtnReopen:
    'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#D0DCEF] bg-[#EBF0F7] hover:bg-[#DCE5F2] text-xs font-medium text-[#2C4E78] transition-colors whitespace-nowrap',
  actionBtnDelete:
    'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E4DFD4] bg-white hover:bg-[#FBECEB] hover:border-[#E8C5C2] text-xs font-medium text-[#9E3830] transition-colors whitespace-nowrap',
  btnIcon: 'w-3.5 h-3.5 shrink-0',

  detailBody: 'p-5 space-y-4',

  /* Summary Strip inside Attendance / Finance Tabs */
  summaryStrip:
    'px-4 py-3 bg-[#FAF8F4] border border-[#E4DFD4] rounded-lg flex flex-col md:flex-row md:items-center md:justify-between gap-3',
  summaryMetrics:
    'flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475871] tabular-nums',
  metricHighlightNavy: 'font-mono font-bold text-sm text-[#101B2E]',
  metricHighlightGreen: 'font-mono font-bold text-sm text-[#1E6B43]',
  metricHighlightRed: 'font-mono font-bold text-sm text-[#9E3830]',
  tokenMono: 'font-mono text-xs text-[#5E708A] tabular-nums',
  summaryControls: 'flex flex-wrap items-center gap-2',

  /* Ledger Table Cells */
  tdLedgerDate:
    'py-2.5 px-3.5 font-mono text-xs text-[#475871] tabular-nums whitespace-nowrap',
  tdLedgerType: (type: EventTransactionType) =>
    `py-2.5 px-3.5 text-xs font-semibold whitespace-nowrap ${
      type === 'Collection' ? 'text-[#1E6B43]' : 'text-[#9E3830]'
    }`,
  tdLedgerDescCell: 'py-2.5 px-3.5',
  tdLedgerTitle: 'font-medium text-[#101B2E]',
  tdLedgerSub: 'text-xs text-[#5E708A]',
  tdLedgerMethod: 'py-2.5 px-3.5 text-xs text-[#475871] whitespace-nowrap',
  tdLedgerAmount: (type: EventTransactionType) =>
    `py-2.5 px-3.5 text-right font-mono text-sm font-semibold tabular-nums whitespace-nowrap ${
      type === 'Collection' ? 'text-[#1E6B43]' : 'text-[#9E3830]'
    }`,
  tdLedgerAction: 'py-2.5 px-3.5 text-right whitespace-nowrap',

  /* Attendee Table Cells */
  tdAttendeeQr:
    'py-2.5 px-3.5 font-mono text-xs text-[#5E708A] tabular-nums whitespace-nowrap',
  tdAttendeeName: 'py-2.5 px-3.5 font-medium text-[#101B2E]',
  tdAttendeeMeta: 'py-2.5 px-3.5 text-xs text-[#475871]',

  /* Checkbox & Ledger Form */
  txFormBox: 'p-4 bg-[#FAF8F4] border border-[#E4DFD4] rounded-lg space-y-3',
  txLinkToggleRow: 'flex flex-wrap items-center justify-between gap-3 pt-1',
  checkboxLabel:
    'inline-flex items-center gap-2 text-xs text-[#2B3A52] cursor-pointer select-none',
  checkboxInput:
    'w-4 h-4 rounded border-[#C2CEDC] text-[#13223D] focus:ring-[#13223D]',

  /* Empty States */
  emptyBox: 'p-8 text-center flex flex-col items-center justify-center',
  emptyIcon: 'w-6 h-6 text-[#6B87A6] mb-2',
  emptyTitle: 'text-sm font-medium text-[#2B3A52]',
  emptyBtn:
    'mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#13223D] text-white text-xs font-medium hover:bg-[#1B2D4F] transition-colors whitespace-nowrap',
} as const;
