export const settingsViewStyles = {
  form: 'space-y-6 pb-8',

  headerCard:
    'relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0B172C] via-[#13223D] to-[#1A2E52] border border-[#1E3356] px-6 py-6 sm:px-7 text-white shadow-[0_8px_24px_-6px_rgba(11,23,44,0.28)]',
  headerTopAccent:
    'absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#C8A24A] via-[#E8C97A]/60 to-transparent pointer-events-none',
  headerInner:
    'relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5',
  headerLead: 'min-w-0 max-w-2xl',
  headerKicker: 'text-xs font-semibold tracking-wide text-[#E8C97A]',
  headerTitle:
    'mt-1 font-display font-bold text-xl sm:text-2xl text-white tracking-tight text-balance',
  headerSubtitle: 'mt-1.5 text-xs sm:text-sm text-[#CBD5E1] leading-relaxed',
  headerActions: 'flex flex-wrap items-center gap-2.5 shrink-0',
  discardBtn:
    'inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/25 bg-white/10 text-xs font-semibold text-white hover:bg-white/18 transition-colors duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C97A]',
  discardIcon: 'w-3.5 h-3.5 text-[#E2E8F0]',
  saveBtn: (isDirty: boolean) =>
    `inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C97A] ${
      isDirty
        ? 'bg-[#C8A24A] hover:bg-[#D8B45E] text-[#0F1B31] shadow-sm cursor-pointer'
        : 'bg-white/12 text-[#CBD5E1] border border-white/15 cursor-default'
    }`,
  saveIcon: (isDirty: boolean) =>
    `w-4 h-4 ${isDirty ? 'text-[#0F1B31]' : 'text-[#E8C97A]/70'}`,

  workspaceGrid: 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start',
  asideColumn: 'lg:col-span-4 lg:sticky lg:top-6 space-y-5',

  identityCard:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-2xl overflow-hidden shadow-[0_4px_18px_-6px_rgba(16,27,46,0.08)]',
  identityHeader:
    'relative overflow-hidden bg-gradient-to-br from-[#0B172C] via-[#13223D] to-[#1A2F54] px-5 py-5 text-white space-y-3 border-b border-[#1F355C]',
  identityHeaderSheen:
    'absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#C8A24A]/90 via-[#E8C97A]/45 to-transparent pointer-events-none',
  identityBrandRow: 'relative z-10 flex items-center gap-3.5',
  identityLogo: 'w-12 h-10 shrink-0',
  identityTitleWrap: 'min-w-0',
  identityKicker: 'text-[11px] font-semibold tracking-wide text-[#E8C97A]',
  identityChurchName:
    'font-display font-bold text-sm text-white leading-snug line-clamp-2 mt-0.5',
  identityDenomination:
    'relative z-10 text-xs text-[#B8C7DE] leading-relaxed border-t border-white/10 pt-2.5',
  detailsList: 'divide-y divide-[#EDE9DF] text-xs',
  detailsRow: 'px-5 py-3 flex items-center justify-between gap-3',
  detailsLabel: 'text-[#5E708A]',
  detailsValueDark: 'font-semibold text-[#101B2E] truncate text-right',
  detailsValueNavy: 'font-semibold text-[#13223D] truncate text-right',
  detailsValueBlue: 'font-semibold text-[#2C4E78] text-right',
  detailsValueGold: 'font-mono font-semibold text-[#9A701C] tabular-nums text-right',
  detailsValueMono: 'font-mono font-semibold text-[#101B2E] tabular-nums text-right',
  birthdayStatusText: (enabled: boolean) =>
    `font-semibold ${enabled ? 'text-[#1E6B43]' : 'text-[#5E708A]'}`,
  contactBox:
    'px-5 py-4 border-t border-[#EDE9DF] bg-[#FAF8F4] space-y-2 text-xs text-[#475871]',
  addressRow: 'flex items-start gap-2.5',
  addressIcon: 'w-3.5 h-3.5 text-[#9A701C] mt-0.5 shrink-0',
  addressText: 'leading-snug',
  contactRow: 'flex items-center gap-2.5',
  contactIcon: 'w-3.5 h-3.5 text-[#2C4E78] shrink-0',
  contactPhoneText: 'font-mono tabular-nums',
  contactEmailText: 'truncate',

  asideNavCard:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-2xl overflow-hidden shadow-[0_2px_12px_-6px_rgba(16,27,46,0.06)]',
  asideNavHeader:
    'px-5 py-3.5 border-b border-[#EDE9DF] bg-[#FAF8F4]',
  asideNavTitle: 'font-display font-semibold text-xs text-[#101B2E]',
  asideNavList: 'divide-y divide-[#EDE9DF]',
  asideNavBtn:
    'group w-full px-5 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAF8F4] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#13223D]',
  asideNavLeft: 'flex items-center gap-3 min-w-0',
  asideNavNum:
    'font-mono text-xs font-semibold text-[#9A701C] tabular-nums shrink-0',
  asideNavLabel:
    'text-xs font-medium text-[#2B3A52] group-hover:text-[#101B2E] truncate',
  asideNavArrow:
    'w-3.5 h-3.5 text-[#8A9BB2] group-hover:text-[#13223D] group-hover:translate-x-0.5 transition-all duration-150 shrink-0',

  mainColumn: 'lg:col-span-8 space-y-6',

  sectionCard:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-2xl overflow-hidden shadow-[0_4px_16px_-6px_rgba(16,27,46,0.07)]',
  sectionHeader:
    'px-6 py-4 border-b border-[#EDE9DF] bg-gradient-to-r from-[#FAF8F4] to-[#FFFFFF] flex items-center gap-3.5',
  sectionHeaderBetween:
    'px-6 py-4 border-b border-[#EDE9DF] bg-gradient-to-r from-[#FAF8F4] to-[#FFFFFF] flex flex-wrap items-center justify-between gap-3',
  sectionHeaderLeft: 'flex items-center gap-3.5 min-w-0',
  sectionIconBoxNavy:
    'w-10 h-10 rounded-xl bg-[#13223D] text-[#E8C97A] shadow-xs flex items-center justify-center shrink-0',
  sectionIconBoxBlue:
    'w-10 h-10 rounded-xl bg-[#2C4E78] text-[#FFFFFF] shadow-xs flex items-center justify-center shrink-0',
  sectionIconBoxGold:
    'w-10 h-10 rounded-xl bg-gradient-to-br from-[#B88B2E] to-[#9A701C] text-[#FFFFFF] shadow-xs flex items-center justify-center shrink-0',
  sectionIconBoxEmerald:
    'w-10 h-10 rounded-xl bg-[#1E6B43] text-[#FFFFFF] shadow-xs flex items-center justify-center shrink-0',
  sectionIcon: 'w-[18px] h-[18px]',
  sectionTitle: 'font-display font-bold text-base text-[#101B2E]',
  sectionSubtitle: 'text-xs text-[#5E708A] mt-0.5',
  adminUsernameHighlight: 'font-mono font-semibold text-[#13223D]',

  sectionBody: 'p-6 space-y-5',
  sectionBodySimple: 'p-6',
  subGroupHeader: 'pt-2 border-t border-[#EDE9DF]',
  subGroupTitle: 'font-display font-semibold text-xs text-[#2B3A52] mb-3.5',
  fieldsGrid: 'grid grid-cols-1 sm:grid-cols-2 gap-4',
  fieldFull: 'sm:col-span-2',
  label: 'block text-xs font-semibold text-[#2B3A52] mb-1.5',
  labelSpaced: 'block text-xs font-semibold text-[#2B3A52] mb-2',
  input:
    'w-full px-3.5 py-2.5 text-sm border border-[#DED8CB] rounded-xl bg-[#FAF8F4]/50 text-[#101B2E] placeholder:text-[#8A9BB2] hover:border-[#C2B9A7] focus:bg-white focus:border-[#13223D] focus:outline-none focus:ring-2 focus:ring-[#13223D]/15 transition-colors duration-150',
  inputMono:
    'w-full px-3.5 py-2.5 text-sm border border-[#DED8CB] rounded-xl bg-[#FAF8F4]/50 text-[#101B2E] font-mono tabular-nums placeholder:text-[#8A9BB2] hover:border-[#C2B9A7] focus:bg-white focus:border-[#13223D] focus:outline-none focus:ring-2 focus:ring-[#13223D]/15 transition-colors duration-150',
  fieldHint: 'text-xs text-[#5E708A] mt-1.5 leading-snug',

  modeGrid: 'grid grid-cols-1 sm:grid-cols-2 gap-3',
  modeCardBtn: (isActive: boolean) =>
    `group flex items-start gap-3 p-4 rounded-xl border text-left transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#13223D] ${
      isActive
        ? 'bg-[#EEF3FA] border-[#13223D] shadow-[0_2px_10px_-3px_rgba(19,34,61,0.14)]'
        : 'bg-[#FAF8F4]/70 border-[#E4DFD4] hover:bg-[#FAF8F4] hover:border-[#C2B9A7]'
    }`,
  modeCardIconBox: (isActive: boolean) =>
    `w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-150 ${
      isActive
        ? 'bg-[#13223D] text-[#E8C97A]'
        : 'bg-[#ECE8DE] text-[#475871] group-hover:text-[#101B2E]'
    }`,
  modeCardIcon: 'w-4 h-4',
  modeCardTitle: (isActive: boolean) =>
    `text-sm font-semibold ${isActive ? 'text-[#101B2E]' : 'text-[#2B3A52]'}`,
  modeCardDesc: 'text-xs text-[#5E708A] mt-0.5 leading-snug',

  switchCard: (enabled: boolean) =>
    `flex items-center justify-between gap-4 p-4 rounded-xl border transition-colors duration-150 ${
      enabled
        ? 'bg-[#FAF8F4] border-[#D8C18B]'
        : 'bg-[#FAF8F4]/60 border-[#E4DFD4]'
    }`,
  switchInfo: 'min-w-0',
  switchTitle: 'text-sm font-semibold text-[#101B2E]',
  switchSubtitle: 'text-xs text-[#5E708A] mt-1 leading-relaxed',
  switchStateLabel: (enabled: boolean) =>
    `mt-1.5 text-xs font-semibold ${
      enabled ? 'text-[#1E6B43]' : 'text-[#5E708A]'
    }`,
  switchBtn: (enabled: boolean) =>
    `relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#13223D] focus-visible:ring-offset-2 ${
      enabled ? 'bg-[#13223D]' : 'bg-[#CFC8B9]'
    }`,
  switchKnob: (enabled: boolean) =>
    `pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform duration-150 ${
      enabled ? 'translate-x-5' : 'translate-x-0'
    }`,

  signOutBtn:
    'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E4DFD4] bg-white text-xs font-semibold text-[#B4433A] hover:bg-[#FCECEC] hover:border-[#F0B8B4] transition-colors duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B4433A]',
  signOutIcon: 'w-3.5 h-3.5',
  envBanner:
    'rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] p-4 text-xs text-[#475871] leading-relaxed',
  envCode: 'font-mono font-semibold text-[#101B2E]',
  pwSection: 'space-y-4',
  pwDescription: 'text-xs text-[#475871] leading-relaxed',
  pwErrorBanner:
    'flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FCECEC] border border-[#F3C5C2] text-xs font-medium text-[#B4433A]',
  pwSuccessBanner:
    'flex items-start gap-2.5 p-3.5 rounded-xl bg-[#E9F5EE] border border-[#BDE0CB] text-xs font-medium text-[#1E6B43]',
  pwBannerIcon: 'w-4 h-4 shrink-0 mt-0.5',
  pwGrid: 'grid grid-cols-1 sm:grid-cols-3 gap-4',
  pwInputWrap: 'relative',
  pwInput:
    'w-full pl-3.5 pr-10 py-2.5 text-sm border border-[#DED8CB] rounded-xl bg-[#FAF8F4]/50 text-[#101B2E] placeholder:text-[#8A9BB2] hover:border-[#C2B9A7] focus:outline-none focus:ring-2 focus:ring-[#13223D]/15 focus:border-[#13223D] focus:bg-white transition-colors duration-150',
  pwToggleBtn:
    'absolute inset-y-0 right-0 px-3 flex items-center text-[#5E708A] hover:text-[#101B2E] focus:outline-none focus-visible:text-[#13223D]',
  pwToggleIcon: 'w-4 h-4',
  pwFooter:
    'pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-[#EDE9DF]',
  pwRuleHint: 'text-xs text-[#5E708A]',
  pwSubmitBtn:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#13223D] text-white text-xs font-semibold hover:bg-[#1B2D4F] transition-colors duration-150 disabled:opacity-50 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#13223D]',
  pwSubmitIcon: 'w-3.5 h-3.5 text-[#E8C97A]',

  dirtyToastBar:
    'sticky bottom-4 z-20 rounded-2xl bg-[#13223D] border border-[#2A426E] text-white px-5 py-3.5 shadow-[0_12px_30px_-8px_rgba(11,23,44,0.45)] flex flex-wrap items-center justify-between gap-3',
  dirtyToastText: 'text-xs sm:text-sm font-medium text-[#E2E8F0]',
  dirtyToastActions: 'flex items-center gap-2.5 shrink-0',
  dirtyDiscardBtn:
    'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/25 bg-white/10 text-xs font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap',
  dirtySaveBtn:
    'inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C8A24A] hover:bg-[#D8B45E] text-[#0F1B31] text-xs font-semibold transition-colors whitespace-nowrap',
} as const;
