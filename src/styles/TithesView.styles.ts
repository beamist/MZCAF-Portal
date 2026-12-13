import type { CSSProperties } from 'react';

export const tithesViewStyles = {
  container: 'space-y-6',
  kpiGrid: 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4',
  kpiCardGold:
    'bg-gradient-to-br from-[#FBF4E2] via-[#F6EBD0] to-[#EFE0BA] border border-[#D8C18B] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(154,112,28,0.14)] hover:shadow-[0_8px_20px_-4px_rgba(154,112,28,0.2)] hover:border-[#C5A662] transition-all duration-200',
  kpiCardNavy:
    'bg-gradient-to-br from-[#EEF3FA] via-[#E4ECF6] to-[#D8E3F2] border border-[#BDCBDD] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(19,34,61,0.12)] hover:shadow-[0_8px_20px_-4px_rgba(19,34,61,0.18)] hover:border-[#9FB4CE] transition-all duration-200',
  kpiCardGreen:
    'bg-gradient-to-br from-[#ECF7F0] via-[#E1F1E8] to-[#D1E9DC] border border-[#A8CEBA] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(30,107,67,0.12)] hover:shadow-[0_8px_20px_-4px_rgba(30,107,67,0.18)] hover:border-[#8AB9A0] transition-all duration-200',
  kpiCardBlue:
    'bg-gradient-to-br from-[#ECF4FC] via-[#E1ECFA] to-[#D2E2F5] border border-[#B3CBE6] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(44,78,120,0.12)] hover:shadow-[0_8px_20px_-4px_rgba(44,78,120,0.18)] hover:border-[#93B4DA] transition-all duration-200',
  kpiTopRow: 'flex items-start justify-between gap-3',
  kpiLabel: 'text-xs font-semibold tracking-[0.01em] text-[#2B3A52]',
  kpiIconBoxGold:
    'w-10 h-10 rounded-xl bg-gradient-to-br from-[#B88B2E] to-[#9A701C] text-[#FFFFFF] shadow-sm flex items-center justify-center shrink-0',
  kpiIconBoxNavy:
    'w-10 h-10 rounded-xl bg-[#13223D] text-[#E8C97A] shadow-sm flex items-center justify-center shrink-0',
  kpiIconBoxGreen:
    'w-10 h-10 rounded-xl bg-[#1E6B43] text-[#FFFFFF] shadow-sm flex items-center justify-center shrink-0',
  kpiIconBoxBlue:
    'w-10 h-10 rounded-xl bg-[#2C4E78] text-[#FFFFFF] shadow-sm flex items-center justify-center shrink-0',
  kpiIcon: 'w-[18px] h-[18px]',
  kpiValueGold:
    'mt-2.5 text-[26px] leading-tight font-bold font-display text-[#855E12] tabular-nums',
  kpiValueDark:
    'mt-2.5 text-[26px] leading-tight font-bold font-display text-[#0D1729] tabular-nums',
  kpiValueGreen:
    'mt-2.5 text-2xl leading-tight font-bold font-display text-[#165936] truncate',
  kpiSubtextTabular: 'mt-2 text-xs text-[#475871] tabular-nums',
  kpiSubtextTruncate: 'mt-2 text-xs text-[#475871] tabular-nums truncate',
  toolbarCard: 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl p-4 sm:p-5 space-y-3.5',
  toolbarTopRow: 'flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3',
  methodTrack:
    'inline-flex flex-nowrap items-center gap-1 p-1 bg-[#ECE8DE] rounded-lg w-fit max-w-full overflow-x-auto no-scrollbar',
  methodBtn: (isActive: boolean) =>
    `px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
      isActive
        ? 'bg-white text-[#101B2E] shadow-sm'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  periodActionsRow: 'flex flex-wrap items-center gap-2.5',
  yearWrap: 'inline-flex items-center gap-1.5 text-xs text-[#5E708A]',
  yearIcon: 'w-3.5 h-3.5 text-[#6B87A6]',
  yearSelect: 'px-3 py-1.5 text-xs border border-[#E4DFD4] rounded-lg bg-[#FAF8F4] text-[#101B2E] font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  monthSelect: 'px-3 py-1.5 text-xs border border-[#E4DFD4] rounded-lg bg-[#FAF8F4] text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  recordBtn: 'inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#13223D] text-[#FFFFFF] text-xs font-semibold hover:bg-[#1B2D4F] transition-colors whitespace-nowrap shrink-0',
  recordBtnIcon: 'w-4 h-4 text-[#E8C97A]',
  searchFilterRow: 'flex flex-col sm:flex-row gap-3',
  searchWrap: 'relative flex-1',
  searchIcon: 'w-4 h-4 text-[#6B87A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none',
  searchInput: 'w-full pl-9 pr-3 py-2 text-sm bg-[#FAF8F4] border border-[#E4DFD4] rounded-lg text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  categorySelect: 'px-3 py-2 text-sm border border-[#E4DFD4] rounded-lg bg-[#FAF8F4] text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  allocationSection: 'space-y-3',
  allocationHeader: 'flex items-center justify-between',
  allocationTitle: 'font-display font-semibold text-sm text-[#101B2E]',
  allocationSubtitle: 'text-xs text-[#5E708A]',
  showAllBtn: 'text-xs font-medium text-[#2C4E78] hover:underline whitespace-nowrap',
  fundsGrid: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5',
  fundCardBtn: (isActive: boolean) =>
    `text-left border rounded-xl p-4 transition-colors ${
      isActive
        ? 'bg-[#FAF3E0]/80 border-[#C8A24A] ring-1 ring-inset ring-[#C8A24A]/50'
        : 'bg-[#FFFFFF] border-[#E4DFD4] hover:border-[#C8A24A]/70 hover:bg-[#FAF8F4]'
    }`,
  fundTopRow: 'flex items-baseline justify-between gap-2',
  fundTitle: 'text-sm font-semibold text-[#101B2E] truncate',
  fundSharePct: 'font-mono text-xs font-semibold text-[#9A701C] tabular-nums shrink-0',
  fundAmountRow: 'mt-1.5 flex items-baseline justify-between gap-2',
  fundTotalAmount: 'font-display text-xl font-bold text-[#13223D] tabular-nums',
  fundRecordCount: 'text-xs text-[#5E708A] tabular-nums',
  fundProgressTrack: 'mt-3 h-2 w-full rounded-full bg-[#ECE8DE] overflow-hidden',
  fundProgressBar: (isActive: boolean) =>
    `h-full rounded-full transition-all ${
      isActive ? 'bg-[#9A701C]' : 'bg-[#C8A24A]'
    }`,
  fundProgressStyle: (total: number, sharePct: number): CSSProperties => ({
    width: `${Math.max(total > 0 ? 4 : 0, sharePct)}%`,
  }),
  ledgerCard: 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden',
  ledgerHeader: 'px-5 py-4 border-b border-[#E4DFD4] bg-[#FAF8F4] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2',
  ledgerTitle: 'font-display font-semibold text-base text-[#101B2E]',
  ledgerSubtitle: 'text-xs text-[#5E708A] mt-0.5 tabular-nums',
  ledgerTotal: 'text-sm font-mono font-bold text-[#9A701C] tabular-nums',
  emptyState: 'p-12 text-center',
  emptyIcon: 'w-7 h-7 text-[#6B87A6] mx-auto mb-2',
  emptyTitle: 'text-sm font-medium text-[#2B3A52]',
  emptySubtitle: 'text-xs text-[#5E708A] mt-1',
  emptyCtaBtn: 'mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#13223D] text-white text-xs font-medium hover:bg-[#1B2D4F]',
  emptyCtaIcon: 'w-3.5 h-3.5 text-[#E8C97A]',
  tableWrap: 'overflow-x-auto',
  table: 'w-full text-left border-collapse',
  thead: 'bg-[#F2EFE7] border-b border-[#E4DFD4]',
  theadRow: 'text-xs font-semibold text-[#2B3A52]',
  th: 'py-3 px-4',
  thRight: 'py-3 px-4 text-right',
  tbody: 'divide-y divide-[#EDE9DF] text-sm',
  tr: 'hover:bg-[#FAF8F4] transition-colors',
  tdDate: 'py-3 px-4 font-mono text-xs text-[#475871] tabular-nums whitespace-nowrap',
  tdFund: 'py-3 px-4',
  fundCategoryText: 'font-semibold text-[#101B2E]',
  fundNotesText: 'text-xs text-[#5E708A] mt-0.5',
  tdMethod: 'py-3 px-4 text-xs font-medium text-[#2C4E78] whitespace-nowrap',
  tdScope: 'py-3 px-4 text-xs text-[#5E708A] whitespace-nowrap',
  tdAmount: 'py-3 px-4 text-right font-mono font-bold text-[#13223D] tabular-nums whitespace-nowrap',
  paginationBar: 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl px-5 py-3 flex items-center justify-between text-xs text-[#475871]',
  paginationSummary: 'tabular-nums',
  paginationControls: 'flex items-center gap-2',
  paginationBtn: 'px-2.5 py-1 rounded border border-[#E4DFD4] bg-[#FAF8F4] disabled:opacity-40 hover:bg-[#ECE8DE]',
  paginationPageLabel: 'font-mono tabular-nums',
  modalBackdrop: 'fixed inset-0 z-50 bg-[#101B2E]/50 flex items-center justify-center p-4',
  modalDialog: 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl max-w-lg w-full overflow-hidden shadow-xl',
  modalHeader: 'px-5 py-4 border-b border-[#E4DFD4] flex items-center justify-between',
  modalTitle: 'font-display font-semibold text-base text-[#101B2E]',
  modalSubtitle: 'text-xs text-[#5E708A]',
  modalCloseBtn: 'p-1.5 rounded-lg text-[#5E708A] hover:bg-[#ECE8DE] hover:text-[#101B2E]',
  modalCloseIcon: 'w-4 h-4',
  modalForm: 'p-5 space-y-4',
  modalGrid2: 'grid grid-cols-1 sm:grid-cols-2 gap-4',
  formLabel: 'block text-xs font-medium text-[#2B3A52] mb-1',
  formSelectMono: 'w-full px-3 py-2 text-sm border border-[#E4DFD4] rounded-lg bg-white font-mono',
  formInput: 'w-full px-3 py-2 text-sm border border-[#E4DFD4] rounded-lg bg-white',
  formInputMono: 'w-full px-3 py-2 text-sm border border-[#E4DFD4] rounded-lg bg-white font-mono tabular-nums',
  modalFooter: 'flex justify-end gap-3 pt-2 border-t border-[#E4DFD4]',
  cancelBtn: 'px-4 py-2 rounded-lg border border-[#E4DFD4] bg-white text-sm font-medium text-[#2B3A52] hover:bg-[#ECE8DE]',
  submitBtn: 'px-4 py-2 rounded-lg bg-[#13223D] text-[#FFFFFF] text-sm font-medium hover:bg-[#1B2D4F]',
} as const;
