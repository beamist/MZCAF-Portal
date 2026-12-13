import type { CSSProperties } from 'react';
import { EventCategory } from '../types/church';

export const dashboardViewStyles = {
  page: 'space-y-6',

  heroSection:
    'relative overflow-hidden rounded-2xl bg-[#0B172C] border border-[#1E3356] text-white shadow-sm min-h-[236px] sm:min-h-[268px] flex items-center',
  heroEmblemLayer:
    'absolute inset-y-0 right-2 sm:right-6 lg:right-10 flex items-center justify-end pointer-events-none select-none opacity-40 sm:opacity-55',
  heroEmblemMaskBox:
    'w-56 h-44 sm:w-72 sm:h-56 md:w-80 md:h-64 lg:w-[340px] lg:h-[272px]',
  heroEmblemMaskStyle: {
    maskImage:
      'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.35) 32%, rgba(0,0,0,0.88) 72%, rgba(0,0,0,1) 100%)',
    WebkitMaskImage:
      'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.35) 32%, rgba(0,0,0,0.88) 72%, rgba(0,0,0,1) 100%)',
  } as CSSProperties,
  heroEmblemLogo: 'w-full h-full',
  heroScrim:
    'absolute inset-0 bg-gradient-to-r from-[#0B172C] via-[#0B172C]/75 sm:from-[#0B172C] sm:from-40% sm:via-[#0B172C]/30 sm:via-62% to-transparent pointer-events-none',
  heroTopHighlight:
    'absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#C8A24A]/85 via-[#E8C97A]/50 to-transparent pointer-events-none',
  heroContentWrap: 'relative z-10 w-full px-6 sm:px-9 py-7 sm:py-8',
  heroContentInner: 'max-w-xl',
  heroGreeting: 'text-xs sm:text-sm font-medium text-[#CBD5E1] tracking-wide',
  heroTitle:
    'mt-2 font-display font-bold text-[#E8C97A] text-2xl sm:text-3xl lg:text-[34px] leading-[1.15] tracking-tight drop-shadow-[0_2px_8px_rgba(6,13,26,0.55)] text-balance',
  heroSubtitle:
    'mt-2.5 text-sm sm:text-[15px] text-[#E2E8F0] leading-relaxed tabular-nums',
  heroActions: 'mt-5 flex flex-wrap items-center gap-3',
  heroPrimaryBtn:
    'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C8A24A] hover:bg-[#D8B45E] text-[#0F1B31] text-sm font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0',
  heroPrimaryIcon: 'w-4 h-4 text-[#0F1B31]',
  heroSecondaryBtn:
    'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/18 text-white border border-white/25 text-sm font-semibold backdrop-blur-xs transition-colors whitespace-nowrap shrink-0',
  heroSecondaryIcon: 'w-4 h-4 text-[#E8C97A]',

  filterBar:
    'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl px-5 py-3.5',
  periodLabel: 'text-xs font-medium text-[#5E708A]',
  periodValue: 'text-sm font-semibold text-[#101B2E]',
  filterControls: 'flex flex-wrap items-center gap-3',
  filterField: 'flex items-center gap-2',
  filterFieldLabel: 'text-xs font-medium text-[#475871] whitespace-nowrap',
  filterSelect:
    'px-3 py-1.5 text-sm bg-[#FAF8F4] border border-[#E4DFD4] rounded-lg text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  filterSelectMono:
    'px-3 py-1.5 text-sm bg-[#FAF8F4] border border-[#E4DFD4] rounded-lg text-[#101B2E] font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#13223D]',

  kpiGrid: 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4',
  kpiCardNavy:
    'bg-gradient-to-br from-[#EEF3FA] via-[#E4ECF6] to-[#D8E3F2] border border-[#BDCBDD] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(19,34,61,0.12)] hover:shadow-[0_8px_20px_-4px_rgba(19,34,61,0.18)] hover:border-[#9FB4CE] transition-all duration-200',
  kpiCardBlue:
    'bg-gradient-to-br from-[#ECF4FC] via-[#E1ECFA] to-[#D2E2F5] border border-[#B3CBE6] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(44,78,120,0.12)] hover:shadow-[0_8px_20px_-4px_rgba(44,78,120,0.18)] hover:border-[#93B4DA] transition-all duration-200',
  kpiCardGold:
    'bg-gradient-to-br from-[#FBF4E2] via-[#F6EBD0] to-[#EFE0BA] border border-[#D8C18B] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(154,112,28,0.14)] hover:shadow-[0_8px_20px_-4px_rgba(154,112,28,0.2)] hover:border-[#C5A662] transition-all duration-200',
  kpiCardAmber:
    'bg-gradient-to-br from-[#FAF1DC] via-[#F4E6C5] to-[#ECDAAD] border border-[#D4B878] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(154,112,28,0.14)] hover:shadow-[0_8px_20px_-4px_rgba(154,112,28,0.2)] hover:border-[#C09E54] transition-all duration-200',
  kpiHeader: 'flex items-start justify-between gap-3',
  kpiLabel: 'text-xs font-semibold tracking-[0.01em] text-[#2B3A52]',
  kpiIconBoxNavy:
    'w-10 h-10 rounded-xl bg-[#13223D] text-[#E8C97A] shadow-sm flex items-center justify-center shrink-0',
  kpiIconBoxBlue:
    'w-10 h-10 rounded-xl bg-[#2C4E78] text-[#FFFFFF] shadow-sm flex items-center justify-center shrink-0',
  kpiIconBoxAmber:
    'w-10 h-10 rounded-xl bg-gradient-to-br from-[#B88B2E] to-[#9A701C] text-[#FFFFFF] shadow-sm flex items-center justify-center shrink-0',
  kpiIcon: 'w-[18px] h-[18px]',
  kpiValueNavy:
    'mt-2.5 text-[26px] leading-tight font-bold font-display text-[#0D1729] tabular-nums',
  kpiValueMono:
    'mt-2.5 text-[26px] leading-tight font-bold font-display text-[#0D1729] font-mono tabular-nums',
  kpiValueAmber:
    'mt-2.5 text-[26px] leading-tight font-bold font-display text-[#855E12] tabular-nums',
  kpiSubMuted: 'mt-2 text-xs text-[#475871] tabular-nums',
  kpiSubBlue: 'mt-2 text-xs text-[#1F3F68] font-medium tabular-nums',
  kpiSubSlate: 'mt-2 text-xs text-[#384961]',

  chartsGrid: 'grid grid-cols-1 lg:grid-cols-2 gap-6',
  chartCard:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl p-5 flex flex-col',
  chartHeader:
    'flex items-start justify-between gap-4 pb-3.5 border-b border-[#EDE9DF] mb-4',
  chartTitle: 'font-display font-semibold text-base text-[#101B2E]',
  chartSubtitle: 'text-xs text-[#5E708A] mt-0.5',
  chartActionLink:
    'inline-flex items-center gap-1 text-xs font-medium text-[#2C4E78] hover:underline whitespace-nowrap shrink-0',
  chartActionIcon: 'w-3.5 h-3.5',
  chartTotalBadge:
    'font-mono text-xs font-semibold text-[#9A701C] tabular-nums whitespace-nowrap',
  chartEmptyBox:
    'flex-1 min-h-44 flex flex-col items-center justify-center text-center border border-dashed border-[#E4DFD4] rounded-lg p-6',
  chartEmptyIcon: 'w-6 h-6 text-[#6B87A6] mb-2',
  chartEmptyTitle: 'text-sm font-medium text-[#2B3A52]',
  chartEmptySub: 'text-xs text-[#5E708A] mt-1',

  barList: (manyItems: boolean) =>
    `flex-1 flex flex-col justify-center ${
      manyItems
        ? 'space-y-2 max-h-72 overflow-y-auto pr-1'
        : 'space-y-3.5 py-1'
    }`,
  barButtonRow:
    'group w-full flex items-center gap-3 sm:gap-4 text-left rounded-lg px-1 py-0.5 -mx-1 hover:bg-[#FAF8F4] transition-colors',
  barStaticRow: 'group w-full flex items-center gap-3 sm:gap-4 px-1 py-0.5 -mx-1',
  barLabel:
    'w-14 sm:w-16 font-mono text-xs sm:text-[13px] text-[#475871] text-left shrink-0',
  barTrack: 'flex-1 h-7 rounded-md bg-[#F2EFE7] overflow-hidden flex items-center',
  barFillNavy:
    'h-full rounded-md bg-[#13223D] group-hover:bg-[#1E3A66] transition-all duration-300',
  barEmptyNavy: 'h-full w-2 rounded-l-md bg-[#13223D]/25',
  barFillGold:
    'h-full rounded-md bg-[#C8A24A] group-hover:bg-[#B08B35] transition-all duration-300',
  barEmptyGold: 'h-full w-2 rounded-l-md bg-[#C8A24A]/30',
  barFillStyle: (pct: number): CSSProperties => ({ width: `${pct}%` }),
  barStatText:
    'w-24 sm:w-28 text-right font-mono text-xs sm:text-[13px] tabular-nums shrink-0 whitespace-nowrap',
  barStatStrong: 'font-semibold text-[#101B2E]',
  barStatMuted: 'text-[#6B7B93]',
  barStatPeso:
    'w-24 sm:w-28 text-right font-mono text-xs sm:text-[13px] font-semibold text-[#101B2E] tabular-nums shrink-0 whitespace-nowrap',

  middleGrid: 'grid grid-cols-1 xl:grid-cols-3 gap-6',
  birthdaysPanel:
    'xl:col-span-1 bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden flex flex-col',
  panelHeaderMuted:
    'px-5 py-4 border-b border-[#E4DFD4] bg-[#FAF8F4] space-y-3',
  panelTitleBar: 'flex items-center justify-between gap-2',
  panelTitleGroup: 'flex items-center gap-2',
  panelTitleIcon: 'w-4 h-4 text-[#C8A24A]',
  panelTitle: 'font-display font-semibold text-base text-[#101B2E]',
  birthdaySegmented: 'flex items-center gap-1 p-1 bg-[#ECE8DE] rounded-lg',
  birthdayTabBtn: (active: boolean) =>
    `flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
      active
        ? 'bg-white text-[#101B2E] shadow-sm'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  birthdayList: 'divide-y divide-[#EDE9DF] flex-1 flex flex-col',
  birthdayEmpty: 'p-6 text-center text-sm text-[#5E708A]',
  birthdayRow: (stretch: boolean) =>
    `px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#FAF8F4] ${
      stretch ? 'flex-1' : ''
    }`,
  birthdayInfo: 'min-w-0',
  birthdayName: 'text-sm font-medium text-[#101B2E] truncate',
  birthdayMeta: 'text-xs text-[#5E708A] truncate tabular-nums',
  remindedInlineTag:
    'inline-flex items-center gap-1 text-xs font-semibold text-[#1E6B43] ml-1.5',
  remindedInlineIcon: 'w-3 h-3 shrink-0',
  birthdayRemindBtn: (alreadySent: boolean) =>
    `inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
      alreadySent
        ? 'bg-[#E9F5EE] text-[#1E6B43] border border-[#BDE0CB] cursor-default'
        : 'text-[#13223D] border border-[#E4DFD4] bg-[#FAF8F4] hover:bg-[#ECE8DE]'
    }`,

  eventsPanel:
    'xl:col-span-2 bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden flex flex-col',
  eventsHeader:
    'px-5 py-4 border-b border-[#E4DFD4] bg-[#FAF8F4]',
  eventsHeaderTop:
    'flex flex-wrap items-center justify-between gap-4',
  eventsTitleGroup: 'flex items-center gap-2.5',
  eventsSub: 'text-xs text-[#5E708A] mt-0.5',
  eventsHeaderActions: 'flex flex-wrap items-center gap-2.5',
  eventsSegmented:
    'inline-flex items-center gap-1 p-1 bg-[#ECE8DE] rounded-lg',
  eventsTabBtn: (active: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
      active
        ? 'bg-white text-[#101B2E] shadow-sm'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  eventsTabCount: (active: boolean) =>
    `font-mono text-[11px] tabular-nums ${
      active ? 'text-[#9A701C]' : 'text-[#6B7B93]'
    }`,

  eventsEmpty:
    'flex-1 p-8 text-center flex flex-col items-center justify-center',
  eventsEmptyIcon: 'w-6 h-6 text-[#6B87A6] mb-2',
  eventSimpleList: 'divide-y divide-[#EDE9DF] flex-1',
  eventSimpleRowBtn:
    'w-full px-5 py-3.5 text-left flex items-center justify-between gap-4 hover:bg-[#FAF8F4] transition-colors group',
  eventSimpleLeft: 'min-w-0 flex-1',
  eventSimpleTitle:
    'font-medium text-sm text-[#101B2E] group-hover:text-[#13223D] truncate',
  eventSimpleDate:
    'text-xs font-mono text-[#5E708A] tabular-nums shrink-0 whitespace-nowrap',
  eventSimpleArrow:
    'w-4 h-4 text-[#6B87A6] group-hover:text-[#13223D] transition-colors shrink-0',
  tableScrollPlain: 'overflow-x-auto',
  table: 'w-full text-left border-collapse',
  thead: 'bg-[#F2EFE7] border-b border-[#E4DFD4]',
  thRow: 'text-xs font-semibold text-[#2B3A52]',
  thCell: 'py-2.5 px-4',
  thCellRight: 'py-2.5 px-4 text-right',
  tbody: 'divide-y divide-[#EDE9DF] text-sm',
  tr: 'hover:bg-[#FAF8F4] transition-colors',

  absenceSection:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden flex flex-col',
  absenceHeader:
    'px-5 py-4 border-b border-[#E4DFD4] bg-[#FAF8F4] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3',
  absenceTitleGroup: 'flex items-start gap-2.5',
  absenceTitleIcon: 'w-4 h-4 text-[#C8A24A] mt-0.5 shrink-0',
  absenceSearchInput:
    'px-3 py-1.5 text-sm border border-[#E4DFD4] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#13223D] w-full sm:w-56',
  absenceEmptyBox: 'p-8 text-center',
  absenceEmptyIcon: 'w-6 h-6 text-[#6B87A6] mx-auto mb-2',
  tdMember: 'py-2.5 px-4',
  absenceMemberName: 'font-medium text-[#101B2E]',
  absenceMemberPhone: 'text-xs text-[#5E708A] font-mono tabular-nums',
  absenceRemindedLine:
    'mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-[#1E6B43]',
  familyLinkBtn: 'text-sm text-[#2C4E78] hover:underline font-medium text-left',
  streakText: (consecutiveSundays: number) =>
    `font-mono text-xs font-semibold tabular-nums ${
      consecutiveSundays >= 3 ? 'text-[#B4433A]' : 'text-[#9A701C]'
    }`,
  tdLastAttended:
    'py-2.5 px-4 text-xs text-[#475871] font-mono tabular-nums whitespace-nowrap',
  tdFollowUpRight: 'py-2.5 px-4 text-right whitespace-nowrap',
  reminderBtn: (alreadySent: boolean) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
      alreadySent
        ? 'bg-[#E9F5EE] text-[#1E6B43] border border-[#BDE0CB] cursor-default'
        : 'bg-[#FAF8F4] border border-[#E4DFD4] text-[#2B3A52] hover:bg-[#ECE8DE]'
    }`,
  reminderIcon: 'w-3.5 h-3.5',
} as const;
