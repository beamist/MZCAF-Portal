export const reportChartsStyles = {
  wrapper: 'space-y-3',
  readoutBar:
    'flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#FAF8F4] border border-[#EDE9DF] text-xs min-h-[34px]',
  readoutLeft: 'flex items-center gap-2 min-w-0',
  readoutSwatchNavy: 'w-2.5 h-2.5 rounded-xs bg-[#13223D] shrink-0',
  readoutSwatchGold: 'w-2.5 h-2.5 rounded-xs bg-[#C8A24A] shrink-0',
  readoutSwatchGreen: 'w-2.5 h-2.5 rounded-xs bg-[#1E6B43] shrink-0',
  readoutSwatchBlue: 'w-2.5 h-2.5 rounded-xs bg-[#2C4E78] shrink-0',
  readoutSwatchRed: 'w-2.5 h-2.5 rounded-xs bg-[#B4433A] shrink-0',
  readoutTitle: 'font-semibold text-[#101B2E] truncate',
  readoutSub: 'text-[#5E708A] truncate',
  readoutValue: 'font-mono font-semibold text-[#13223D] tabular-nums ml-auto',
  readoutValueGold: 'font-mono font-semibold text-[#9A701C] tabular-nums ml-auto',
  readoutValueGreen: 'font-mono font-semibold text-[#1E6B43] tabular-nums ml-auto',

  svgContainer: 'w-full overflow-x-auto',
  svgFluid: 'w-full h-auto block select-none',
  axisLabelText: 'fill-[#6B7B93] text-[10px] font-mono',
  axisLabelBold: 'fill-[#101B2E] text-[10.5px] font-mono font-semibold',
  valueTopText: 'fill-[#101B2E] text-[10px] font-mono font-semibold',
  valueTopGold: 'fill-[#855E12] text-[10px] font-mono font-semibold',
  valueTopMuted: 'fill-[#5E708A] text-[9.5px] font-mono',
  gridLine: 'stroke-[#EDE9DF]',
  baselineLine: 'stroke-[#D8D1C3]',
  avgBenchmarkLine: 'stroke-[#1E6B43]',
  avgBenchmarkText: 'fill-[#1E6B43] text-[9.5px] font-semibold',
  clickableElement: 'cursor-pointer transition-opacity duration-150',

  // Legend row
  legendRow: 'flex flex-wrap items-center gap-4 text-xs text-[#475871] pt-1',
  legendItem: 'inline-flex items-center gap-1.5',
  legendBoxNavy: 'w-2.5 h-2.5 rounded-xs bg-[#13223D]',
  legendBoxStone: 'w-2.5 h-2.5 rounded-xs bg-[#DDD6C7]',
  legendBoxGreen: 'w-2.5 h-2.5 rounded-xs bg-[#1E6B43]',
  legendBoxRed: 'w-2.5 h-2.5 rounded-xs bg-[#B4433A]',
  legendBoxGold: 'w-2.5 h-2.5 rounded-xs bg-[#C8A24A]',
  legendLineAvg: 'w-4 h-0.5 border-t-2 border-dashed border-[#1E6B43]',

  // Donut Chart layout
  donutWrap: 'flex flex-col items-center gap-4',
  donutSvgWrap: 'relative flex items-center justify-center',
  donutSvg: 'w-44 h-44 block select-none',
  donutCenterValue: 'fill-[#101B2E] text-[22px] font-bold font-display',
  donutCenterLabel: 'fill-[#5E708A] text-[10.5px] font-medium',
  donutLegendList: 'w-full space-y-2',
  donutLegendItem: (active: boolean) =>
    `w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
      active ? 'bg-[#FAF3E0]/80 text-[#101B2E]' : 'hover:bg-[#FAF8F4] text-[#2B3A52]'
    }`,
  donutLegendLeft: 'flex items-center gap-2 min-w-0',
  donutLegendDot: (colorClass: 'navy' | 'gold' | 'slate' | 'blue' | 'green') =>
    `w-2.5 h-2.5 rounded-full shrink-0 ${
      colorClass === 'navy'
        ? 'bg-[#13223D]'
        : colorClass === 'gold'
        ? 'bg-[#C8A24A]'
        : colorClass === 'blue'
        ? 'bg-[#2C4E78]'
        : colorClass === 'green'
        ? 'bg-[#1E6B43]'
        : 'bg-[#8A99AD]'
    }`,
  donutLegendLabel: 'truncate font-medium',
  donutLegendValue: 'font-mono font-semibold text-[#101B2E] tabular-nums shrink-0',
  donutLegendPct: 'font-mono text-[#5E708A] tabular-nums ml-1',

  // Semi-circular Reach Gauge
  gaugeWrap: 'flex flex-col items-center pt-1',
  gaugeSvg: 'w-44 h-24 block select-none',
  gaugePctText: 'fill-[#1E6B43] text-[20px] font-bold font-display',
  gaugeSubText: 'fill-[#5E708A] text-[10px] font-medium',

  // Lollipop Role Chart
  lollipopList: 'grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 pt-1',
  lollipopRow: 'flex items-center gap-3',
  lollipopLabel: 'w-36 sm:w-40 text-xs font-medium text-[#2B3A52] truncate shrink-0',
  lollipopSvg: 'flex-1 h-7 block overflow-visible',
  lollipopNodeText: 'fill-[#FFFFFF] text-[10px] font-mono font-bold',
  lollipopCountText: 'fill-[#101B2E] text-[10.5px] font-mono font-semibold',

  emptyChartBox:
    'py-10 text-center text-xs text-[#5E708A] border border-dashed border-[#E4DFD4] rounded-xl bg-[#FAF8F4]/60',
} as const;
