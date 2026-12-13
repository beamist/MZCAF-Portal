import React, { useState } from 'react';
import { formatCurrency } from '../utils/churchHelpers';
import { reportChartsStyles as styles } from '../styles/ReportCharts.styles';

export interface SeriesPoint {
  key: string;
  label: string;
  subLabel?: string;
  value: number;
  pct?: number;
}

const formatCompactPeso = (amount: number): string => {
  if (amount <= 0) return '₱0';
  if (amount >= 1000000) return `₱${(amount / 1000000).toFixed(1)}M`;
  if (amount >= 1000) return `₱${(amount / 1000).toFixed(amount >= 10000 ? 0 : 1)}k`;
  return `₱${amount.toLocaleString()}`;
};

/* ============================================================================
 * 1. SMOOTH AREA + LINE TREND CHART (Attendance Trend in Overview)
 * ============================================================================ */
export const AttendanceAreaChart: React.FC<{
  data: SeriesPoint[];
}> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className={styles.emptyChartBox}>
        No Sunday attendance records in the selected period.
      </div>
    );
  }

  const width = 520;
  const height = 220;
  const pad = { top: 24, right: 20, bottom: 32, left: 38 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxVal = Math.max(10, ...data.map((d) => d.value));
  const yCeiling = Math.ceil((maxVal * 1.15) / 5) * 5;

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? pad.left + plotW / 2
        : pad.left + (idx / (data.length - 1)) * plotW;
    const y = pad.top + plotH - (d.value / yCeiling) * plotH;
    return { x, y, item: d };
  });

  // Build smooth cubic bezier path
  const linePath = points
    .map((p, i) => {
      if (i === 0) return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      const prev = points[i - 1];
      const cx = ((prev.x + p.x) / 2).toFixed(1);
      return `C ${cx} ${prev.y.toFixed(1)}, ${cx} ${p.y.toFixed(1)}, ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    })
    .join(' ');

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
          pad.top + plotH
        ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(
          1
        )} Z`
      : '';

  const gridSteps = [0, 0.5, 1];
  const activePoint =
    hoveredIdx !== null
      ? points[hoveredIdx]
      : points.reduce(
          (best, cur) => (cur.item.value >= best.item.value ? cur : best),
          points[0]
        );

  return (
    <div className={styles.wrapper}>
      <div className={styles.readoutBar}>
        <div className={styles.readoutLeft}>
          <span className={styles.readoutSwatchNavy} />
          <span className={styles.readoutTitle}>
            {hoveredIdx !== null ? activePoint.item.label : `Peak: ${activePoint.item.label}`}
          </span>
          {activePoint.item.subLabel && (
            <span className={styles.readoutSub}>· {activePoint.item.subLabel}</span>
          )}
        </div>
        <span className={styles.readoutValue}>
          {activePoint.item.value.toLocaleString()} present
          {activePoint.item.pct !== undefined ? ` (${activePoint.item.pct}%)` : ''}
        </span>
      </div>

      <div className={styles.svgContainer}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className={styles.svgFluid}
          role="img"
          aria-label="Attendance area trend chart"
        >
          <defs>
            <linearGradient id="attAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#13223D" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#13223D" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {gridSteps.map((step) => {
            const y = pad.top + plotH * (1 - step);
            const val = Math.round(yCeiling * step);
            return (
              <g key={step}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  strokeDasharray={step === 0 ? undefined : '3 3'}
                  className={step === 0 ? styles.baselineLine : styles.gridLine}
                />
                <text
                  x={pad.left - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className={styles.axisLabelText}
                >
                  {val}
                </text>
              </g>
            );
          })}

          {points.length > 1 && <path d={areaPath} fill="url(#attAreaFill)" />}
          {points.length > 1 && (
            <path
              d={linePath}
              fill="none"
              stroke="#13223D"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}

          {points.map((pt, idx) => {
            const isActive =
              hoveredIdx === idx ||
              (hoveredIdx === null && pt.item.key === activePoint.item.key);
            return (
              <g
                key={pt.item.key}
                className={styles.clickableElement}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <rect
                  x={pt.x - Math.max(12, plotW / Math.max(data.length * 2, 2))}
                  y={pad.top}
                  width={Math.max(24, plotW / Math.max(data.length, 1))}
                  height={plotH + pad.bottom}
                  fill="transparent"
                />
                {isActive && (
                  <line
                    x1={pt.x}
                    y1={pad.top}
                    x2={pt.x}
                    y2={pad.top + plotH}
                    stroke="#C8A24A"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 5.5 : 3.5}
                  fill={isActive ? '#C8A24A' : '#FFFFFF'}
                  stroke="#13223D"
                  strokeWidth={isActive ? 2.5 : 2}
                />
                {pt.item.value > 0 && (isActive || data.length <= 6) && (
                  <text
                    x={pt.x}
                    y={pt.y - 10}
                    textAnchor="middle"
                    className={
                      isActive ? styles.axisLabelBold : styles.valueTopMuted
                    }
                  >
                    {pt.item.value}
                  </text>
                )}
                <text
                  x={pt.x}
                  y={height - 10}
                  textAnchor="middle"
                  className={
                    isActive ? styles.axisLabelBold : styles.axisLabelText
                  }
                >
                  {pt.item.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. VERTICAL FINANCIAL COLUMN CHART (+ OPTIONAL AVERAGE BENCHMARK LINE)
 * ============================================================================ */
export const GivingColumnChart: React.FC<{
  data: SeriesPoint[];
  showAverageLine?: boolean;
}> = ({ data, showAverageLine = false }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className={styles.emptyChartBox}>
        No giving records in the selected period.
      </div>
    );
  }

  const width = 540;
  const height = 228;
  const pad = { top: 26, right: 18, bottom: 32, left: 48 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxVal = Math.max(1000, ...data.map((d) => d.value));
  const yCeiling = Math.ceil((maxVal * 1.15) / 1000) * 1000;
  const nonZero = data.filter((d) => d.value > 0);
  const avgVal =
    nonZero.length > 0
      ? Math.round(nonZero.reduce((s, d) => s + d.value, 0) / nonZero.length)
      : 0;
  const avgY = pad.top + plotH - (avgVal / yCeiling) * plotH;

  const slotW = plotW / data.length;
  const barW = Math.min(40, Math.max(14, slotW * 0.54));

  const peakIdx = data.reduce(
    (bestIdx, cur, i, arr) => (cur.value > arr[bestIdx].value ? i : bestIdx),
    0
  );
  const activeIdx = hoveredIdx !== null ? hoveredIdx : peakIdx;
  const activeItem = data[activeIdx];

  return (
    <div className={styles.wrapper}>
      <div className={styles.readoutBar}>
        <div className={styles.readoutLeft}>
          <span className={styles.readoutSwatchGold} />
          <span className={styles.readoutTitle}>
            {hoveredIdx !== null ? activeItem.label : `Highest: ${activeItem.label}`}
          </span>
          {activeItem.subLabel && (
            <span className={styles.readoutSub}>· {activeItem.subLabel}</span>
          )}
        </div>
        <span className={styles.readoutValueGold}>
          {formatCurrency(activeItem.value)}
        </span>
      </div>

      <div className={styles.svgContainer}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className={styles.svgFluid}
          role="img"
          aria-label="Giving collections column chart"
        >
          <defs>
            <linearGradient id="goldBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D7B256" />
              <stop offset="100%" stopColor="#9A701C" />
            </linearGradient>
            <linearGradient id="goldBarMuted" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DFC47D" />
              <stop offset="100%" stopColor="#B89038" />
            </linearGradient>
          </defs>

          {[0, 0.5, 1].map((step) => {
            const y = pad.top + plotH * (1 - step);
            const val = Math.round(yCeiling * step);
            return (
              <g key={step}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  strokeDasharray={step === 0 ? undefined : '3 3'}
                  className={step === 0 ? styles.baselineLine : styles.gridLine}
                />
                <text
                  x={pad.left - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className={styles.axisLabelText}
                >
                  {formatCompactPeso(val)}
                </text>
              </g>
            );
          })}

          {showAverageLine && avgVal > 0 && (
            <g>
              <line
                x1={pad.left}
                y1={avgY}
                x2={width - pad.right}
                y2={avgY}
                strokeDasharray="4 3"
                strokeWidth="1.5"
                className={styles.avgBenchmarkLine}
              />
              <text
                x={width - pad.right}
                y={avgY - 5}
                textAnchor="end"
                className={styles.avgBenchmarkText}
              >
                Avg {formatCompactPeso(avgVal)}
              </text>
            </g>
          )}

          {data.map((d, idx) => {
            const cx = pad.left + slotW * idx + slotW / 2;
            const barH = d.value > 0 ? Math.max(4, (d.value / yCeiling) * plotH) : 0;
            const y = pad.top + plotH - barH;
            const isHighlighted = activeIdx === idx;
            return (
              <g
                key={d.key}
                className={styles.clickableElement}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <rect
                  x={pad.left + slotW * idx}
                  y={pad.top}
                  width={slotW}
                  height={plotH + pad.bottom}
                  fill="transparent"
                />
                {barH > 0 ? (
                  <rect
                    x={cx - barW / 2}
                    y={y}
                    width={barW}
                    height={barH}
                    rx="5"
                    fill={isHighlighted ? 'url(#goldBarGrad)' : 'url(#goldBarMuted)'}
                    opacity={hoveredIdx !== null && !isHighlighted ? 0.55 : 1}
                  />
                ) : (
                  <line
                    x1={cx - barW / 2}
                    y1={pad.top + plotH}
                    x2={cx + barW / 2}
                    y2={pad.top + plotH}
                    stroke="#D8D1C3"
                    strokeWidth="2"
                  />
                )}
                {d.value > 0 && (isHighlighted || data.length <= 6) && (
                  <text
                    x={cx}
                    y={y - 6}
                    textAnchor="middle"
                    className={
                      isHighlighted ? styles.valueTopGold : styles.valueTopMuted
                    }
                  >
                    {formatCompactPeso(d.value)}
                  </text>
                )}
                <text
                  x={cx}
                  y={height - 10}
                  textAnchor="middle"
                  className={
                    isHighlighted ? styles.axisLabelBold : styles.axisLabelText
                  }
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. STACKED PRESENT vs ABSENT COLUMN CHART (Attendance Tab)
 * ============================================================================ */
export const AttendanceComparisonChart: React.FC<{
  data: SeriesPoint[];
  activeMembersCount: number;
  avgPresent: number;
}> = ({ data, activeMembersCount, avgPresent }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className={styles.emptyChartBox}>
        No Sunday services recorded for this period.
      </div>
    );
  }

  const width = 680;
  const height = 240;
  const pad = { top: 28, right: 20, bottom: 32, left: 42 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const rosterCeiling = Math.max(
    10,
    activeMembersCount,
    ...data.map((d) => d.value)
  );
  const yCeiling = Math.ceil(rosterCeiling / 10) * 10 || rosterCeiling;
  const slotW = plotW / data.length;
  const barW = Math.min(44, Math.max(14, slotW * 0.52));
  const avgY = pad.top + plotH - (avgPresent / yCeiling) * plotH;

  const activeIdx =
    hoveredIdx !== null
      ? hoveredIdx
      : data.reduce((best, cur, i, arr) => (cur.value > arr[best].value ? i : best), 0);
  const activeItem = data[activeIdx];
  const activeAbsent = Math.max(0, activeMembersCount - activeItem.value);

  return (
    <div className={styles.wrapper}>
      <div className={styles.readoutBar}>
        <div className={styles.readoutLeft}>
          <span className={styles.readoutSwatchNavy} />
          <span className={styles.readoutTitle}>{activeItem.label}</span>
          {activeItem.subLabel && (
            <span className={styles.readoutSub}>· {activeItem.subLabel}</span>
          )}
        </div>
        <span className={styles.readoutValue}>
          {activeItem.value.toLocaleString()} present ·{' '}
          {activeAbsent.toLocaleString()} absent ({activeItem.pct ?? 0}%)
        </span>
      </div>

      <div className={styles.svgContainer}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className={styles.svgFluid}
          role="img"
          aria-label="Present versus absent stacked column chart"
        >
          {[0, 0.5, 1].map((step) => {
            const y = pad.top + plotH * (1 - step);
            const val = Math.round(yCeiling * step);
            return (
              <g key={step}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  strokeDasharray={step === 0 ? undefined : '3 3'}
                  className={step === 0 ? styles.baselineLine : styles.gridLine}
                />
                <text
                  x={pad.left - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className={styles.axisLabelText}
                >
                  {val}
                </text>
              </g>
            );
          })}

          {data.map((d, idx) => {
            const cx = pad.left + slotW * idx + slotW / 2;
            const totalRosterH = (activeMembersCount / yCeiling) * plotH;
            const presentH = d.value > 0 ? Math.max(3, (d.value / yCeiling) * plotH) : 0;
            const totalTopY = pad.top + plotH - totalRosterH;
            const presentTopY = pad.top + plotH - presentH;
            const isHighlighted = activeIdx === idx;

            return (
              <g
                key={d.key}
                className={styles.clickableElement}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <rect
                  x={pad.left + slotW * idx}
                  y={pad.top}
                  width={slotW}
                  height={plotH + pad.bottom}
                  fill="transparent"
                />
                {/* Total active roster backdrop (absent portion) */}
                {activeMembersCount > 0 && (
                  <rect
                    x={cx - barW / 2}
                    y={totalTopY}
                    width={barW}
                    height={totalRosterH}
                    rx="4"
                    fill="#E5DFD2"
                    opacity={hoveredIdx !== null && !isHighlighted ? 0.65 : 1}
                  />
                )}
                {/* Present bar */}
                {presentH > 0 && (
                  <rect
                    x={cx - barW / 2}
                    y={presentTopY}
                    width={barW}
                    height={presentH}
                    rx="4"
                    fill={isHighlighted ? '#13223D' : '#2C4E78'}
                    opacity={hoveredIdx !== null && !isHighlighted ? 0.65 : 1}
                  />
                )}
                {d.value > 0 && (isHighlighted || data.length <= 8) && (
                  <text
                    x={cx}
                    y={Math.min(presentTopY, totalTopY) - 6}
                    textAnchor="middle"
                    className={
                      isHighlighted ? styles.axisLabelBold : styles.valueTopMuted
                    }
                  >
                    {d.value} ({d.pct ?? 0}%)
                  </text>
                )}
                <text
                  x={cx}
                  y={height - 10}
                  textAnchor="middle"
                  className={
                    isHighlighted ? styles.axisLabelBold : styles.axisLabelText
                  }
                >
                  {d.label}
                </text>
              </g>
            );
          })}

          {avgPresent > 0 && (
            <g>
              <line
                x1={pad.left}
                y1={avgY}
                x2={width - pad.right}
                y2={avgY}
                strokeDasharray="5 3"
                strokeWidth="1.5"
                className={styles.avgBenchmarkLine}
              />
              <text
                x={width - pad.right}
                y={avgY - 5}
                textAnchor="end"
                className={styles.avgBenchmarkText}
              >
                Avg Present: {avgPresent}
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className={styles.legendRow}>
        <span className={styles.legendItem}>
          <span className={styles.legendBoxNavy} />
          Present
        </span>
        <span className={styles.legendItem}>
          <span className={styles.legendBoxStone} />
          Absent (of active roster)
        </span>
        <span className={styles.legendItem}>
          <span className={styles.legendLineAvg} />
          Average Present
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. VERTICAL CLASSIFICATION COLUMN CHART (Members & Families Left Panel)
 * ============================================================================ */
export const ClassificationColumnChart: React.FC<{
  items: Array<{ label: string; count: number }>;
  totalMembers: number;
}> = ({ items, totalMembers }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (items.length === 0) {
    return (
      <div className={styles.emptyChartBox}>No classification records found.</div>
    );
  }

  const width = 520;
  const height = 224;
  const pad = { top: 26, right: 16, bottom: 42, left: 36 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxVal = Math.max(5, ...items.map((i) => i.count));
  const yCeiling = Math.ceil((maxVal * 1.15) / 5) * 5;
  const slotW = plotW / items.length;
  const barW = Math.min(48, Math.max(22, slotW * 0.48));
  const palette = ['#13223D', '#2C4E78', '#1E6B43', '#C8A24A', '#6B87A6'];

  const shortLabels: Record<string, string> = {
    'Baptized Member': 'Baptized',
    'Regular Attendee': 'Regular',
    'Youth / Young Adult': 'Youth / YA',
    'Sunday School': 'Sunday Sch.',
    Newcomer: 'Newcomer',
  };

  const activeIdx =
    hoveredIdx !== null
      ? hoveredIdx
      : items.reduce((best, cur, i, arr) => (cur.count > arr[best].count ? i : best), 0);
  const active = items[activeIdx];
  const activePct =
    totalMembers > 0 ? Math.round((active.count / totalMembers) * 100) : 0;

  return (
    <div className={styles.wrapper}>
      <div className={styles.readoutBar}>
        <div className={styles.readoutLeft}>
          <span className={styles.readoutSwatchBlue} />
          <span className={styles.readoutTitle}>{active.label}</span>
        </div>
        <span className={styles.readoutValue}>
          {active.count.toLocaleString()} members ({activePct}%)
        </span>
      </div>

      <div className={styles.svgContainer}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className={styles.svgFluid}
          role="img"
          aria-label="Membership classification vertical bar chart"
        >
          {[0, 0.5, 1].map((step) => {
            const y = pad.top + plotH * (1 - step);
            const val = Math.round(yCeiling * step);
            return (
              <g key={step}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  strokeDasharray={step === 0 ? undefined : '3 3'}
                  className={step === 0 ? styles.baselineLine : styles.gridLine}
                />
                <text
                  x={pad.left - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className={styles.axisLabelText}
                >
                  {val}
                </text>
              </g>
            );
          })}

          {items.map((item, idx) => {
            const cx = pad.left + slotW * idx + slotW / 2;
            const barH =
              item.count > 0 ? Math.max(4, (item.count / yCeiling) * plotH) : 0;
            const y = pad.top + plotH - barH;
            const pct =
              totalMembers > 0 ? Math.round((item.count / totalMembers) * 100) : 0;
            const isHighlighted = activeIdx === idx;
            const fill = palette[idx % palette.length];

            return (
              <g
                key={item.label}
                className={styles.clickableElement}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <rect
                  x={pad.left + slotW * idx}
                  y={pad.top}
                  width={slotW}
                  height={plotH + pad.bottom}
                  fill="transparent"
                />
                {barH > 0 && (
                  <rect
                    x={cx - barW / 2}
                    y={y}
                    width={barW}
                    height={barH}
                    rx="6"
                    fill={fill}
                    opacity={hoveredIdx !== null && !isHighlighted ? 0.55 : 1}
                  />
                )}
                <text
                  x={cx}
                  y={y - 6}
                  textAnchor="middle"
                  className={
                    isHighlighted ? styles.axisLabelBold : styles.valueTopMuted
                  }
                >
                  {item.count} ({pct}%)
                </text>
                <text
                  x={cx}
                  y={height - 14}
                  textAnchor="middle"
                  className={
                    isHighlighted ? styles.axisLabelBold : styles.axisLabelText
                  }
                >
                  {shortLabels[item.label] || item.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. SEGMENTED SVG DONUT RING CHART (Status Mix & Group Category Share)
 * ============================================================================ */
export interface DonutSlice {
  id: string;
  label: string;
  value: number;
  colorHex: string;
  dotColor: 'navy' | 'gold' | 'slate' | 'blue' | 'green';
}

export const DonutRingChart: React.FC<{
  slices: DonutSlice[];
  centerValue: string;
  centerLabel: string;
}> = ({ slices, centerValue, centerLabel }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const total = Math.max(
    1,
    slices.reduce((sum, s) => sum + s.value, 0)
  );

  const radius = 64;
  const strokeWidth = 20;
  const circumference = 2 * Math.PI * radius;

  let cumulativeFraction = 0;
  const segments = slices.map((slice) => {
    const fraction = slice.value / total;
    const dashLen = fraction * circumference;
    const gapLen = circumference - dashLen;
    const dashOffset = -cumulativeFraction * circumference;
    cumulativeFraction += fraction;
    return {
      ...slice,
      pct: Math.round(fraction * 1000) / 10,
      dashArray: `${dashLen.toFixed(2)} ${gapLen.toFixed(2)}`,
      dashOffset: dashOffset.toFixed(2),
    };
  });

  const activeSlice = segments.find((s) => s.id === hoveredId);

  return (
    <div className={styles.donutWrap}>
      <div className={styles.donutSvgWrap}>
        <svg
          viewBox="0 0 180 180"
          className={styles.donutSvg}
          role="img"
          aria-label={centerLabel}
        >
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke="#EDE9DF"
            strokeWidth={strokeWidth}
          />
          <g transform="rotate(-90 90 90)">
            {segments.map((seg) => {
              if (seg.value <= 0) return null;
              const isHighlighted = hoveredId === seg.id;
              return (
                <circle
                  key={seg.id}
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke={seg.colorHex}
                  strokeWidth={isHighlighted ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                  opacity={hoveredId && !isHighlighted ? 0.45 : 1}
                  className={styles.clickableElement}
                  onMouseEnter={() => setHoveredId(seg.id)}
                  onMouseLeave={() => setHoveredId(null)}
                />
              );
            })}
          </g>
          <text
            x="90"
            y="88"
            textAnchor="middle"
            className={styles.donutCenterValue}
          >
            {activeSlice ? activeSlice.value.toLocaleString() : centerValue}
          </text>
          <text
            x="90"
            y="105"
            textAnchor="middle"
            className={styles.donutCenterLabel}
          >
            {activeSlice ? `${activeSlice.pct}%` : centerLabel}
          </text>
        </svg>
      </div>

      <div className={styles.donutLegendList}>
        {segments.map((seg) => (
          <div
            key={seg.id}
            className={styles.donutLegendItem(hoveredId === seg.id)}
            onMouseEnter={() => setHoveredId(seg.id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            <span className={styles.donutLegendLeft}>
              <span className={styles.donutLegendDot(seg.dotColor)} />
              <span className={styles.donutLegendLabel}>{seg.label}</span>
            </span>
            <span>
              <span className={styles.donutLegendValue}>
                {seg.value.toLocaleString()}
              </span>
              <span className={styles.donutLegendPct}>({seg.pct}%)</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. LOLLIPOP / DOT-STEM CHART (Service Tenures by Church Role)
 * ============================================================================ */
export const RoleLollipopChart: React.FC<{
  items: Array<{ role: string; count: number }>;
}> = ({ items }) => {
  if (items.length === 0) {
    return (
      <div className={styles.emptyChartBox}>No leadership role records found.</div>
    );
  }

  const maxVal = Math.max(1, ...items.map((i) => i.count));
  const seniorRoles = new Set(['Senior Pastor', 'Associate Pastor', 'Elder']);

  return (
    <div className={styles.lollipopList}>
      {items.map((item) => {
        const ratio = item.count / maxVal;
        const xEnd = 12 + ratio * 176;
        const isSenior = seniorRoles.has(item.role);
        const accent = isSenior ? '#9A701C' : '#13223D';

        return (
          <div key={item.role} className={styles.lollipopRow}>
            <span className={styles.lollipopLabel} title={item.role}>
              {item.role}
            </span>
            <svg
              viewBox="0 0 220 28"
              className={styles.lollipopSvg}
              role="img"
              aria-label={`${item.role}: ${item.count}`}
            >
              <line
                x1="4"
                y1="14"
                x2="192"
                y2="14"
                stroke="#EAE5DA"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="4"
                y1="14"
                x2={xEnd}
                y2="14"
                stroke={accent}
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx={xEnd} cy="14" r="10.5" fill={accent} />
              <text
                x={xEnd}
                y="14.5"
                textAnchor="middle"
                dominantBaseline="middle"
                className={styles.lollipopNodeText}
              >
                {item.count}
              </text>
            </svg>
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 7. SEMI-CIRCULAR REACH GAUGE (Groups Tab Congregation Reach)
 * ============================================================================ */
export const RadialReachGauge: React.FC<{
  percent: number;
}> = ({ percent }) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = 58;
  const arcLen = Math.PI * r;
  const fillLen = (clamped / 100) * arcLen;

  return (
    <div className={styles.gaugeWrap}>
      <svg
        viewBox="0 0 160 88"
        className={styles.gaugeSvg}
        role="img"
        aria-label={`Congregation reach ${clamped}%`}
      >
        <path
          d={`M ${80 - r} 74 A ${r} ${r} 0 0 1 ${80 + r} 74`}
          fill="none"
          stroke="#E4DFD4"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d={`M ${80 - r} 74 A ${r} ${r} 0 0 1 ${80 + r} 74`}
          fill="none"
          stroke="#1E6B43"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${fillLen.toFixed(1)} ${arcLen.toFixed(1)}`}
        />
        <text
          x="80"
          y="63"
          textAnchor="middle"
          className={styles.gaugePctText}
        >
          {clamped}%
        </text>
        <text
          x="80"
          y="78"
          textAnchor="middle"
          className={styles.gaugeSubText}
        >
          Connected
        </text>
      </svg>
    </div>
  );
};

/* ============================================================================
 * 8. PAIRED COLLECTIONS vs EXPENSES COLUMN CHART (Events Finance Tab)
 * ============================================================================ */
export interface EventFinanceBarItem {
  id: string;
  label: string;
  fullTitle: string;
  collected: number;
  spent: number;
  net: number;
}

export const EventsGroupedBarChart: React.FC<{
  items: EventFinanceBarItem[];
}> = ({ items }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (items.length === 0) {
    return (
      <div className={styles.emptyChartBox}>
        No event finance totals to chart for the current filter.
      </div>
    );
  }

  const visibleItems = items.slice(0, 8);
  const width = 680;
  const height = 228;
  const pad = { top: 24, right: 18, bottom: 36, left: 48 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxVal = Math.max(
    1000,
    ...visibleItems.flatMap((it) => [it.collected, it.spent])
  );
  const yCeiling = Math.ceil((maxVal * 1.15) / 1000) * 1000;
  const slotW = plotW / visibleItems.length;
  const barW = Math.min(26, Math.max(10, slotW * 0.24));

  const activeIdx = hoveredIdx !== null ? hoveredIdx : 0;
  const active = visibleItems[activeIdx];

  return (
    <div className={styles.wrapper}>
      <div className={styles.readoutBar}>
        <div className={styles.readoutLeft}>
          <span className={styles.readoutSwatchGreen} />
          <span className={styles.readoutTitle}>{active.fullTitle}</span>
        </div>
        <span className={styles.readoutValueGreen}>
          +{formatCurrency(active.collected)} / −{formatCurrency(active.spent)} (Net:{' '}
          {formatCurrency(active.net)})
        </span>
      </div>

      <div className={styles.svgContainer}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className={styles.svgFluid}
          role="img"
          aria-label="Collections versus expenses grouped column chart"
        >
          {[0, 0.5, 1].map((step) => {
            const y = pad.top + plotH * (1 - step);
            const val = Math.round(yCeiling * step);
            return (
              <g key={step}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  strokeDasharray={step === 0 ? undefined : '3 3'}
                  className={step === 0 ? styles.baselineLine : styles.gridLine}
                />
                <text
                  x={pad.left - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className={styles.axisLabelText}
                >
                  {formatCompactPeso(val)}
                </text>
              </g>
            );
          })}

          {visibleItems.map((it, idx) => {
            const cx = pad.left + slotW * idx + slotW / 2;
            const colH =
              it.collected > 0 ? Math.max(4, (it.collected / yCeiling) * plotH) : 0;
            const expH =
              it.spent > 0 ? Math.max(4, (it.spent / yCeiling) * plotH) : 0;
            const isHighlighted = activeIdx === idx;
            const shortLabel =
              it.label.length > 14 ? `${it.label.slice(0, 12)}…` : it.label;

            return (
              <g
                key={it.id}
                className={styles.clickableElement}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <rect
                  x={pad.left + slotW * idx}
                  y={pad.top}
                  width={slotW}
                  height={plotH + pad.bottom}
                  fill="transparent"
                />
                {colH > 0 && (
                  <rect
                    x={cx - barW - 2}
                    y={pad.top + plotH - colH}
                    width={barW}
                    height={colH}
                    rx="4"
                    fill="#1E6B43"
                    opacity={hoveredIdx !== null && !isHighlighted ? 0.55 : 1}
                  />
                )}
                {expH > 0 && (
                  <rect
                    x={cx + 2}
                    y={pad.top + plotH - expH}
                    width={barW}
                    height={expH}
                    rx="4"
                    fill="#B4433A"
                    opacity={hoveredIdx !== null && !isHighlighted ? 0.55 : 1}
                  />
                )}
                <text
                  x={cx}
                  y={height - 12}
                  textAnchor="middle"
                  className={
                    isHighlighted ? styles.axisLabelBold : styles.axisLabelText
                  }
                >
                  {shortLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className={styles.legendRow}>
        <span className={styles.legendItem}>
          <span className={styles.legendBoxGreen} />
          Collections
        </span>
        <span className={styles.legendItem}>
          <span className={styles.legendBoxRed} />
          Expenses
        </span>
      </div>
    </div>
  );
};
