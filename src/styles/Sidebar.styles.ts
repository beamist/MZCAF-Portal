export const sidebarStyles = {
  container:
    'flex h-full flex-col bg-[#13223D] border-r border-[#1F355C] text-[#FFFFFF]',
  brandHeader:
    'flex items-center justify-between gap-2 px-3.5 py-4 min-h-[76px] border-b border-[#1F355C] shrink-0',
  brandIdentity: 'flex items-center gap-2.5 min-w-0 flex-1',
  brandLogo: 'w-14 h-11 shrink-0',
  brandTextWrap: 'min-w-0 flex-1 text-center',
  brandTitle:
    'font-display font-bold text-[13.5px] leading-[1.22] tracking-tight text-[#F3F4F6] line-clamp-2 block',
  closeMobileButton:
    'lg:hidden p-1.5 rounded-md text-[#9BB0CE] hover:text-[#FFFFFF] hover:bg-[#1E345B] shrink-0',
  closeMobileIcon: 'w-5 h-5',
  nav: 'flex-1 px-3 py-4 space-y-1 overflow-y-auto',
  navButton: (isActive: boolean) =>
    `w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-[#1F355E] text-[#FFFFFF] border-l-2 border-[#C8A24A] shadow-xs'
        : 'text-[#C8D4E6] hover:text-[#FFFFFF] hover:bg-[#1A2E52]'
    }`,
  navItemLeft: 'flex items-center gap-3 min-w-0',
  navIcon: (isActive: boolean) =>
    `w-4 h-4 shrink-0 ${isActive ? 'text-[#E8C97A]' : 'text-[#839EC2]'}`,
  navLabel: 'truncate',
  navBadge: (isActive: boolean) =>
    `font-mono text-xs tabular-nums ml-2 px-1.5 py-0.5 rounded ${
      isActive ? 'bg-[#C8A24A]/20 text-[#E8C97A]' : 'text-[#E8C97A]'
    }`,
  footer: 'px-5 py-4 border-t border-[#1F355C] bg-[#0E1A30]',
  footerEyebrow:
    'text-[11px] uppercase tracking-wider font-semibold text-[#C8A24A]',
  footerCount:
    'mt-1 text-sm font-semibold text-[#FFFFFF] font-mono tabular-nums',
  footerBreakdown: 'mt-0.5 text-xs text-[#9BB0CE] tabular-nums',
  desktopAside: 'hidden lg:block w-64 shrink-0 h-screen sticky top-0',
  mobileOverlay: 'fixed inset-0 z-50 lg:hidden flex',
  mobileBackdrop: 'fixed inset-0 bg-[#101B2E]/40',
  mobileDrawer: 'relative w-64 max-w-[80vw] h-full z-10',
} as const;
