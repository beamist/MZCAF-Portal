export const memberQrModalStyles = {
  overlay:
    'fixed inset-0 z-50 bg-[#101B2E]/50 flex items-center justify-center p-4',
  dialog:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl max-w-md w-full p-6 text-center space-y-4',
  header: 'flex items-center justify-between',
  headerLabel: 'text-xs font-semibold text-[#5E708A]',
  closeButton: 'p-1 rounded text-[#5E708A] hover:bg-[#ECE8DE]',
  closeIcon: 'w-5 h-5',
  memberInfo: 'space-y-1',
  memberName: 'font-display font-bold text-lg text-[#101B2E]',
  memberMeta: 'text-xs text-[#475871]',

  sessionPickerBox:
    'bg-[#FAF8F4] border border-[#E4DFD4] rounded-xl p-3 space-y-2.5 text-left',
  sessionSegmented: 'flex items-center gap-1 p-1 bg-[#ECE8DE] rounded-lg',
  sessionTabBtn: (active: boolean) =>
    `flex-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
      active
        ? 'bg-white text-[#101B2E] shadow-sm'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  sessionSelect:
    'w-full px-3 py-1.5 text-xs bg-white border border-[#E4DFD4] rounded-lg text-[#101B2E] font-medium focus:outline-none focus:ring-2 focus:ring-[#13223D]',

  qrBox: 'inline-block p-4 bg-white border border-[#E4DFD4] rounded-xl',
  passInfoBox: 'space-y-1',
  codeText: 'font-mono text-sm font-semibold text-[#13223D] tabular-nums',
  sessionTargetText: 'text-xs font-medium text-[#2B3A52]',
  tokenRow:
    'flex items-center justify-center gap-2 text-[11px] font-mono text-[#5E708A] tabular-nums',
  rotateBtn:
    'inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[#E4DFD4] bg-[#FAF8F4] hover:bg-[#ECE8DE] text-[#13223D] font-sans text-[11px] font-semibold transition-colors whitespace-nowrap',
  rotateIcon: 'w-3 h-3',
  helperNote: 'text-[11px] text-[#5E708A] leading-relaxed',

  actions: 'flex justify-center gap-3 pt-1',
  printButton:
    'inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#13223D] text-[#FFFFFF] text-sm font-medium hover:bg-[#1B2D4F]',
  printIcon: 'w-4 h-4',
  cancelButton:
    'px-4 py-2 rounded-lg border border-[#E4DFD4] bg-white text-sm font-medium text-[#2B3A52] hover:bg-[#ECE8DE]',
} as const;
