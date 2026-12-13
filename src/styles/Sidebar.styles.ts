export const sidebarStyles = {
  container:
    'flex h-full flex-col bg-[#13223D] border-r border-[#1F355C] text-[#FFFFFF] select-none',

  // Flush 64px Header matching TopBar height
  brandHeader:
    'h-16 flex items-center justify-between gap-2.5 px-4 border-b border-[#1F355C] shrink-0',
  brandIdentity: 'flex items-center gap-2.5 min-w-0 flex-1',
  brandLogo: 'w-11 h-9 shrink-0 block',
  brandTextWrap: 'min-w-0 flex-1 text-left',
  brandTitle:
    'font-display font-bold text-[13px] leading-[1.22] tracking-tight text-[#F3F4F6] line-clamp-2 block',
  closeMobileButton:
    'lg:hidden p-1.5 rounded-md text-[#9BB0CE] hover:text-[#FFFFFF] hover:bg-[#1E345B] shrink-0',
  closeMobileIcon: 'w-5 h-5',

  // Compact Grouped Navigation (no visible scrollbar)
  nav: 'no-scrollbar flex-1 px-3 py-2.5 space-y-2.5 overflow-y-auto',
  navGroup: 'space-y-0.5',
  navGroupDivider: 'pt-2.5 border-t border-[#1F355C]',
  navGroupLabel:
    'px-3 pb-1 text-[11px] font-medium tracking-[0.02em] text-[#7F98BD]',
  navList: 'space-y-0.5',

  navButton: (isActive: boolean) =>
    `group w-full flex items-center justify-between px-3 py-[7px] rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C97A]/60 ${
      isActive
        ? 'bg-[#1F355E] text-[#FFFFFF] border-l-2 border-[#C8A24A] shadow-xs'
        : 'text-[#C8D4E6] hover:text-[#FFFFFF] hover:bg-[#1A2E52]'
    }`,
  navItemLeft: 'flex items-center gap-3 min-w-0',
  navIcon: (isActive: boolean) =>
    `w-4 h-4 shrink-0 transition-colors ${
      isActive
        ? 'text-[#E8C97A]'
        : 'text-[#839EC2] group-hover:text-[#C8D4E6]'
    }`,
  navLabel: 'truncate',
  navCount: (isActive: boolean) =>
    `font-mono text-xs tabular-nums ml-2 shrink-0 ${
      isActive ? 'text-[#E8C97A] font-semibold' : 'text-[#E8C97A]/90'
    }`,

  // Original Dark Navy Footer
  footerWrap: 'px-4 py-3 border-t border-[#1F355C] bg-[#0E1A30] shrink-0',
  footerTopRow: 'flex items-baseline justify-between gap-2',
  footerEyebrow: 'text-[11px] font-semibold text-[#C8A24A]',
  footerCount:
    'text-xs font-semibold text-[#FFFFFF] font-mono tabular-nums',
  footerBreakdown: 'mt-0.5 text-[11px] text-[#9BB0CE] tabular-nums',

  // Layout Containers
  desktopAside: 'hidden lg:block w-64 shrink-0 h-screen sticky top-0',
  mobileOverlay: 'fixed inset-0 z-50 lg:hidden flex',
  mobileBackdrop: 'fixed inset-0 bg-[#101B2E]/40',
  mobileDrawer: 'relative w-64 max-w-[80vw] h-full z-10',
} as const;
