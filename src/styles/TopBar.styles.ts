export const topBarStyles = {
  header:
    'sticky top-0 z-30 h-16 bg-[#FFFFFF]/95 backdrop-blur-xs border-b border-[#E4DFD4] px-4 sm:px-6 flex items-center justify-between gap-4',
  leftGroup: 'flex items-center gap-3 min-w-0',
  mobileMenuButton:
    'lg:hidden p-2 -ml-2 rounded-lg text-[#475871] hover:bg-[#ECE8DE] hover:text-[#101B2E]',
  mobileMenuIcon: 'w-5 h-5',
  breadcrumbGroup: 'flex items-center gap-2.5 text-sm min-w-0',
  breadcrumbLogo: 'w-7 h-6 hidden sm:block shrink-0',
  adminLabel: 'hidden sm:inline text-[#6B7B93] whitespace-nowrap',
  separator: 'hidden sm:inline text-[#C8A24A]',
  sectionTitle: 'font-display font-semibold text-[#101B2E] text-sm sm:text-base truncate',
  actionsGroup: 'flex items-center gap-2.5 shrink-0',
  remindersButton:
    'relative inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E4DFD4] bg-[#FFFFFF] text-xs sm:text-sm font-medium text-[#2B3A52] hover:bg-[#ECE8DE] hover:text-[#101B2E] transition-colors whitespace-nowrap shrink-0',
  remindersIcon: 'w-4 h-4 text-[#9A701C]',
  remindersLabel: 'hidden sm:inline',
  remindersCount: 'font-mono text-xs font-semibold text-[#9A701C] tabular-nums',
  registerButton:
    'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#13223D] text-[#FFFFFF] text-xs sm:text-sm font-medium hover:bg-[#1B2D4F] transition-colors whitespace-nowrap shrink-0 shadow-xs',
  registerIcon: 'w-4 h-4 text-[#E8C97A]',
  signOutButton:
    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4DFD4] bg-[#FAF8F4] text-xs sm:text-sm font-medium text-[#475871] hover:bg-[#FCECEC] hover:text-[#B4433A] hover:border-[#F3C5C2] transition-colors whitespace-nowrap shrink-0',
  signOutIcon: 'w-4 h-4',
  signOutLabel: 'hidden md:inline',
} as const;
