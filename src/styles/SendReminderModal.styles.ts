export const sendReminderModalStyles = {
  overlay: 'fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6',
  backdrop: 'fixed inset-0 bg-[#101B2E]/55 backdrop-blur-[2px]',
  panel:
    'relative z-10 w-full max-w-xl max-h-[90vh] bg-[#FAF8F4] rounded-2xl border border-[#E4DFD4] shadow-[0_24px_60px_-15px_rgba(11,23,44,0.45)] flex flex-col overflow-hidden',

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
  headerTitle: 'font-display font-bold text-lg text-white leading-tight truncate',
  headerSub: 'text-xs text-[#CBD5E1] mt-0.5 truncate',
  closeBtn:
    'p-2 rounded-xl text-[#CBD5E1] hover:text-white hover:bg-white/12 transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C97A]',
  closeIcon: 'w-5 h-5',

  body: 'flex-1 overflow-y-auto p-6 space-y-4',

  recipientCard:
    'bg-white border border-[#E4DFD4] rounded-xl p-4 space-y-3',
  recipientTopRow: 'flex flex-wrap items-center justify-between gap-2',
  recipientName: 'font-display font-semibold text-sm text-[#101B2E]',
  recipientMeta: 'text-xs text-[#5E708A] font-mono tabular-nums',

  grid2: 'grid grid-cols-1 sm:grid-cols-2 gap-3',
  label: 'block text-xs font-semibold text-[#2B3A52] mb-1',
  input:
    'w-full px-3 py-2 text-sm border border-[#DED8CB] rounded-xl bg-white text-[#101B2E] placeholder:text-[#8A9BB2] focus:border-[#13223D] focus:outline-none focus:ring-2 focus:ring-[#13223D]/15',
  inputMono:
    'w-full px-3 py-2 text-sm border border-[#DED8CB] rounded-xl bg-white text-[#101B2E] font-mono tabular-nums placeholder:text-[#8A9BB2] focus:border-[#13223D] focus:outline-none focus:ring-2 focus:ring-[#13223D]/15',
  textarea:
    'w-full px-3 py-2.5 text-sm border border-[#DED8CB] rounded-xl bg-white text-[#101B2E] placeholder:text-[#8A9BB2] leading-relaxed focus:border-[#13223D] focus:outline-none focus:ring-2 focus:ring-[#13223D]/15',

  errorBanner:
    'flex items-start gap-2 p-3 rounded-xl bg-[#FCECEC] border border-[#F3C5C2] text-xs font-medium text-[#B4433A]',
  infoBanner:
    'flex items-start gap-2 p-3 rounded-xl bg-[#FAF3E0] border border-[#E4D19E] text-xs text-[#6B4E12] leading-relaxed',
  bannerIcon: 'w-4 h-4 shrink-0 mt-0.5',

  channelsSection: 'space-y-2.5 pt-1',
  channelsTitle: 'font-display font-semibold text-xs text-[#2B3A52]',
  channelsGrid: 'grid grid-cols-1 sm:grid-cols-2 gap-2.5',

  primaryEmailBtn:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#13223D] hover:bg-[#1B2D4F] text-white text-xs font-semibold transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap',
  goldCopyBtn:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#C8A24A] hover:bg-[#D8B45E] text-[#0F1B31] text-xs font-semibold transition-colors whitespace-nowrap',
  channelLinkBtn:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#DED8CB] bg-white hover:bg-[#ECE8DE] text-xs font-semibold text-[#13223D] transition-colors whitespace-nowrap',
  channelLinkDisabled:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#EDE9DF] bg-[#FAF8F4] text-xs font-medium text-[#8A9BB2] cursor-not-allowed whitespace-nowrap',
  btnIcon: 'w-4 h-4 shrink-0',

  footer:
    'px-6 py-3.5 bg-white border-t border-[#E4DFD4] flex flex-wrap items-center justify-between gap-3 shrink-0',
  footerHint: 'text-xs text-[#5E708A]',
  footerRight: 'flex items-center gap-2 ml-auto',
  cancelBtn:
    'px-3.5 py-2 rounded-xl border border-[#E4DFD4] bg-white text-xs font-medium text-[#475871] hover:bg-[#FAF8F4] transition-colors whitespace-nowrap',
  markOnlyBtn:
    'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#BDE0CB] bg-[#E9F5EE] hover:bg-[#D7EEDF] text-xs font-semibold text-[#1E6B43] transition-colors whitespace-nowrap',
} as const;
