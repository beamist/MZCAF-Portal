import type { CSSProperties } from 'react';

export const churchMastheadStyles = {
  container: (isForm: boolean) =>
    `flex items-center justify-between gap-3 sm:gap-5 ${
      isForm ? 'w-full' : 'max-w-[1440px] mx-auto w-full'
    }`,
  leftLogo: (isForm: boolean) =>
    isForm
      ? 'w-14 h-12 sm:w-16 sm:h-13 shrink-0'
      : 'w-12 h-10 sm:w-16 sm:h-13 shrink-0',
  centerBlock: 'min-w-0 flex-1 text-center',
  title: (isForm: boolean) =>
    `font-bold uppercase tracking-wide leading-tight ${
      isForm
        ? 'text-sm sm:text-lg text-[#101B2E]'
        : 'text-sm sm:text-lg lg:text-[21px] text-[#101B2E]'
    }`,
  subtitle: (isForm: boolean) =>
    `font-semibold uppercase tracking-[0.06em] mt-1 ${
      isForm
        ? 'text-[10px] sm:text-xs text-[#2B3A52]'
        : 'text-[10px] sm:text-xs text-[#2B3A52]'
    }`,
  rightLogo: (isForm: boolean) =>
    isForm
      ? 'w-12 h-12 sm:w-14 sm:h-14 shrink-0 hidden xs:block sm:block'
      : 'w-11 h-11 sm:w-13 sm:h-13 shrink-0 hidden sm:block',
  serifFont: {
    fontFamily: "Georgia, 'Times New Roman', serif",
  } as CSSProperties,
} as const;
