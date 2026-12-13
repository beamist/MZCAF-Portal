import { ReminderType } from '../types/church';

export const notificationsDrawerStyles = {
  overlay:
    'fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6',
  backdrop: 'fixed inset-0 bg-[#101B2E]/55 backdrop-blur-[2px]',
  panel:
    'relative z-10 w-full max-w-3xl max-h-[88vh] bg-[#FAF8F4] rounded-2xl border border-[#E4DFD4] shadow-[0_24px_60px_-15px_rgba(11,23,44,0.45)] flex flex-col overflow-hidden',

  /* Deep Navy Sanctuary Modal Header */
  header:
    'relative overflow-hidden bg-gradient-to-r from-[#0B172C] via-[#13223D] to-[#1A2E52] px-6 py-5 text-white shrink-0 border-b border-[#1F355C]',
  headerTopAccent:
    'absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#C8A24A] via-[#E8C97A]/60 to-transparent pointer-events-none',
  headerInner: 'relative z-10 flex items-start justify-between gap-4',
  headerLeft: 'flex items-center gap-3.5 min-w-0',
  headerIconBox:
    'w-10 h-10 rounded-xl bg-white/10 border border-white/15 text-[#E8C97A] flex items-center justify-center shrink-0',
  headerIcon: 'w-5 h-5',
  headerTitleWrap: 'min-w-0',
  headerKicker: 'text-[11px] font-semibold tracking-wide text-[#E8C97A]',
  headerTitle:
    'font-display font-bold text-lg text-white leading-tight truncate',
  headerSummary:
    'mt-1 text-xs text-[#CBD5E1] flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums',
  headerSummaryReminded: 'font-semibold text-[#86EFAC]',
  closeButton:
    'p-2 rounded-xl text-[#CBD5E1] hover:text-white hover:bg-white/12 transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C97A]',
  closeIcon: 'w-5 h-5',

  /* Filter & Action Toolbar */
  toolbar:
    'px-6 py-3 bg-white border-b border-[#EDE9DF] flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 shrink-0',
  filterTrack:
    'inline-flex flex-nowrap items-center gap-1 p-1 bg-[#ECE8DE] rounded-xl max-w-full overflow-x-auto no-scrollbar',
  filterTabBtn: (active: boolean) =>
    `px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#13223D] ${
      active
        ? 'bg-white text-[#101B2E] shadow-xs font-semibold'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  actionsRight: 'flex items-center gap-2 shrink-0',
  markReadButton:
    'px-3 py-1.5 rounded-xl border border-[#E4DFD4] bg-[#FAF8F4] text-xs font-medium text-[#2B3A52] hover:bg-[#ECE8DE] transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-default',
  newReminderButton:
    'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#C8A24A] hover:bg-[#D8B45E] text-[#0F1B31] text-xs font-semibold shadow-xs transition-colors whitespace-nowrap shrink-0',
  newReminderIcon: 'w-3.5 h-3.5',

  /* Create Reminder Drawer Form */
  createWrap: 'px-6 pt-4 pb-1 shrink-0',
  createForm:
    'p-4 bg-white border border-[#DED8CB] rounded-xl shadow-[0_2px_10px_-4px_rgba(16,27,46,0.08)] space-y-3',
  createFormHeader: 'flex items-center justify-between gap-2',
  createFormTitle: 'font-display font-semibold text-xs text-[#101B2E]',
  createGrid: 'grid grid-cols-1 sm:grid-cols-2 gap-3',
  fieldLabel: 'block text-[11px] font-semibold text-[#2B3A52] mb-1',
  createSelect:
    'w-full px-3 py-2 text-xs border border-[#DED8CB] rounded-lg bg-[#FAF8F4]/60 text-[#101B2E] focus:bg-white focus:border-[#13223D] focus:outline-none focus:ring-2 focus:ring-[#13223D]/15',
  createDateInput:
    'w-full px-3 py-2 text-xs border border-[#DED8CB] rounded-lg bg-[#FAF8F4]/60 font-mono tabular-nums text-[#101B2E] focus:bg-white focus:border-[#13223D] focus:outline-none focus:ring-2 focus:ring-[#13223D]/15',
  createInput:
    'w-full px-3 py-2 text-sm border border-[#DED8CB] rounded-lg bg-[#FAF8F4]/60 text-[#101B2E] placeholder:text-[#8A9BB2] focus:bg-white focus:border-[#13223D] focus:outline-none focus:ring-2 focus:ring-[#13223D]/15',
  createActions: 'flex justify-end gap-2 pt-1',
  cancelCreateButton:
    'px-3.5 py-1.5 text-xs font-medium border border-[#E4DFD4] rounded-lg bg-white text-[#475871] hover:bg-[#FAF8F4] transition-colors',
  saveCreateButton:
    'px-4 py-1.5 text-xs rounded-lg bg-[#13223D] text-white font-semibold hover:bg-[#1B2D4F] transition-colors',

  /* Card Feed */
  listScroll: 'flex-1 overflow-y-auto px-6 py-4 space-y-3',
  emptyState:
    'py-12 px-6 text-center bg-white border border-dashed border-[#DED8CB] rounded-xl flex flex-col items-center justify-center',
  emptyIconBox:
    'w-10 h-10 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] text-[#6B87A6] flex items-center justify-center mb-2.5',
  emptyIcon: 'w-5 h-5',
  emptyTitle: 'text-sm font-semibold text-[#2B3A52]',
  emptySubtitle: 'text-xs text-[#5E708A] mt-1',

  itemCard: (read: boolean, sent: boolean) =>
    `rounded-xl border p-4 transition-all duration-150 ${
      sent
        ? 'bg-[#F4FAF6] border-[#C5E2CF]'
        : !read
        ? 'bg-white border-[#DEC68E] shadow-[0_3px_12px_-5px_rgba(154,112,28,0.16)]'
        : 'bg-white border-[#E4DFD4] hover:border-[#CFC8B9]'
    }`,
  itemLayout: 'flex items-start gap-3.5',
  itemTypeIconBox: (type: ReminderType, sent: boolean) =>
    `w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
      sent
        ? 'bg-[#E3F3E9] text-[#1E6B43]'
        : type === 'Absence Alert'
        ? 'bg-[#FAF3E0] text-[#9A701C]'
        : type === 'Birthday'
        ? 'bg-[#E9F5EE] text-[#1E6B43]'
        : type === 'Sunday Service'
        ? 'bg-[#EBF0F7] text-[#13223D]'
        : 'bg-[#EEF3FA] text-[#2C4E78]'
    }`,
  itemTypeIcon: 'w-4 h-4',
  itemBody: 'min-w-0 flex-1 space-y-1.5',

  itemMetaRow: 'flex items-center justify-between gap-2',
  itemMetaText: 'text-xs text-[#5E708A] flex flex-wrap items-center gap-1.5',
  itemTypeLabel: (type: ReminderType) =>
    `font-semibold ${
      type === 'Absence Alert'
        ? 'text-[#9A701C]'
        : type === 'Birthday'
        ? 'text-[#1E6B43]'
        : 'text-[#13223D]'
    }`,
  itemDate: 'font-mono tabular-nums',
  unreadMark: 'text-[11px] font-semibold text-[#9A701C] shrink-0',
  remindedTopMark:
    'inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E6B43] shrink-0 whitespace-nowrap',
  remindedTopIcon: 'w-3.5 h-3.5 shrink-0',

  itemTitle: 'font-display text-sm font-bold text-[#101B2E] leading-snug',
  itemMessage: 'text-xs text-[#475871] leading-relaxed',

  itemFooter: 'pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#EDE9DF]/70 mt-2',
  remindedAtNote: 'text-[11px] font-mono text-[#1E6B43] tabular-nums',
  pendingHint: 'text-[11px] text-[#5E708A]',
  sendButton: (sent: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ml-auto transition-colors whitespace-nowrap ${
      sent
        ? 'text-[#1E6B43] bg-[#E3F3E9] border border-[#BDE0CB] cursor-default'
        : 'text-white bg-[#13223D] hover:bg-[#1B2D4F] shadow-xs'
    }`,
  sendButtonIcon: 'w-3.5 h-3.5 shrink-0',

  footerPaginationWrap: 'bg-white border-t border-[#E4DFD4] shrink-0',
} as const;
