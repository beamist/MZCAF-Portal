export const memberModalStyles = {
  backdrop:
    'fixed inset-0 z-50 bg-[#101B2E]/50 flex items-center justify-center p-4 overflow-y-auto',
  dialog:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl max-w-2xl w-full my-8 overflow-hidden shadow-xl max-h-[92vh] flex flex-col',
  mastheadWrap:
    'bg-[#FFFFFF] px-5 pt-4 pb-3 border-b-2 border-[#13223D] shrink-0 relative',
  closeBtn:
    'absolute right-3 top-3 p-1.5 rounded-lg text-[#5E708A] hover:bg-[#ECE8DE] hover:text-[#101B2E]',
  closeIcon: 'w-5 h-5',
  mastheadInner: 'pr-8',
  formTitleRow:
    'mt-2.5 pt-2 border-t border-[#EDE9DF] flex flex-wrap items-center justify-center gap-2',
  formTitleText:
    'text-xs sm:text-sm font-display font-bold tracking-[0.22em] uppercase text-[#13223D]',
  editingBadge: 'text-xs text-[#9A701C] font-mono font-semibold',

  formBody: 'p-6 space-y-4 overflow-y-auto flex-1',
  gridThree: 'grid grid-cols-1 sm:grid-cols-3 gap-3.5',
  gridTwo: 'grid grid-cols-1 sm:grid-cols-2 gap-3.5',
  fieldLabel: 'block text-xs font-medium text-[#2B3A52] mb-1',
  fieldLabelCompact: 'block text-xs font-medium text-[#2B3A52]',
  inputBase:
    'w-full px-3 py-2 text-sm border border-[#E4DFD4] rounded-lg bg-white text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  inputMono:
    'w-full px-3 py-2 text-sm border border-[#E4DFD4] rounded-lg bg-white text-[#101B2E] font-mono focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  sexGroupBox:
    'flex items-center gap-4 h-[38px] px-3 border border-[#E4DFD4] rounded-lg bg-white',
  sexOptionLabel:
    'inline-flex items-center gap-2 text-sm text-[#101B2E] cursor-pointer select-none',
  sexCheckbox: 'w-4 h-4 rounded border-[#C2CEDC] accent-[#13223D]',

  interestsSection: 'space-y-2',
  interestsTagRow: 'flex flex-wrap gap-1.5',
  interestTagBtn: (selected: boolean) =>
    `px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
      selected
        ? 'bg-[#13223D] text-[#FFFFFF] border-[#13223D]'
        : 'bg-[#FAF8F4] text-[#475871] border-[#E4DFD4] hover:bg-[#ECE8DE]'
    }`,

  officeSection: 'pt-3 border-t-2 border-[#E4DFD4] space-y-3.5',
  officeBadgeRow: 'flex justify-center',
  officeBadge:
    'inline-block px-5 py-1 rounded-md bg-[#13223D] text-[#FFFFFF] text-xs font-display font-semibold tracking-wide',

  officeSubCard:
    'p-3.5 rounded-lg bg-[#FAF8F4] border border-[#E4DFD4] space-y-3',
  officeSubCardLg:
    'p-4 rounded-lg border border-[#E4DFD4] bg-[#FAF8F4] space-y-3',
  officeSubHeader: 'flex flex-wrap items-center justify-between gap-2',
  officeSubTitle: 'text-xs font-semibold text-[#2B3A52]',
  officeTenureTitle: 'text-xs font-semibold text-[#101B2E]',
  computedTenure: 'text-[11px] font-mono text-[#13223D] mt-0.5 tabular-nums',

  segmentSwitch:
    'flex items-center gap-1 p-0.5 bg-white border border-[#E4DFD4] rounded-md',
  segmentBtnNavy: (active: boolean) =>
    `px-2.5 py-1 text-xs font-medium rounded ${
      active ? 'bg-[#13223D] text-[#FFFFFF]' : 'text-[#475871]'
    }`,
  segmentBtnGold: (active: boolean) =>
    `px-2.5 py-1 text-xs font-medium rounded ${
      active ? 'bg-[#9A701C] text-[#FFFFFF]' : 'text-[#475871]'
    }`,

  officeGridThree: 'grid grid-cols-1 sm:grid-cols-3 gap-3',
  officeGridTwo: 'grid grid-cols-1 sm:grid-cols-2 gap-3',
  officeInput:
    'w-full px-3 py-2 text-sm border border-[#E4DFD4] rounded-lg bg-white text-[#101B2E]',
  officeInputMono:
    'w-full px-3 py-2 text-sm border border-[#E4DFD4] rounded-lg bg-white text-[#101B2E] font-mono',

  historySection: 'pt-2 border-t border-[#E4DFD4] space-y-2',
  historyHeader: 'flex items-center justify-between',
  historyTitle: 'text-xs font-medium text-[#2B3A52]',
  addTermBtn:
    'inline-flex items-center gap-1 text-xs font-medium text-[#13223D] hover:underline',
  addTermIcon: 'w-3.5 h-3.5',
  addTermForm: 'p-3 bg-white border border-[#E4DFD4] rounded-lg space-y-2.5',
  addTermGridThree: 'grid grid-cols-1 sm:grid-cols-3 gap-2',
  addTermGridTwo: 'grid grid-cols-1 sm:grid-cols-2 gap-2',
  addTermInput: 'px-2.5 py-1.5 text-xs border border-[#E4DFD4] rounded-md',
  addTermInputMono:
    'px-2.5 py-1.5 text-xs border border-[#E4DFD4] rounded-md font-mono',
  addTermActions: 'flex justify-end gap-2',
  addTermCancelBtn:
    'px-2.5 py-1 text-xs border border-[#E4DFD4] rounded text-[#475871]',
  addTermSaveBtn:
    'px-3 py-1 text-xs rounded bg-[#13223D] text-[#FFFFFF] font-medium',

  historyList: 'space-y-1.5',
  historyItem:
    'flex items-center justify-between gap-2 px-3 py-2 bg-white border border-[#E4DFD4] rounded-md text-xs',
  historyPos: 'font-semibold text-[#101B2E]',
  historySpan: 'font-mono text-[#475871] tabular-nums',
  historyReplaced: 'text-[#9A701C] ml-1.5',
  historyRemoveBtn: 'p-1 text-[#6B87A6] hover:text-[#B4433A]',

  statusCard: 'p-3.5 rounded-lg border border-[#E4DFD4] bg-white space-y-3',
  statusHeader: 'flex items-center justify-between',
  statusSegmentSwitch: 'flex items-center gap-1 p-0.5 bg-[#ECE8DE] rounded-md',
  statusBtnActive: (active: boolean) =>
    `px-3 py-1 text-xs font-medium rounded ${
      active ? 'bg-[#13223D] text-[#FFFFFF]' : 'text-[#475871]'
    }`,
  statusBtnInactive: (active: boolean) =>
    `px-3 py-1 text-xs font-medium rounded ${
      active ? 'bg-[#9A701C] text-[#FFFFFF]' : 'text-[#475871]'
    }`,
  inactiveGrid: 'grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1',
  inactiveSelect: 'w-full px-3 py-2 text-sm border border-[#E4DFD4] rounded-lg bg-white',
  inactiveInputMono:
    'w-full px-3 py-2 text-sm border border-[#E4DFD4] rounded-lg font-mono',
  inactiveNotesCol: 'sm:col-span-2',
  inactiveNotesInput: 'w-full px-3 py-2 text-sm border border-[#E4DFD4] rounded-lg',

  footerRow: 'flex justify-end gap-3 pt-3 border-t border-[#E4DFD4]',
  cancelBtn:
    'px-4 py-2 rounded-lg border border-[#E4DFD4] bg-white text-sm font-medium text-[#2B3A52] hover:bg-[#ECE8DE]',
  submitBtn:
    'px-5 py-2 rounded-lg bg-[#13223D] text-[#FFFFFF] text-sm font-medium hover:bg-[#1B2D4F]',
} as const;
