import { ReminderType } from '../types/church';

export const notificationsDrawerStyles = {
  overlay: 'fixed inset-0 z-50 flex justify-end',
  backdrop: 'fixed inset-0 bg-[#101B2E]/40',
  panel:
    'relative z-10 w-full max-w-md bg-[#FFFFFF] h-full border-l border-[#E4DFD4] flex flex-col',
  header:
    'px-5 py-4 border-b border-[#E4DFD4] flex items-center justify-between',
  headerTitleGroup: 'flex items-center gap-2',
  headerIcon: 'w-4 h-4 text-[#9A701C]',
  headerTitle: 'font-display font-semibold text-base text-[#101B2E]',
  closeButton: 'p-1.5 rounded-lg text-[#5E708A] hover:bg-[#ECE8DE]',
  closeIcon: 'w-5 h-5',
  actionsBar:
    'px-5 py-3 border-b border-[#E4DFD4] bg-[#FAF8F4] flex flex-wrap items-center justify-between gap-2',
  filterSelect:
    'px-2.5 py-1 text-xs border border-[#E4DFD4] rounded-md bg-white text-[#101B2E]',
  actionsRight: 'flex items-center gap-2',
  markReadButton: 'text-xs font-medium text-[#475871] hover:text-[#101B2E]',
  newReminderButton:
    'inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#13223D] text-[#FFFFFF] text-xs font-medium hover:bg-[#1B2D4F]',
  newReminderIcon: 'w-3.5 h-3.5',
  createForm: 'p-4 border-b border-[#E4DFD4] bg-[#FAF8F4]/70 space-y-3',
  createGrid: 'grid grid-cols-2 gap-2',
  createSelect:
    'px-2.5 py-1.5 text-xs border border-[#E4DFD4] rounded-md bg-white text-[#101B2E]',
  createDateInput:
    'px-2.5 py-1.5 text-xs border border-[#E4DFD4] rounded-md bg-white font-mono text-[#101B2E]',
  createInput:
    'w-full px-3 py-1.5 text-sm border border-[#E4DFD4] rounded-md bg-white text-[#101B2E]',
  createActions: 'flex justify-end gap-2',
  cancelCreateButton:
    'px-3 py-1 text-xs border border-[#E4DFD4] rounded-md bg-white text-[#475871]',
  saveCreateButton:
    'px-3 py-1 text-xs rounded-md bg-[#13223D] text-[#FFFFFF] font-medium hover:bg-[#1B2D4F]',
  listScroll: 'flex-1 overflow-y-auto divide-y divide-[#EDE9DF]',
  emptyState: 'p-8 text-center text-sm text-[#5E708A]',
  itemCard: (read: boolean) =>
    `p-4 space-y-2 ${read ? 'bg-[#FFFFFF]' : 'bg-[#FAF3E0]/45'}`,
  itemMetaRow: 'flex items-start justify-between gap-2',
  itemMetaText: 'text-xs text-[#5E708A]',
  itemTypeBadge: (type: ReminderType) =>
    `font-semibold ${
      type === 'Absence Alert'
        ? 'text-[#9A701C]'
        : type === 'Birthday'
        ? 'text-[#1E6B43]'
        : 'text-[#13223D]'
    }`,
  itemDate: 'font-mono',
  unreadBadge: 'text-[11px] font-medium text-[#9A701C]',
  itemTitle: 'text-sm font-semibold text-[#101B2E]',
  itemMessage: 'text-xs text-[#475871] leading-relaxed',
  itemFooter: 'pt-1 flex justify-end',
  sendButton: (sent: boolean) =>
    `inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium ${
      sent
        ? 'text-[#1E6B43] bg-[#E9F5EE] border border-[#BDE0CB]'
        : 'text-[#2B3A52] bg-white border border-[#E4DFD4] hover:bg-[#ECE8DE]'
    }`,
  sendButtonIcon: 'w-3.5 h-3.5',
} as const;
