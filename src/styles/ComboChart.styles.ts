import type { CSSProperties } from 'react';

export const comboChartStyles = {
  root: 'flex flex-col flex-1',
  headerRow: 'flex flex-wrap items-center justify-between gap-2 mb-3',
  legendGroup: 'flex items-center gap-4 text-xs text-[#475871]',
  legendItem: 'inline-flex items-center gap-1.5',
  legendBarSwatch: 'w-2.5 h-2.5 rounded-xs inline-block',
  legendLineSwatch: 'w-3.5 h-0.5 inline-block rounded-full',
  toggleTrack: 'flex items-center gap-1 p-0.5 bg-[#ECE8DE] rounded-md',
  toggleButton: (active: boolean) =>
    `px-2 py-1 text-[11px] font-medium rounded transition-colors ${
      active
        ? 'bg-white text-[#101B2E] shadow-sm'
        : 'text-[#475871] hover:text-[#101B2E]'
    }`,
  plotWrapper: 'flex gap-2 flex-1 pt-5',
  yAxis:
    'h-52 flex flex-col justify-between text-[10px] font-mono tabular-nums text-[#6B87A6] text-right pr-1 select-none',
  plotColumn: 'flex-1 flex flex-col',
  plotArea: 'relative h-52 border-b border-l border-[#E4DFD4]',
  gridOverlay:
    'absolute inset-0 flex flex-col justify-between pointer-events-none',
  gridLine: 'border-t border-dashed border-[#EDE9DF] w-full',
  barsLayer: 'relative z-10 h-full flex items-end px-1',
  barSlot:
    'relative flex-1 h-full flex flex-col items-center justify-end px-1 sm:px-1.5',
  tooltip:
    'absolute -top-9 z-30 px-2.5 py-1 rounded bg-[#13223D] text-[#FFFFFF] border border-[#C8A24A]/50 text-xs font-mono tabular-nums whitespace-nowrap pointer-events-none shadow-sm',
  barButton: 'w-full max-w-10 rounded-t-sm transition-colors focus:outline-none',
  lineLayer: 'absolute inset-0 z-20 pointer-events-none',
  lineSvg: 'w-full h-full overflow-visible',
  lineNode: (isHovered: boolean) =>
    `pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFFFFF] border-2 transition-transform ${
      isHovered ? 'w-3.5 h-3.5 scale-110' : 'w-2.5 h-2.5'
    }`,
  xAxisRow: 'flex items-center pt-2 px-1',
  xAxisLabel: 'flex-1 text-center text-[11px] font-medium text-[#5E708A] truncate',
  swatchColor: (color: string): CSSProperties => ({ backgroundColor: color }),
  barStyle: (
    heightPct: number,
    value: number,
    isHovered: boolean,
    barColor: string,
    barHoverColor: string,
    chartStyle: 'both' | 'bar' | 'line'
  ): CSSProperties => ({
    height: `${heightPct}%`,
    backgroundColor:
      value === 0 ? '#ECE8DE' : isHovered ? barHoverColor : barColor,
    opacity: chartStyle === 'both' ? 0.85 : 1,
  }),
  nodePosition: (
    leftPct: number,
    topPct: number,
    lineColor: string
  ): CSSProperties => ({
    left: `${leftPct}%`,
    top: `${topPct}%`,
    borderColor: lineColor,
  }),
} as const;
