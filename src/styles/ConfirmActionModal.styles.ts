export type ConfirmActionTone = 'danger' | 'warning' | 'navy';

export const confirmActionModalStyles = {
  backdrop:
    'fixed inset-0 z-[70] bg-[#0B172C]/65 backdrop-blur-xs flex items-center justify-center p-4',
  dialog:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-2xl max-w-md w-full shadow-2xl overflow-hidden',
  body: 'p-6 space-y-4',
  headerRow: 'flex items-start gap-3.5',
  iconWrap: (tone: ConfirmActionTone) =>
    `w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
      tone === 'danger'
        ? 'bg-[#FCECEC] border-[#F3C5C2] text-[#B4433A]'
        : tone === 'warning'
          ? 'bg-[#FAF3E0] border-[#E8C97A]/70 text-[#9A701C]'
          : 'bg-[#EBF0F7] border-[#D0DCEF] text-[#13223D]'
    }`,
  icon: 'w-5 h-5',
  textWrap: 'min-w-0 flex-1',
  title: 'font-display font-bold text-base text-[#101B2E] leading-snug',
  message: 'text-sm text-[#475871] leading-relaxed mt-1',
  itemBox:
    'px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E4DFD4] text-xs font-semibold text-[#101B2E] break-words',
  detailNote: 'text-xs text-[#5E708A] leading-relaxed',
  footer:
    'px-6 py-3.5 bg-[#FAF8F4] border-t border-[#EDE9DF] flex items-center justify-end gap-2.5',
  cancelBtn:
    'px-4 py-2 rounded-lg border border-[#E4DFD4] bg-[#FFFFFF] text-xs font-semibold text-[#475871] hover:bg-[#ECE8DE] hover:text-[#101B2E] transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#13223D]',
  confirmBtn: (tone: ConfirmActionTone) =>
    `inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
      tone === 'danger'
        ? 'bg-[#B4433A] hover:bg-[#96362E] text-[#FFFFFF] focus-visible:ring-[#B4433A]'
        : tone === 'warning'
          ? 'bg-[#C8A24A] hover:bg-[#B08B35] text-[#101B2E] focus-visible:ring-[#9A701C]'
          : 'bg-[#13223D] hover:bg-[#1B2D4F] text-[#FFFFFF] focus-visible:ring-[#13223D]'
    }`,
  confirmIcon: 'w-3.5 h-3.5 shrink-0',
} as const;
