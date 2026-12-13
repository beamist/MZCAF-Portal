export const memberModalStyles = {
  backdrop:
    'fixed inset-0 z-50 bg-[#0B172C]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto',
  dialog:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl max-h-[90vh] flex flex-col',

  // Clean Compact Header
  header:
    'px-6 py-4 bg-[#FAF8F4] border-b border-[#E4DFD4] flex items-start justify-between gap-4 shrink-0',
  headerLeft: 'flex items-center gap-3 min-w-0',
  headerIconBox:
    'w-10 h-10 rounded-xl bg-[#13223D] text-[#E8C97A] flex items-center justify-center shrink-0',
  headerIcon: 'w-5 h-5',
  headerTitleWrap: 'min-w-0',
  headerTitleRow: 'flex flex-wrap items-center gap-2',
  headerTitle: 'font-display font-bold text-lg text-[#101B2E] leading-tight',
  editingBadge:
    'px-2 py-0.5 rounded-md bg-[#FAF3E0] border border-[#E8C97A]/60 text-[11px] font-mono font-semibold text-[#9A701C]',
  headerSub: 'text-xs text-[#5E708A] mt-0.5 truncate',
  closeBtn:
    'p-1.5 rounded-lg text-[#5E708A] hover:bg-[#ECE8DE] hover:text-[#101B2E] transition-colors shrink-0',
  closeIcon: 'w-5 h-5',

  // Segmented Section Tabs
  tabsBar:
    'px-4 sm:px-6 py-2.5 bg-[#FFFFFF] border-b border-[#EDE9DF] shrink-0',
  tabsTrack:
    'grid grid-cols-1 sm:grid-cols-3 gap-1 p-1 bg-[#ECE8DE] rounded-xl',
  tabBtn: (active: boolean) =>
    `inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#13223D] ${
      active
        ? 'bg-[#FFFFFF] text-[#101B2E] shadow-xs'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  tabIcon: (active: boolean, complete?: boolean) =>
    `w-3.5 h-3.5 shrink-0 ${
      complete
        ? 'text-[#1E6B43]'
        : active
          ? 'text-[#9A701C]'
          : 'text-[#6B87A6]'
    }`,
  tabOptionalTag:
    'text-[10px] font-medium text-[#6B87A6] bg-[#FAF8F4] border border-[#E4DFD4] px-1.5 py-0.5 rounded',
  tabRequiredDot: 'text-[#B4433A] font-bold',

  // Scrollable Form Body
  formWrap: 'flex flex-col flex-1 min-h-0',
  formBody: 'p-6 space-y-5 overflow-y-auto flex-1',

  errorBanner:
    'px-3.5 py-2.5 rounded-lg bg-[#FCECEC] border border-[#E5B8B4] text-xs font-medium text-[#B4433A]',
  optionalNotice:
    'px-3.5 py-2.5 rounded-lg bg-[#F4F7FA] border border-[#D8E1EC] text-xs text-[#2C4E78] flex flex-wrap items-center justify-between gap-2',
  optionalNoticeTitle: 'font-semibold text-[#101B2E]',

  sectionCard:
    'p-4 sm:p-5 rounded-xl bg-[#FAF8F4]/75 border border-[#E4DFD4] space-y-4',
  sectionHeader:
    'flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#EDE9DF]',
  sectionTitle: 'font-display font-semibold text-sm text-[#101B2E]',
  sectionHint: 'text-[11px] text-[#5E708A]',

  gridTwo: 'grid grid-cols-1 sm:grid-cols-2 gap-3.5',
  gridThree: 'grid grid-cols-1 sm:grid-cols-3 gap-3.5',
  fieldLabelRow: 'flex items-center justify-between gap-2 mb-1.5',
  fieldLabelInline: 'block text-xs font-medium text-[#2B3A52]',
  fieldQuickFillBtn:
    'text-[11px] font-medium text-[#2C4E78] hover:underline whitespace-nowrap',
  fieldLabel: 'block text-xs font-medium text-[#2B3A52] mb-1.5',
  inputBase:
    'w-full px-3 py-2 text-sm border border-[#E4DFD4] rounded-lg bg-[#FFFFFF] text-[#101B2E] placeholder:text-[#8A99AD] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  inputMono:
    'w-full px-3 py-2 text-sm border border-[#E4DFD4] rounded-lg bg-[#FFFFFF] text-[#101B2E] font-mono focus:outline-none focus:ring-2 focus:ring-[#13223D]',

  // Segmented Toggles (Sex, Family Mode, Term Status, Activity Status)
  segmentSwitch:
    'grid grid-cols-2 gap-1 p-1 bg-[#ECE8DE] rounded-lg',
  segmentSwitchInline:
    'inline-flex items-center gap-1 p-0.5 bg-[#ECE8DE] rounded-lg',
  segmentBtnNavy: (active: boolean) =>
    `px-3 py-1.5 text-xs font-medium rounded-md transition-colors text-center whitespace-nowrap ${
      active
        ? 'bg-[#13223D] text-[#FFFFFF] shadow-xs'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  segmentBtnWhite: (active: boolean) =>
    `px-3 py-1.5 text-xs font-medium rounded-md transition-colors text-center whitespace-nowrap ${
      active
        ? 'bg-[#FFFFFF] text-[#101B2E] shadow-xs'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  segmentBtnGold: (active: boolean) =>
    `px-3 py-1.5 text-xs font-medium rounded-md transition-colors text-center whitespace-nowrap ${
      active
        ? 'bg-[#9A701C] text-[#FFFFFF] shadow-xs'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,

  // Ministry Interests
  interestsSection: 'space-y-2 pt-1',
  interestsTagRow: 'flex flex-wrap gap-1.5 pt-0.5',
  interestTagBtn: (selected: boolean) =>
    `px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
      selected
        ? 'bg-[#13223D] text-[#FFFFFF] border-[#13223D]'
        : 'bg-[#FFFFFF] text-[#475871] border-[#E4DFD4] hover:bg-[#ECE8DE]'
    }`,

  // Tenure & Service History
  computedTenure:
    'text-[11px] font-mono font-medium text-[#2C4E78] mt-0.5 tabular-nums',
  historySection: 'pt-3 border-t border-[#EDE9DF] space-y-2.5',
  historyHeader: 'flex items-center justify-between gap-2',
  historyTitle: 'text-xs font-semibold text-[#2B3A52]',
  addTermBtn:
    'inline-flex items-center gap-1 text-xs font-semibold text-[#2C4E78] hover:underline whitespace-nowrap',
  addTermIcon: 'w-3.5 h-3.5',
  addTermForm: 'p-3.5 bg-[#FFFFFF] border border-[#E4DFD4] rounded-lg space-y-2.5',
  addTermGridThree: 'grid grid-cols-1 sm:grid-cols-3 gap-2.5',
  addTermGridTwo: 'grid grid-cols-1 sm:grid-cols-2 gap-2.5',
  addTermInput:
    'w-full px-2.5 py-1.5 text-xs border border-[#E4DFD4] rounded-md bg-[#FFFFFF] text-[#101B2E]',
  addTermInputMono:
    'w-full px-2.5 py-1.5 text-xs border border-[#E4DFD4] rounded-md bg-[#FFFFFF] text-[#101B2E] font-mono',
  addTermActions: 'flex justify-end gap-2 pt-1',
  addTermCancelBtn:
    'px-3 py-1 text-xs font-medium border border-[#E4DFD4] rounded-md text-[#475871] hover:bg-[#FAF8F4]',
  addTermSaveBtn:
    'px-3 py-1 text-xs font-semibold rounded-md bg-[#13223D] text-[#FFFFFF] hover:bg-[#1B2D4F]',
  historyList: 'space-y-1.5',
  historyItem:
    'flex items-center justify-between gap-2 px-3 py-2 bg-[#FFFFFF] border border-[#E4DFD4] rounded-lg text-xs',
  historyPos: 'font-semibold text-[#101B2E]',
  historySpan: 'font-mono text-[#475871] tabular-nums',
  historyReplaced: 'text-[#9A701C] ml-1.5',
  historyRemoveBtn: 'p-1 text-[#6B87A6] hover:text-[#B4433A]',

  // Activity Status Card
  statusCard:
    'p-4 sm:p-5 rounded-xl border border-[#E4DFD4] bg-[#FFFFFF] space-y-3.5',
  statusHeader: 'flex flex-wrap items-center justify-between gap-2',
  statusBtnActive: (active: boolean) =>
    `px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
      active ? 'bg-[#1E6B43] text-[#FFFFFF]' : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  statusBtnInactive: (active: boolean) =>
    `px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
      active ? 'bg-[#9A701C] text-[#FFFFFF]' : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  inactiveGrid: 'grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[#EDE9DF]',
  inactiveNotesCol: 'sm:col-span-2',

  // Pinned Footer
  footerBar:
    'px-6 py-3.5 bg-[#FAF8F4] border-t border-[#E4DFD4] flex flex-wrap items-center justify-between gap-3 shrink-0',
  footerNavGroup: 'flex items-center gap-2',
  stepNavBtn:
    'inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#E4DFD4] bg-[#FFFFFF] text-xs font-medium text-[#2B3A52] hover:bg-[#ECE8DE] transition-colors whitespace-nowrap',
  stepNavIcon: 'w-3.5 h-3.5',
  footerPrimaryGroup: 'flex flex-wrap items-center gap-2.5 ml-auto',
  footerRequirementHint: 'text-[11px] font-medium text-[#9A701C]',
  cancelBtn:
    'px-4 py-2 rounded-lg border border-[#E4DFD4] bg-[#FFFFFF] text-xs sm:text-sm font-medium text-[#2B3A52] hover:bg-[#ECE8DE] transition-colors whitespace-nowrap',
  submitBtn: (enabled: boolean) =>
    `px-5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shadow-xs ${
      enabled
        ? 'bg-[#13223D] text-[#FFFFFF] hover:bg-[#1B2D4F]'
        : 'bg-[#D6D9DF] text-[#5E708A] cursor-not-allowed shadow-none'
    }`,
} as const;
