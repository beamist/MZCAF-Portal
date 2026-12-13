import React, { useEffect, useState } from 'react';
import { comboChartStyles } from '../styles/ComboChart.styles';

export interface ComboChartPoint {
  label: string;
  subLabel: string;
  value: number;
  date?: string;
}

interface ComboChartProps {
  data: ComboChartPoint[];
  barColor: string;
  barHoverColor: string;
  lineColor: string;
  valueFormatter: (val: number) => string;
  shortValueFormatter: (val: number) => string;
  barLegendLabel: string;
  lineLegendLabel: string;
  defaultStyle?: 'both' | 'bar' | 'line';
  showStyleToggle?: boolean;
  onPointClick?: (point: ComboChartPoint) => void;
}

export const ComboChart: React.FC<ComboChartProps> = ({
  data,
  barColor,
  barHoverColor,
  lineColor,
  valueFormatter,
  shortValueFormatter,
  barLegendLabel,
  lineLegendLabel,
  defaultStyle = 'both',
  showStyleToggle = true,
  onPointClick,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [chartStyle, setChartStyle] = useState<'both' | 'bar' | 'line'>(
    defaultStyle
  );

  useEffect(() => {
    setChartStyle(defaultStyle);
  }, [defaultStyle]);

  const rawMax = Math.max(1, ...data.map((d) => d.value));
  const maxVal = Math.ceil(rawMax * 1.12);

  const count = data.length;
  const pointCoords = data.map((pt, idx) => ({
    x: ((idx + 0.5) / count) * 1000,
    y: 100 - (pt.value / maxVal) * 100,
  }));

  const linePoints = pointCoords
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  const areaPoints =
    pointCoords.length > 0
      ? `${pointCoords[0].x.toFixed(1)},100 ${linePoints} ${pointCoords[
          pointCoords.length - 1
        ].x.toFixed(1)},100`
      : '';

  return (
    <div className={comboChartStyles.root}>
      {/* Legend + Optional Display Toggle */}
      <div className={comboChartStyles.headerRow}>
        <div className={comboChartStyles.legendGroup}>
          {(chartStyle === 'both' || chartStyle === 'bar') && (
            <span className={comboChartStyles.legendItem}>
              <span
                className={comboChartStyles.legendBarSwatch}
                style={comboChartStyles.swatchColor(barColor)}
              />
              <span>{barLegendLabel}</span>
            </span>
          )}
          {(chartStyle === 'both' || chartStyle === 'line') && (
            <span className={comboChartStyles.legendItem}>
              <span
                className={comboChartStyles.legendLineSwatch}
                style={comboChartStyles.swatchColor(lineColor)}
              />
              <span>{lineLegendLabel}</span>
            </span>
          )}
        </div>

        {showStyleToggle && (
          <div className={comboChartStyles.toggleTrack}>
            <button
              type="button"
              onClick={() => setChartStyle('both')}
              className={comboChartStyles.toggleButton(chartStyle === 'both')}
            >
              Bar & Line
            </button>
            <button
              type="button"
              onClick={() => setChartStyle('bar')}
              className={comboChartStyles.toggleButton(chartStyle === 'bar')}
            >
              Bar
            </button>
            <button
              type="button"
              onClick={() => setChartStyle('line')}
              className={comboChartStyles.toggleButton(chartStyle === 'line')}
            >
              Line
            </button>
          </div>
        )}
      </div>

      {/* Plot Canvas */}
      <div className={comboChartStyles.plotWrapper}>
        {/* Y-Axis Scale */}
        <div className={comboChartStyles.yAxis}>
          <span>{shortValueFormatter(maxVal)}</span>
          <span>{shortValueFormatter(Math.round(maxVal * 0.5))}</span>
          <span>0</span>
        </div>

        <div className={comboChartStyles.plotColumn}>
          <div className={comboChartStyles.plotArea}>
            {/* Subtle horizontal grid lines */}
            <div className={comboChartStyles.gridOverlay}>
              <div className={comboChartStyles.gridLine} />
              <div className={comboChartStyles.gridLine} />
              <div className={comboChartStyles.gridLine} />
              <div />
            </div>

            {/* Bars layer */}
            <div className={comboChartStyles.barsLayer}>
              {data.map((pt, idx) => {
                const heightPct =
                  pt.value === 0
                    ? 0
                    : Math.max(3, (pt.value / maxVal) * 100);
                const isHovered = hoveredIdx === idx;
                return (
                  <div
                    key={pt.label}
                    className={comboChartStyles.barSlot}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  >
                    {isHovered && (
                      <div className={comboChartStyles.tooltip}>
                        {valueFormatter(pt.value)} · {pt.subLabel}
                      </div>
                    )}

                    {(chartStyle === 'both' || chartStyle === 'bar') && (
                      <button
                        type="button"
                        onClick={() => onPointClick && onPointClick(pt)}
                        className={comboChartStyles.barButton}
                        style={comboChartStyles.barStyle(
                          heightPct,
                          pt.value,
                          isHovered,
                          barColor,
                          barHoverColor,
                          chartStyle
                        )}
                        aria-label={`${pt.label}: ${valueFormatter(pt.value)}`}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Overlaid / Standalone Line Graph layer */}
            {(chartStyle === 'both' || chartStyle === 'line') && count > 0 && (
              <div className={comboChartStyles.lineLayer}>
                <svg
                  viewBox="0 0 1000 100"
                  preserveAspectRatio="none"
                  className={comboChartStyles.lineSvg}
                >
                  {chartStyle === 'line' && areaPoints && (
                    <polygon
                      fill={lineColor}
                      fillOpacity="0.14"
                      points={areaPoints}
                    />
                  )}
                  <polyline
                    fill="none"
                    stroke={lineColor}
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    points={linePoints}
                  />
                </svg>

                {/* Crisp circular nodes */}
                {data.map((pt, idx) => {
                  const leftPct = ((idx + 0.5) / count) * 100;
                  const topPct = 100 - (pt.value / maxVal) * 100;
                  const isHovered = hoveredIdx === idx;
                  return (
                    <button
                      key={`node-${pt.label}`}
                      type="button"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      onClick={() => onPointClick && onPointClick(pt)}
                      style={comboChartStyles.nodePosition(
                        leftPct,
                        topPct,
                        lineColor
                      )}
                      className={comboChartStyles.lineNode(isHovered)}
                      aria-label={`${pt.label} line point: ${valueFormatter(
                        pt.value
                      )}`}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* X-Axis Labels */}
          <div className={comboChartStyles.xAxisRow}>
            {data.map((pt) => (
              <div
                key={`lbl-${pt.label}`}
                className={comboChartStyles.xAxisLabel}
              >
                {pt.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
