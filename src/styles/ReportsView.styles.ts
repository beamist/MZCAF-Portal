import type { CSSProperties } from 'react';
import { GroupCategory } from '../types/church';

export const reportsViewStyles = {
  page: 'space-y-6',

  // Print-Only Official Letterhead
  printLetterhead: 'hidden print:block border-b-2 border-[#13223D] pb-4 mb-6',
  printEyebrow: 'text-xs font-semibold uppercase tracking-widest text-[#9A701C]',
  printTitle: 'text-2xl font-display font-bold text-[#101B2E] mt-1',
  printMeta: 'text-xs text-[#5E708A] mt-0.5',

  // Executive Control Toolbar
  toolbarCard:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl p-5 space-y-4 print:hidden',
  toolbarTopRow:
    'flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4',
  minW0: 'min-w-0',
  toolbarTitle: 'font-display font-bold text-lg text-[#101B2E]',
  toolbarSub: 'text-xs text-[#5E708A] mt-0.5',
  toolbarPeriodHighlight: 'font-semibold text-[#13223D] whitespace-nowrap',
  toolbarActions: 'flex flex-wrap items-center gap-2 shrink-0',
  printBtn:
    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4DFD4] bg-white text-xs font-medium text-[#2B3A52] hover:bg-[#ECE8DE] transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#13223D]',
  printIcon: 'w-3.5 h-3.5 text-[#5E708A]',
  exportCurrentBtn:
    'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#13223D] bg-white text-xs font-semibold text-[#13223D] hover:bg-[#FAF8F4] transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#13223D]',
  iconSm: 'w-3.5 h-3.5',
  exportPackBtn:
    'inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#13223D] text-[#FFFFFF] text-xs font-semibold hover:bg-[#1B2D4F] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#13223D]',
  exportPackIcon: 'w-3.5 h-3.5 text-[#E8C97A]',

  toolbarBottomRow:
    'pt-3.5 border-t border-[#EDE9DF] flex items-center',
  tabsGrid:
    'inline-flex flex-nowrap items-center gap-1 p-1 bg-[#ECE8DE] rounded-lg max-w-full overflow-x-auto no-scrollbar',
  tabBtn: (isActive: boolean) =>
    `inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#13223D] ${
      isActive
        ? 'bg-white text-[#101B2E] shadow-sm'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  tabIcon: (isActive: boolean) =>
    `w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#9A701C]' : 'text-[#6B87A6]'}`,

  periodFilterWrap: 'inline-flex items-center gap-2 self-start lg:self-auto shrink-0',
  periodFilterLabel:
    'text-[11px] font-medium uppercase tracking-wider text-[#5E708A] hidden sm:inline',
  periodFilterBox:
    'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E4DFD4] bg-[#FAF8F4]',
  periodCalendarIcon: 'w-3.5 h-3.5 text-[#6B87A6] shrink-0',
  periodMonthSelect:
    'bg-transparent text-xs font-medium text-[#101B2E] pr-1 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#13223D] rounded cursor-pointer',
  periodDivider: 'text-[#D4CFC4] select-none',
  periodYearSelect:
    'bg-transparent text-xs font-mono font-medium text-[#101B2E] pl-0.5 tabular-nums focus:outline-none focus-visible:ring-1 focus-visible:ring-[#13223D] rounded cursor-pointer',

  exportToast:
    'flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E9F5EE] border border-[#BDE0CB] text-xs font-medium text-[#1E6B43]',
  exportToastIcon: 'w-4 h-4 shrink-0',

  // Section wrappers & KPI cards
  sectionStackLg: 'space-y-6',
  sectionStackMd: 'space-y-5',
  kpiGrid: 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4',
  kpiCardNavy:
    'bg-gradient-to-br from-[#EEF3FA] via-[#E4ECF6] to-[#D8E3F2] border border-[#BDCBDD] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(19,34,61,0.12)] hover:shadow-[0_8px_20px_-4px_rgba(19,34,61,0.18)] hover:border-[#9FB4CE] transition-all duration-200',
  kpiCardGreen:
    'bg-gradient-to-br from-[#ECF7F0] via-[#E1F1E8] to-[#D1E9DC] border border-[#A8CEBA] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(30,107,67,0.12)] hover:shadow-[0_8px_20px_-4px_rgba(30,107,67,0.18)] hover:border-[#8AB9A0] transition-all duration-200',
  kpiCardGold:
    'bg-gradient-to-br from-[#FBF4E2] via-[#F6EBD0] to-[#EFE0BA] border border-[#D8C18B] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(154,112,28,0.14)] hover:shadow-[0_8px_20px_-4px_rgba(154,112,28,0.2)] hover:border-[#C5A662] transition-all duration-200',
  kpiCardBlue:
    'bg-gradient-to-br from-[#ECF4FC] via-[#E1ECFA] to-[#D2E2F5] border border-[#B3CBE6] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(44,78,120,0.12)] hover:shadow-[0_8px_20px_-4px_rgba(44,78,120,0.18)] hover:border-[#93B4DA] transition-all duration-200',
  kpiCategoryCard: (idx: number) =>
    `${
      idx === 0
        ? 'bg-gradient-to-br from-[#EEF3FA] via-[#E4ECF6] to-[#D8E3F2] border-[#BDCBDD] hover:border-[#9FB4CE]'
        : idx === 1
        ? 'bg-gradient-to-br from-[#ECF4FC] via-[#E1ECFA] to-[#D2E2F5] border-[#B3CBE6] hover:border-[#93B4DA]'
        : 'bg-gradient-to-br from-[#ECF7F0] via-[#E1F1E8] to-[#D1E9DC] border-[#A8CEBA] hover:border-[#8AB9A0]'
    } border rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(19,34,61,0.12)] hover:shadow-[0_8px_20px_-4px_rgba(19,34,61,0.18)] transition-all duration-200`,
  kpiHeader: 'flex items-start justify-between gap-3',
  kpiLabel: 'text-xs font-semibold tracking-[0.01em] text-[#2B3A52]',
  kpiLabelTruncate: 'text-xs font-semibold tracking-[0.01em] text-[#2B3A52] truncate',
  kpiIconBoxNavy:
    'w-10 h-10 rounded-xl bg-[#13223D] text-[#E8C97A] shadow-sm flex items-center justify-center shrink-0',
  kpiIconBoxGreen:
    'w-10 h-10 rounded-xl bg-[#1E6B43] text-[#FFFFFF] shadow-sm flex items-center justify-center shrink-0',
  kpiIconBoxGold:
    'w-10 h-10 rounded-xl bg-gradient-to-br from-[#B88B2E] to-[#9A701C] text-[#FFFFFF] shadow-sm flex items-center justify-center shrink-0',
  kpiIconBoxBlue:
    'w-10 h-10 rounded-xl bg-[#2C4E78] text-[#FFFFFF] shadow-sm flex items-center justify-center shrink-0',
  kpiIcon: 'w-[18px] h-[18px]',
  kpiValueDark:
    'mt-2.5 text-[26px] leading-tight font-display font-bold text-[#0D1729] tabular-nums',
  kpiValueNavy:
    'mt-2.5 text-[26px] leading-tight font-display font-bold text-[#13223D] tabular-nums',
  kpiValueGreen:
    'mt-2.5 text-[26px] leading-tight font-display font-bold text-[#165936] tabular-nums',
  kpiValueGold:
    'mt-2.5 text-[26px] leading-tight font-display font-bold text-[#855E12] tabular-nums',
  kpiValueBlue:
    'mt-2.5 text-[26px] leading-tight font-display font-bold text-[#1F3F68] tabular-nums',
  kpiValueSlate:
    'mt-2.5 text-[26px] leading-tight font-display font-bold text-[#384961] tabular-nums',
  kpiSub: 'mt-2 text-xs text-[#475871]',
  kpiSubTabular: 'mt-2 text-xs text-[#475871] tabular-nums',
  kpiSubTruncate: 'mt-2 text-xs text-[#475871] truncate',

  // Charts & Bar Rows
  chartsGridTwo: 'grid grid-cols-1 lg:grid-cols-2 gap-5',
  cardPadded: 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl p-5 space-y-4',
  cardHeaderFlex: 'flex items-start justify-between gap-3',
  cardTitleMd: 'font-display font-semibold text-base text-[#101B2E]',
  cardTitleSm: 'font-display font-semibold text-sm text-[#101B2E]',
  cardSubMt: 'text-xs text-[#5E708A] mt-0.5',
  cardSub: 'text-xs text-[#5E708A]',
  linkBlue:
    'text-xs font-semibold text-[#2C4E78] hover:underline whitespace-nowrap shrink-0',
  linkGold:
    'text-xs font-semibold text-[#9A701C] hover:underline whitespace-nowrap shrink-0',
  barSeriesStack: 'space-y-3',
  barRow64Att: 'grid grid-cols-[64px_1fr_92px] items-center gap-3 text-xs',
  barRow64Tithe: 'grid grid-cols-[64px_1fr_104px] items-center gap-3 text-xs',
  barRow72Att: 'grid grid-cols-[72px_1fr_104px] items-center gap-3 text-xs',
  barRow72Tithe: 'grid grid-cols-[72px_1fr_112px] items-center gap-3 text-xs',
  barRowLabel: 'font-mono font-medium text-[#2B3A52] truncate',
  barTrack6: 'h-6 rounded-md bg-[#F2EFE7] overflow-hidden',
  barFillNavyAnimated: 'h-full rounded-md bg-[#13223D] transition-all',
  barFillGoldAnimated: 'h-full rounded-md bg-[#C8A24A] transition-all',
  barWidthStyle: (pct: number): CSSProperties => ({ width: `${pct}%` }),
  barStatAtt: 'font-mono font-semibold text-[#101B2E] tabular-nums text-right',
  barStatAttSub: 'text-[#5E708A] font-normal',
  barStatTithe: 'font-mono font-semibold text-[#9A701C] tabular-nums text-right',

  // Overview Insights + Export Center
  overviewGrid12: 'grid grid-cols-1 lg:grid-cols-12 gap-5',
  insightsPanel:
    'lg:col-span-7 bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden',
  panelHeaderMuted: 'px-5 py-4 border-b border-[#EDE9DF] bg-[#FAF8F4]',
  insightsList: 'divide-y divide-[#EDE9DF] text-sm',
  insightRow: 'px-5 py-3.5 flex items-center justify-between gap-4',
  insightLeft: 'flex items-center gap-3 min-w-0',
  insightIconGreen:
    'w-8 h-8 rounded-lg bg-[#E9F5EE] text-[#1E6B43] flex items-center justify-center shrink-0',
  insightIconGold:
    'w-8 h-8 rounded-lg bg-[#FAF3E0] text-[#9A701C] flex items-center justify-center shrink-0',
  insightIconRed:
    'w-8 h-8 rounded-lg bg-[#FCECEC] text-[#B4433A] flex items-center justify-center shrink-0',
  insightIconNavy:
    'w-8 h-8 rounded-lg bg-[#EBF0F7] text-[#13223D] flex items-center justify-center shrink-0',
  insightTitle: 'font-semibold text-[#101B2E]',
  insightDescTruncate: 'text-xs text-[#5E708A] truncate',
  insightDesc: 'text-xs text-[#5E708A]',
  insightValGreen:
    'font-mono font-bold text-sm text-[#1E6B43] tabular-nums whitespace-nowrap',
  insightValGold:
    'font-mono font-bold text-sm text-[#9A701C] tabular-nums whitespace-nowrap',
  insightValRed:
    'font-mono font-bold text-sm text-[#B4433A] tabular-nums whitespace-nowrap',
  insightLinkBtn:
    'text-xs font-semibold text-[#2C4E78] hover:underline whitespace-nowrap',

  exportPanel:
    'lg:col-span-5 bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden flex flex-col justify-between',
  exportList: 'p-4 space-y-2 flex-1',
  exportItemBtn:
    'w-full flex items-center justify-between px-3.5 py-2 rounded-lg border border-[#E4DFD4] bg-white hover:bg-[#FAF8F4] transition-colors text-left',
  exportItemLabel: 'inline-flex items-center gap-2.5 text-xs font-semibold text-[#101B2E]',
  exportIconNavy: 'w-4 h-4 text-[#13223D] shrink-0',
  exportIconGreen: 'w-4 h-4 text-[#1E6B43] shrink-0',
  exportIconBlue: 'w-4 h-4 text-[#2C4E78] shrink-0',
  exportIconRed: 'w-4 h-4 text-[#B4433A] shrink-0',
  exportIconGold: 'w-4 h-4 text-[#9A701C] shrink-0',
  exportPreviewAction:
    'inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#2C4E78] shrink-0',
  downloadIcon: 'w-3.5 h-3.5 text-[#5E708A] shrink-0',

  // Tables
  tableCard: 'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl overflow-hidden',
  tableHeaderBar:
    'px-5 py-3.5 border-b border-[#E4DFD4] bg-[#FAF8F4] flex items-center justify-between',
  tableHeaderColBar:
    'px-5 py-3.5 border-b border-[#E4DFD4] bg-[#FAF8F4] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3',
  tableHeaderSmBar:
    'px-5 py-3.5 border-b border-[#E4DFD4] bg-[#FAF8F4] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3',
  tableCountMono: 'text-xs text-[#5E708A] font-mono tabular-nums',
  tableCountMonoBold: 'font-mono text-xs font-semibold text-[#9A701C] tabular-nums',
  tableScroll: 'overflow-x-auto',
  table: 'w-full text-left border-collapse',
  thead: 'bg-[#F2EFE7] border-b border-[#E4DFD4]',
  thRow: 'text-xs font-semibold text-[#2B3A52]',
  thCell: 'py-2.5 px-4',
  thCellRight: 'py-2.5 px-4 text-right',
  thCellW48: 'py-2.5 px-4 w-48',
  thCellW52: 'py-2.5 px-4 w-52',
  tbody: 'divide-y divide-[#EDE9DF] text-sm',
  tr: 'hover:bg-[#FAF8F4]',
  tdDateMono:
    'py-2.5 px-4 font-mono text-xs text-[#101B2E] tabular-nums whitespace-nowrap',
  tdTextSlate: 'py-2.5 px-4 text-[#2B3A52]',
  tdRightGreenMono:
    'py-2.5 px-4 text-right font-mono font-semibold text-[#1E6B43] tabular-nums',
  tdRightMutedMono: 'py-2.5 px-4 text-right font-mono text-[#5E708A] tabular-nums',
  tdCell: 'py-2.5 px-4',
  tdQrMono: 'py-2.5 px-4 font-mono text-xs text-[#475871] tabular-nums',
  tdNameStrong: 'py-2.5 px-4 font-medium text-[#101B2E]',
  tdSubXs: 'py-2.5 px-4 text-xs text-[#475871]',
  tdSubMutedXs: 'py-2.5 px-4 text-xs text-[#5E708A]',
  tdRoleNavy: 'py-2.5 px-4 text-[#13223D] font-medium',
  tdDurationMono: 'py-2.5 px-4 font-mono text-xs text-[#101B2E] tabular-nums',
  tdStatusXs: 'py-2.5 px-4 text-xs',
  tdStatusBoldXs: 'py-2.5 px-4 text-xs font-semibold',
  tdRightCountXs: 'py-2.5 px-4 text-right font-mono text-xs text-[#475871] tabular-nums',
  tdRightNavyMono:
    'py-2.5 px-4 text-right font-mono font-semibold text-[#13223D] tabular-nums',
  tdRightGoldMono:
    'py-2.5 px-4 text-right font-mono font-semibold text-[#9A701C] tabular-nums',

  progressInlineRow: 'flex items-center gap-2.5',
  progressTrackSm: 'flex-1 h-2 rounded-full bg-[#ECE8DE] overflow-hidden',
  progressFillNavy: 'h-full rounded-full bg-[#13223D]',
  progressFillGold: 'h-full rounded-full bg-[#C8A24A]',
  progressValueRight:
    'font-mono text-xs font-semibold text-[#101B2E] tabular-nums w-12 text-right',
  progressValueMutedRight:
    'font-mono text-xs text-[#5E708A] tabular-nums w-12 text-right',

  // Members & Families sub-grid
  membersMixGrid: 'grid grid-cols-1 lg:grid-cols-12 gap-4',
  membersClassCard:
    'lg:col-span-7 bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl p-5 space-y-4',
  stackedItem: 'space-y-1',
  stackedHeader: 'flex items-center justify-between text-xs',
  stackedLabel: 'font-medium text-[#2B3A52]',
  stackedValueNavy: 'font-mono text-[#13223D] font-semibold tabular-nums',
  stackedValueBold: 'font-mono font-semibold text-[#13223D] tabular-nums',
  trackRoundedMd: 'h-2.5 w-full rounded-full bg-[#F2EFE7] overflow-hidden',
  membersStatusCard:
    'lg:col-span-5 bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl p-5 flex flex-col justify-between gap-4',
  statusMixBar: 'mt-4 h-3.5 w-full rounded-full overflow-hidden bg-[#EDE9DF] flex',
  mixSegmentNavy: 'bg-[#13223D]',
  mixSegmentGold: 'bg-[#C8A24A]',
  mixSegmentSlate: 'bg-[#6B87A6]',
  mixLegendList: 'divide-y divide-[#EDE9DF] text-xs',
  mixLegendRow: 'py-2.5 flex items-center justify-between',
  mixLegendLeft: 'inline-flex items-center gap-2 text-[#2B3A52]',
  legendDotNavy: 'w-2.5 h-2.5 rounded-xs bg-[#13223D]',
  legendDotGold: 'w-2.5 h-2.5 rounded-xs bg-[#C8A24A]',
  legendDotSlate: 'w-2.5 h-2.5 rounded-xs bg-[#6B87A6]',
  mixCountDark: 'font-mono font-semibold text-[#101B2E] tabular-nums',
  mixCountGold: 'font-mono font-semibold text-[#9A701C] tabular-nums',
  mixCountSlate: 'font-mono font-semibold text-[#475871] tabular-nums',

  filterControlsWrap: 'flex flex-wrap items-center gap-2.5',
  searchWrapRelative: 'relative',
  searchIconSm:
    'w-3.5 h-3.5 text-[#6B87A6] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none',
  memberSearchInput:
    'pl-8 pr-3 py-1.5 text-xs border border-[#E4DFD4] rounded-lg bg-white text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D] w-48',
  tenureSearchInput:
    'pl-8 pr-3 py-1.5 text-xs border border-[#E4DFD4] rounded-lg bg-white text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D] w-full sm:w-56',
  scopeSwitch: 'inline-flex items-center p-1 bg-[#ECE8DE] rounded-lg',
  scopeBtn: (active: boolean) =>
    `px-3 py-1 rounded-md text-xs font-medium transition-colors ${
      active
        ? 'bg-[#FFFFFF] text-[#101B2E] shadow-sm'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  memberStatusText: (isActive: boolean) =>
    isActive ? 'text-[#1E6B43]' : 'text-[#9A701C]',

  // Service Tenures
  rolesGrid: 'grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3',
  tenureSuccessorReplaced: 'text-[#9A701C] font-medium',
  tenureStatusServing: 'text-[#1E6B43] font-semibold',

  // Groups Report
  groupsDetailGrid: 'grid grid-cols-1 lg:grid-cols-12 gap-4',
  groupsChartPanel:
    'lg:col-span-8 bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl p-5 flex flex-col',
  groupsChartHeader:
    'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3.5 border-b border-[#EDE9DF] mb-4',
  groupsFilterBar:
    'inline-flex flex-nowrap items-center gap-1 p-1 bg-[#ECE8DE] rounded-lg self-start sm:self-auto max-w-full overflow-x-auto no-scrollbar shrink-0',
  groupsFilterBtn: (active: boolean) =>
    `px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#13223D] ${
      active
        ? 'bg-white text-[#101B2E] shadow-xs'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  groupsBarsList: 'space-y-2.5 flex-1 flex flex-col justify-center',
  groupBarRow:
    'group flex items-center gap-3 sm:gap-4 px-1 py-0.5 -mx-1 rounded-lg hover:bg-[#FAF8F4] transition-colors',
  groupBarLabelCol: 'w-40 sm:w-52 shrink-0 min-w-0',
  groupBarName: 'text-xs font-medium text-[#101B2E] truncate',
  groupBarCat: 'text-[11px] text-[#5E708A] truncate',
  groupBarTrack: 'flex-1 h-7 rounded-md bg-[#F2EFE7] overflow-hidden flex items-center',
  groupBarFill: (category: GroupCategory) =>
    `h-full rounded-md transition-all duration-300 ${
      category === 'Care & Cell Group'
        ? 'bg-[#13223D] group-hover:bg-[#1E3A66]'
        : category === 'Ministry Team'
        ? 'bg-[#2C4E78] group-hover:bg-[#3A6396]'
        : 'bg-[#C8A24A] group-hover:bg-[#B08B35]'
    }`,
  groupBarEmpty: 'h-full w-2 rounded-l-md bg-[#13223D]/20',
  groupBarStat:
    'w-20 sm:w-24 text-right font-mono text-xs tabular-nums shrink-0 whitespace-nowrap',
  groupBarStatCount: 'font-semibold text-[#101B2E]',
  groupBarStatPct: 'text-[#6B7B93]',

  groupsCategoryPanel:
    'lg:col-span-4 bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl p-5 flex flex-col justify-between gap-5',
  groupsCategoryHeader: 'pb-3.5 border-b border-[#EDE9DF] mb-4',
  categoryBarsList: 'space-y-4',
  categoryBarItem: 'space-y-1.5',
  categoryBarTop: 'flex items-center justify-between gap-2 text-xs',
  categoryBarLeft: 'flex items-center gap-2 min-w-0',
  categoryDot: (category: GroupCategory) =>
    `w-2.5 h-2.5 rounded-xs shrink-0 ${
      category === 'Care & Cell Group'
        ? 'bg-[#13223D]'
        : category === 'Ministry Team'
        ? 'bg-[#2C4E78]'
        : 'bg-[#C8A24A]'
    }`,
  categoryName: 'font-medium text-[#101B2E] truncate',
  categoryCountMuted: 'text-[11px] text-[#5E708A] shrink-0',
  categoryValueMono:
    'font-mono font-semibold text-[#101B2E] tabular-nums shrink-0',
  categoryPctMuted: 'font-normal text-[#5E708A]',
  categoryTrack5: 'h-5 w-full rounded-md bg-[#F2EFE7] overflow-hidden',
  categoryBarFill: (category: GroupCategory) =>
    `h-full rounded-md transition-all duration-300 ${
      category === 'Care & Cell Group'
        ? 'bg-[#13223D]'
        : category === 'Ministry Team'
        ? 'bg-[#2C4E78]'
        : 'bg-[#C8A24A]'
    }`,

  reachBox: 'bg-[#FAF8F4] border border-[#E4DFD4] rounded-xl p-4 space-y-2.5',
  reachTop: 'flex items-center justify-between gap-2',
  reachTitle: 'text-xs font-semibold text-[#101B2E]',
  reachPct: 'font-mono text-xs font-bold text-[#1E6B43] tabular-nums',
  reachTrack: 'h-4 w-full rounded-md bg-[#EAE5DA] overflow-hidden',
  reachFill: 'h-full rounded-md bg-[#1E6B43] transition-all duration-300',
  reachDesc: 'text-[11px] text-[#5E708A] leading-relaxed tabular-nums',

  // Events Collections & Expenses Report + Export Picker
  kpiCardRed:
    'bg-gradient-to-br from-[#FDF0EF] via-[#F9E3E2] to-[#F3D2D0] border border-[#E2B2AF] rounded-2xl p-5 shadow-[0_4px_14px_-3px_rgba(180,67,58,0.12)] hover:shadow-[0_8px_20px_-4px_rgba(180,67,58,0.18)] hover:border-[#D39692] transition-all duration-200',
  kpiIconBoxRed:
    'w-10 h-10 rounded-xl bg-[#B4433A] text-[#FFFFFF] shadow-sm flex items-center justify-center shrink-0',
  kpiValueRed:
    'mt-2.5 text-[26px] leading-tight font-display font-bold text-[#9B332B] tabular-nums',

  eventControlsCard:
    'bg-[#FFFFFF] border border-[#E4DFD4] rounded-xl p-4 sm:p-5 space-y-3',
  eventControlsHeader:
    'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3',
  eventFilterGrid:
    'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-end',
  eventFilterColStatus: 'lg:col-span-3 space-y-1',
  eventFilterColDay: 'lg:col-span-4 space-y-1',
  eventFilterColEvent: 'lg:col-span-5 space-y-1',
  eventFilterModalGrid:
    'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-end',
  eventFilterLabel:
    'block text-[11px] font-medium uppercase tracking-wider text-[#5E708A]',
  eventFilterSelect:
    'w-full px-3 py-1.5 text-xs border border-[#E4DFD4] rounded-lg bg-[#FFFFFF] text-[#101B2E] focus:outline-none focus:ring-2 focus:ring-[#13223D]',
  eventControlsFooter:
    'pt-2 border-t border-[#EDE9DF] flex flex-wrap items-center justify-between gap-2.5',
  eventControlsLeft: 'flex flex-wrap items-center gap-2',
  eventResetBtn:
    'text-xs font-medium text-[#2C4E78] hover:underline whitespace-nowrap',
  eventDownloadBtn:
    'inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#13223D] text-[#FFFFFF] text-xs font-semibold hover:bg-[#1B2D4F] transition-colors whitespace-nowrap shrink-0',
  eventDownloadIcon: 'w-3.5 h-3.5 text-[#E8C97A]',

  eventSummaryTr: (selected: boolean) =>
    `transition-colors cursor-pointer ${
      selected ? 'bg-[#FAF3E0]/60' : 'hover:bg-[#FAF8F4]'
    }`,
  txTypeText: (isCollection: boolean) =>
    `text-xs font-semibold whitespace-nowrap ${
      isCollection ? 'text-[#1E6B43]' : 'text-[#B4433A]'
    }`,
  txAmountText: (isCollection: boolean) =>
    `py-2.5 px-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
      isCollection ? 'text-[#1E6B43]' : 'text-[#B4433A]'
    }`,
  tdNetBalance: (net: number) =>
    `py-2.5 px-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
      net > 0
        ? 'text-[#1E6B43]'
        : net < 0
        ? 'text-[#B4433A]'
        : 'text-[#5E708A]'
    }`,
  tdCategoryText: 'py-2.5 px-4 text-xs font-medium text-[#101B2E]',
  tdSubBlock: 'text-[11px] text-[#5E708A] mt-0.5',
  emptyBoxCompact: 'p-10 text-center',
  emptyIconCompact: 'w-6 h-6 text-[#6B87A6] mx-auto mb-2',
  emptyTitleCompact: 'text-sm font-medium text-[#2B3A52]',
  emptySubCompact: 'text-xs text-[#5E708A] mt-1',

  // Attendance Day Filter & Row Export
  attendanceFilterGrid:
    'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end',
  attendanceFilterColDay: 'lg:col-span-6 space-y-1',
  attendanceFilterColPresence: 'lg:col-span-6 flex flex-wrap items-center justify-between gap-2.5',
  rowExportBtn:
    'inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#E4DFD4] bg-white text-xs font-medium text-[#13223D] hover:bg-[#FAF3E0] hover:border-[#C8A24A] transition-colors whitespace-nowrap',
  rowExportIcon: 'w-3 h-3 text-[#9A701C]',
} as const;
