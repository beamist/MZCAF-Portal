export type PaginationVariant = 'footer' | 'card' | 'compact';

export const paginationBarStyles = {
  container: (variant: PaginationVariant) => {
    if (variant === 'card') {
      return 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#475871]';
    }
    if (variant === 'compact') {
      return 'px-4 py-2.5 border-t border-[#E4DFD4] bg-[#FAF8F4] flex flex-wrap items-center justify-between gap-2 text-xs text-[#475871] shrink-0';
    }
    return 'px-5 py-3 border-t border-[#E4DFD4] bg-[#FAF8F4] flex flex-wrap items-center justify-between gap-2 text-xs text-[#475871]';
  },
  summaryText: 'tabular-nums',
  controlsGroup: 'flex items-center gap-2',
  button: (variant: PaginationVariant) =>
    variant === 'card'
      ? 'px-2.5 py-1 rounded border border-[#E4DFD4] bg-[#FAF8F4] disabled:opacity-40 hover:bg-[#ECE8DE] text-[#101B2E] font-medium transition-colors'
      : 'px-2.5 py-1 rounded border border-[#E4DFD4] bg-white disabled:opacity-40 hover:bg-[#ECE8DE] text-[#101B2E] font-medium transition-colors',
  pageIndicator: 'font-mono tabular-nums',
} as const;
