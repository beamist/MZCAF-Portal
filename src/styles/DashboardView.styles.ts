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
    'bg-[#FFFFFF] border border-[#E4DFD4] border-t-3 border-t-[#13223D] rounded-xl p-5',
  kpiCardBlue:
    'bg-[#FFFFFF] border border-[#E4DFD4] border-t-3 border-t-[#2C4E78] rounded-xl p-5',
  kpiCardGold:
    'bg-[#FFFFFF] border border-[#E4DFD4] border-t-3 border-t-[#C8A24A] rounded-xl p-5',
  kpiCardAmber:
    'bg-[#FFFFFF] border border-[#E4DFD4] border-t-3 border-t-[#9A701C] rounded-xl p-5',
  kpiHeader: 'flex items-start justify-between gap-3',
  kpiLabel: 'text-xs font-medium text-[#5E708A]',
  kpiIconBoxNavy:
    'w-8 h-8 rounded-lg bg-[#EBF0F7] text-[#13223D] flex items-center justify-center shrink-0',
  kpiIconBoxBlue:
    'w-8 h-8 rounded-lg bg-[#EBF0F7] text-[#2C4E78] flex items-center justify-center shrink-0',
  kpiIconBoxAmber:
    'w-8 h-8 rounded-lg bg-[#FAF3E0] text-[#9A701C] flex items-center justify-center shrink-0',
  kpiIcon: 'w-4 h-4',
  kpiValueNavy:
    'mt-2 text-2xl font-bold font-display text-[#101B2E] tabular-nums',
  kpiValueMono:
    'mt-2 text-2xl font-bold font-display text-[#101B2E] font-mono tabular-nums',
  kpiValueAmber:
    'mt-2 text-2xl font-bold font-display text-[#9A701C] tabular-nums',
  kpiSubMuted: 'mt-1.5 text-xs text-[#5E708A] tabular-nums',
  kpiSubBlue: 'mt-1.5 text-xs text-[#2C4E78] font-medium tabular-nums',
  kpiSubSlate: 'mt-1.5 text-xs text-[#475871]',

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
  birthdayRemindBtn:
    'px-2.5 py-1.5 text-xs font-medium text-[#13223D] border border-[#E4DFD4] bg-[#FAF8F4] rounded-lg hover:bg-[#ECE8DE] whitespace-nowrap shrink-0',

  eventsPanel:
    'xl:col-span-2 bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden flex flex-col',
  eventsHeader:
    'px-5 py-4 border-b border-[#E4DFD4] bg-[#FAF8F4] flex flex-wrap items-center justify-between gap-4',
  eventsTitleGroup: 'flex items-center gap-2.5',
  eventsSub: 'text-xs text-[#5E708A] mt-0.5',
  addEventBtn:
    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#13223D] hover:bg-[#1B2D4F] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0',
  addEventBtnIcon: 'w-3.5 h-3.5 text-[#E8C97A]',

  eventForm: 'px-5 py-4 bg-[#FAF8F4] border-b border-[#E4DFD4] space-y-3',
  eventFormGrid: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3',
  eventTitleCol: 'sm:col-span-2 lg:col-span-2',
  eventNotesCol: 'sm:col-span-2',
  formLabel: 'block text-xs font-medium text-[#2B3A52] mb-1',
  formInput:
    'w-full px-3 py-1.5 text-sm bg-white border border-[#E4DFD4] rounded-lg text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  formInputMono:
    'w-full px-3 py-1.5 text-sm bg-white border border-[#E4DFD4] rounded-lg text-[#101B2E] font-mono focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  formActions: 'flex items-center justify-end gap-2 pt-1',
  formCancelBtn:
    'px-3 py-1.5 text-xs font-medium text-[#475871] hover:text-[#101B2E] rounded-lg',
  formSaveBtn:
    'px-4 py-1.5 text-xs font-semibold bg-[#C8A24A] hover:bg-[#B08B35] text-[#101B2E] rounded-lg transition-colors',

  eventsEmpty:
    'flex-1 p-8 text-center flex flex-col items-center justify-center',
  eventsEmptyIcon: 'w-6 h-6 text-[#6B87A6] mb-2',
  tableScroll: 'overflow-x-auto flex-1',
  tableScrollPlain: 'overflow-x-auto',
  table: 'w-full text-left border-collapse',
  thead: 'bg-[#F2EFE7] border-b border-[#E4DFD4]',
  thRow: 'text-xs font-semibold text-[#2B3A52]',
  thCell: 'py-2.5 px-4',
  thCellRight: 'py-2.5 px-4 text-right',
  tbody: 'divide-y divide-[#EDE9DF] text-sm',
  tr: 'hover:bg-[#FAF8F4] transition-colors',
  tdDate: 'py-3 px-4 whitespace-nowrap align-top',
  eventDateText: 'font-mono text-xs font-semibold text-[#13223D] tabular-nums',
  eventTimeText: 'text-xs text-[#5E708A] font-mono tabular-nums mt-0.5',
  tdTop: 'py-3 px-4 align-top',
  eventTitleText: 'font-medium text-[#101B2E]',
  eventMetaText: 'text-xs text-[#5E708A] mt-0.5',
  tdCategory: 'py-3 px-4 text-xs font-semibold whitespace-nowrap align-top',
  eventCategoryText: (category: EventCategory) =>
    category === 'Worship Service' || category === 'Celebration'
      ? 'text-[#9A701C]'
      : category === 'Prayer Meeting'
      ? 'text-[#1E6B43]'
      : 'text-[#2C4E78]',
  tdLocation: 'py-3 px-4 text-xs text-[#475871] align-top max-w-48',
  locationInner: 'inline-flex items-start gap-1',
  locationIcon: 'w-3.5 h-3.5 text-[#6B87A6] shrink-0 mt-0.5',
  tdActionRight: 'py-3 px-4 text-right whitespace-nowrap align-top',
  deleteEventBtn:
    'p-1.5 rounded-lg text-[#6B87A6] hover:text-[#B4433A] hover:bg-[#FAF8F4] transition-colors',
  deleteEventIcon: 'w-3.5 h-3.5',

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
