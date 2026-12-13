import React, { useState } from 'react';
import {
  CalendarCheck2,
  Check,
  Coins,
  Copy,
  FileCode2,
  LayoutGrid,
  Plus,
  Printer,
  QrCode,
  Search,
  Users,
} from 'lucide-react';
import { designSystemViewStyles as styles } from '../styles/DesignSystemView.styles';

interface DesignSystemViewProps {
  churchName: string;
  onNotify: (message: string) => void;
}

interface ColorSwatch {
  token: string;
  name: string;
  hex: string;
  usage: string;
  lightText?: boolean;
}

const COLOR_GROUPS: Array<{ title: string; swatches: ColorSwatch[] }> = [
  {
    title: 'Deep Navy Brand & Sidebar',
    swatches: [
      {
        token: 'navy/primary',
        name: 'Deep Navy',
        hex: '#13223D',
        usage: 'Sidebar bg, Primary CTA, Form Masthead',
        lightText: true,
      },
      {
        token: 'navy/hover',
        name: 'Navy Mid Hover',
        hex: '#1B2D4F',
        usage: 'Primary button hover, secondary KPI accents',
        lightText: true,
      },
      {
        token: 'navy/active-nav',
        name: 'Active Nav Tile',
        hex: '#1F355E',
        usage: 'Active sidebar item fill',
        lightText: true,
      },
      {
        token: 'navy/footer',
        name: 'Deepest Navy',
        hex: '#0E1A30',
        usage: 'Sidebar bottom Congregation Registry block',
        lightText: true,
      },
      {
        token: 'blue/chart-bar',
        name: 'Royal Slate Blue',
        hex: '#1E3A66',
        usage: 'Attendance & enrollment bar chart fill',
        lightText: true,
      },
      {
        token: 'blue/secondary',
        name: 'Mid Blue',
        hex: '#2C4E78',
        usage: 'KPI top accent bar & secondary charts',
        lightText: true,
      },
      {
        token: 'blue/muted',
        name: 'Steel Blue',
        hex: '#6B87A6',
        usage: 'Search icons, subtle chart details',
        lightText: true,
      },
    ],
  },
  {
    title: 'Warm Ivory Surfaces & Borders',
    swatches: [
      {
        token: 'surface/canvas',
        name: 'Warm Ivory Canvas',
        hex: '#F7F5F0',
        usage: 'Main workspace background',
      },
      {
        token: 'surface/card',
        name: 'Pure White Card',
        hex: '#FFFFFF',
        usage: 'Cards, modals, TopBar, active pills',
      },
      {
        token: 'surface/soft-bar',
        name: 'Ivory Soft',
        hex: '#FAF8F4',
        usage: 'Card sub-headers, pagination, row hover',
      },
      {
        token: 'surface/table-head',
        name: 'Ivory Table Header',
        hex: '#F2EFE7',
        usage: 'Table column headers',
      },
      {
        token: 'surface/pill-track',
        name: 'Ivory Track',
        hex: '#ECE8DE',
        usage: 'Segmented control tracks & hover pills',
      },
      {
        token: 'border/warm',
        name: 'Warm Border',
        hex: '#E4DFD4',
        usage: 'Card, input & TopBar 1px borders',
      },
      {
        token: 'border/divider',
        name: 'Row Divider',
        hex: '#EDE9DF',
        usage: 'Table row dividers & subtle gridlines',
      },
    ],
  },
  {
    title: 'Royal Gold Accents',
    swatches: [
      {
        token: 'gold/primary',
        name: 'Royal Gold',
        hex: '#C8A24A',
        usage: 'Line charts, sidebar emblem, accent bars',
      },
      {
        token: 'gold/light',
        name: 'Soft Gold',
        hex: '#E8C97A',
        usage: 'Active icons & badges on dark navy',
      },
      {
        token: 'gold/dark-text',
        name: 'Antique Gold Text',
        hex: '#9A701C',
        usage: 'Financial amounts, warnings, icons',
        lightText: true,
      },
      {
        token: 'gold/tint',
        name: 'Gold Tint Fill',
        hex: '#FAF3E0',
        usage: 'Active giving card & unread reminder fill',
      },
    ],
  },
  {
    title: 'Typography & Semantic Status',
    swatches: [
      {
        token: 'text/primary',
        name: 'Ink Navy',
        hex: '#101B2E',
        usage: 'Headings, primary labels, KPI numbers',
        lightText: true,
      },
      {
        token: 'text/secondary',
        name: 'Slate Body',
        hex: '#2B3A52',
        usage: 'Form labels, table text',
        lightText: true,
      },
      {
        token: 'text/muted',
        name: 'Muted Slate',
        hex: '#5E708A',
        usage: 'Subtitles, metadata, timestamps',
        lightText: true,
      },
      {
        token: 'status/present',
        name: 'Emerald Text',
        hex: '#1E6B43',
        usage: 'Present, Active, Sent status',
        lightText: true,
      },
      {
        token: 'status/present-bg',
        name: 'Emerald Soft Fill',
        hex: '#E9F5EE',
        usage: 'Present row highlight & success banner',
      },
      {
        token: 'status/danger',
        name: 'Crimson Alert',
        hex: '#B4433A',
        usage: 'Delete actions & deceased/alert labels',
        lightText: true,
      },
    ],
  },
];

const FIGMA_FRAMES = [
  { id: '01', name: 'Dashboard', size: '1440 × 900', notes: 'Period bar, 4 KPI cards, Attendance & Giving graphs, Follow-up & Birthdays' },
  { id: '02', name: 'Attendance & QR', size: '1440 × 900', notes: 'QR Code Check-In vs Manual Checking (Action only in Manual mode)' },
  { id: '03', name: 'Members Directory', size: '1440 × 900', notes: 'Active/Inactive + Deceased/Transferred filters, full member table' },
  { id: '04', name: 'Families', size: '1440 × 900', notes: 'Household cards grouped by family with quick status selector' },
  { id: '05', name: 'Service Tenures', size: '1440 × 900', notes: 'Pastors, elders & workers duration until replaced + timeline' },
  { id: '06', name: 'Groups & Ministries', size: '1440 × 900', notes: 'KPI strip + Split directory & enrolled roster' },
  { id: '07', name: 'Giving Records', size: '1440 × 900', notes: 'Whole-congregation giving types (Tithes, Love, Mission, Building, etc.)' },
  { id: '08', name: 'Reports & Summaries', size: '1440 × 900', notes: '5 report tabs with graphs + Print & Excel Board Pack export' },
  { id: '09', name: 'Settings', size: '1440 × 900', notes: 'MZCAF church profile, attendance rules, JSON backup & reset' },
  { id: '10', name: 'Modal · Church Membership Data Form', size: '672 × auto', notes: 'MZCAF masthead + personal/ministry fields + For Church Office Use' },
];

export const DesignSystemView: React.FC<DesignSystemViewProps> = ({
  churchName,
  onNotify,
}) => {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [sampleMode, setSampleMode] = useState<'qr' | 'manual'>('qr');

  const copyHex = (hex: string, name: string) => {
    navigator.clipboard?.writeText(hex);
    setCopiedHex(hex);
    onNotify(`Copied ${name} (${hex}) to clipboard.`);
    window.setTimeout(() => {
      setCopiedHex((prev) => (prev === hex ? null : prev));
    }, 1800);
  };

  const handleCopyFigmaTokensJson = () => {
    const tokens = {
      brand: churchName,
      theme: 'Option 1 — Deep Navy + Warm Ivory + Royal Gold',
      layout: {
        desktopFrame: '1440x900',
        sidebarWidth: '248px',
        topBarHeight: '64px',
        contentPadding: '24px',
        cardRadius: '12px',
        controlRadius: '8px',
      },
      typography: {
        display: 'Plus Jakarta Sans',
        body: 'DM Sans',
        mono: 'JetBrains Mono',
      },
      colors: Object.fromEntries(
        COLOR_GROUPS.flatMap((g) =>
          g.swatches.map((s) => [s.token, s.hex])
        )
      ),
    };
    navigator.clipboard?.writeText(JSON.stringify(tokens, null, 2));
    onNotify('Copied complete Figma Variables JSON to clipboard.');
  };

  return (
    <div className={styles.container}>
      {/* Header Banner */}
      <div className={styles.bannerCard}>
        <div>
          <p className={styles.bannerKicker}>
            Reference Sheet for Figma
          </p>
          <h2 className={styles.bannerTitle}>
            {churchName} — Design System & Style Guide
          </h2>
          <p className={styles.bannerSubtitle}>
            Click any color swatch to copy its hex code, screenshot this page as a Figma reference board, or copy the JSON tokens.
          </p>
        </div>

        <div className={styles.bannerActions}>
          <button
            type="button"
            onClick={() => window.print()}
            className={styles.secondaryBtn}
          >
            <Printer className={styles.secondaryBtnIcon} />
            <span>Print / Save PDF</span>
          </button>
          <button
            type="button"
            onClick={handleCopyFigmaTokensJson}
            className={styles.primaryBtn}
          >
            <FileCode2 className={styles.primaryBtnIcon} />
            <span>Copy Figma Tokens JSON</span>
          </button>
        </div>
      </div>

      {/* Layout & Grid Specs */}
      <div className={styles.specsGrid}>
        {[
          { label: 'Desktop Frame', value: '1440 × 900' },
          { label: 'Sidebar Width', value: '248 px' },
          { label: 'TopBar Height', value: '64 px' },
          { label: 'Outer Padding', value: '24 px' },
          { label: 'Card Radius', value: '12 px' },
          { label: 'Button / Input', value: '8 px' },
        ].map((spec) => (
          <div
            key={spec.label}
            className={styles.specCard}
          >
            <p className={styles.specLabel}>{spec.label}</p>
            <p className={styles.specValue}>
              {spec.value}
            </p>
          </div>
        ))}
      </div>

      {/* Color Swatches */}
      <section className={styles.sectionCard}>
        <div className={styles.sectionHeaderBetween}>
          <div>
            <h3 className={styles.sectionTitle}>
              1. Color Palette (Option 1: Deep Navy + Warm Ivory + Royal Gold)
            </h3>
            <p className={styles.sectionSubtitle}>
              Click any swatch card to copy its exact HEX code into Figma.
            </p>
          </div>
        </div>

        <div className={styles.groupsStack}>
          {COLOR_GROUPS.map((group) => (
            <div key={group.title} className={styles.groupBlock}>
              <h4 className={styles.groupTitle}>
                {group.title}
              </h4>
              <div className={styles.swatchesGrid}>
                {group.swatches.map((swatch) => {
                  const isCopied = copiedHex === swatch.hex;
                  return (
                    <button
                      key={swatch.token}
                      type="button"
                      onClick={() => copyHex(swatch.hex, swatch.name)}
                      className={styles.swatchButton}
                    >
                      <div
                        className={styles.swatchBanner}
                        style={styles.swatchBannerStyle(swatch.hex)}
                      >
                        <span
                          className={styles.swatchHexText(swatch.lightText)}
                        >
                          {swatch.hex}
                        </span>
                        <span
                          className={styles.swatchCopyBadge(swatch.lightText)}
                        >
                          {isCopied ? (
                            <>
                              <Check className={styles.swatchCheckIcon} />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className={styles.swatchCopyIcon} />
                              Copy
                            </>
                          )}
                        </span>
                      </div>
                      <div className={styles.swatchBody}>
                        <div className={styles.swatchMetaRow}>
                          <span className={styles.swatchName}>
                            {swatch.name}
                          </span>
                          <span className={styles.swatchToken}>
                            {swatch.token}
                          </span>
                        </div>
                        <p className={styles.swatchUsage}>
                          {swatch.usage}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Typography Scale */}
      <section className={styles.typographyCard}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.sectionTitle}>
            2. Typography Styles (Google Fonts — Free in Figma)
          </h3>
          <p className={styles.sectionSubtitle}>
            Use Plus Jakarta Sans for headings, DM Sans for UI copy, and JetBrains Mono for metrics & QR IDs.
          </p>
        </div>

        <div className={styles.typographyList}>
          <div className={styles.typographyRow}>
            <div>
              <p className={styles.typeDisplaySample}>
                Mount Zion Christian Alliance Fellowship
              </p>
              <p className={styles.typeDescription}>Display / KPI Hero Heading</p>
            </div>
            <span className={styles.typeSpecBadge}>
              Plus Jakarta Sans · Bold 700 · 24px
            </span>
          </div>

          <div className={styles.typographyRow}>
            <div>
              <p className={styles.typeHeadingSample}>
                Sunday Attendance & QR Check-In
              </p>
              <p className={styles.typeDescription}>TopBar Title & Section Cards</p>
            </div>
            <span className={styles.typeSpecBadge}>
              Plus Jakarta Sans · SemiBold 600 · 16px
            </span>
          </div>

          <div className={styles.typographyRow}>
            <div>
              <p className={styles.typeBodySample}>
                BLISS Site, Lenienza, Pagadian City, 7016 Zamboanga del Sur
              </p>
              <p className={styles.typeDescription}>Body Text, Table Cells & Form Labels</p>
            </div>
            <span className={styles.typeSpecBadge}>
              DM Sans · Regular/Medium · 14px / 12px
            </span>
          </div>

          <div className={styles.typographyRow}>
            <div>
              <p className={styles.typeMonoSample}>
                ₱148,500 · SL-0001 · 2026-11-15
              </p>
              <p className={styles.typeDescription}>Currency, Member QR Codes, Dates & Counts</p>
            </div>
            <span className={styles.typeSpecBadge}>
              JetBrains Mono · Tabular · 12px–24px
            </span>
          </div>
        </div>
      </section>

      {/* Core Components Specimen */}
      <section className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.sectionTitle}>
            3. Core UI Component Specimens
          </h3>
          <p className={styles.sectionSubtitle}>
            Live reference components for buttons, KPI cards, segmented toggles, inputs, and table rows.
          </p>
        </div>

        {/* Buttons & Toggles */}
        <div className={styles.specimenGroup}>
          <p className={styles.groupTitle}>
            Buttons & Segmented Controls
          </p>
          <div className={styles.specimenTray}>
            <button
              type="button"
              className={styles.specimenPrimaryBtn}
            >
              <Plus className={styles.primaryBtnIcon} />
              <span>Register Member</span>
            </button>

            <button
              type="button"
              className={styles.specimenSecondaryBtn}
            >
              <span>Secondary Button</span>
            </button>

            <span className={styles.specimenOfficeBadge}>
              For Church Office Use
            </span>

            <div className={styles.segmentedTrack}>
              <button
                type="button"
                onClick={() => setSampleMode('qr')}
                className={styles.segmentedQrBtn(sampleMode === 'qr')}
              >
                <QrCode className={styles.segmentedIcon} />
                <span>QR Check-In</span>
              </button>
              <button
                type="button"
                onClick={() => setSampleMode('manual')}
                className={styles.segmentedManualBtn(sampleMode === 'manual')}
              >
                Manual Checking
              </button>
            </div>
          </div>
        </div>

        {/* KPI Cards Sample */}
        <div className={styles.specimenGroup}>
          <p className={styles.groupTitle}>
            KPI Summary Cards (3px Top Border Accents)
          </p>
          <div className={styles.kpiSampleGrid}>
            <div className={styles.kpiCardNavy}>
              <div className={styles.kpiInner}>
                <div>
                  <p className={styles.kpiLabel}>Active Members</p>
                  <p className={styles.kpiValueNavyDark}>
                    692
                  </p>
                </div>
                <div className={styles.kpiIconBoxNavy}>
                  <Users className={styles.kpiIcon} />
                </div>
              </div>
            </div>

            <div className={styles.kpiCardBlue}>
              <div className={styles.kpiInner}>
                <div>
                  <p className={styles.kpiLabel}>Sunday Attendance</p>
                  <p className={styles.kpiValueNavy}>
                    578
                  </p>
                </div>
                <div className={styles.kpiIconBoxBlue}>
                  <CalendarCheck2 className={styles.kpiIcon} />
                </div>
              </div>
            </div>

            <div className={styles.kpiCardGold}>
              <div className={styles.kpiInner}>
                <div>
                  <p className={styles.kpiLabel}>Total Giving</p>
                  <p className={styles.kpiValueGold}>
                    ₱148,500
                  </p>
                </div>
                <div className={styles.kpiIconBoxGold}>
                  <Coins className={styles.kpiIcon} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Inputs & Sample Table */}
        <div className={styles.specimenLowerGrid}>
          <div className={styles.inputsCard}>
            <p className={styles.groupTitle}>
              Inputs & Status Badges
            </p>
            <div className={styles.searchWrap}>
              <Search className={styles.searchIcon} />
              <input
                type="text"
                readOnly
                value="Search member name, family, or QR ID..."
                className={styles.searchInput}
              />
            </div>
            <div className={styles.badgesRow}>
              <span className={styles.badgeSuccess}>
                Present · Active
              </span>
              <span className={styles.badgeWarning}>
                Transferred · Pending
              </span>
              <span className={styles.badgeDanger}>
                Deceased · Alert
              </span>
            </div>
          </div>

          <div className={styles.sampleTableCard}>
            <div className={styles.sampleTableHeader}>
              <span>Sample Warm Ivory Table</span>
              <span>Status</span>
            </div>
            <div className={styles.sampleTableBody}>
              <div className={styles.sampleRowPresent}>
                <span className={styles.sampleRowName}>
                  Pastor Ricardo Pangilinan · SL-0001
                </span>
                <span className={styles.sampleRowPresentStatus}>Present</span>
              </div>
              <div className={styles.sampleRowDefault}>
                <span className={styles.sampleRowName}>
                  Grace Dela Cruz · SL-0024
                </span>
                <span className={styles.sampleRowAbsentStatus}>Absent</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Figma Frames Checklist */}
      <section className={styles.checklistSection}>
        <div className={styles.checklistHeader}>
          <LayoutGrid className={styles.checklistIcon} />
          <h3 className={styles.checklistTitle}>
            4. Complete Figma Frames Checklist (10 Screens / Overlays)
          </h3>
        </div>
        <div className={styles.tableOverflow}>
          <table className={styles.table}>
            <thead className={styles.thead}>
              <tr className={styles.theadRow}>
                <th className={styles.th}>Frame #</th>
                <th className={styles.th}>Figma Frame Name</th>
                <th className={styles.th}>Dimensions</th>
                <th className={styles.th}>Key Components Included</th>
              </tr>
            </thead>
            <tbody className={styles.tbody}>
              {FIGMA_FRAMES.map((frame) => (
                <tr key={frame.id} className={styles.tr}>
                  <td className={styles.tdId}>
                    {frame.id}
                  </td>
                  <td className={styles.tdName}>
                    {frame.name}
                  </td>
                  <td className={styles.tdSize}>
                    {frame.size}
                  </td>
                  <td className={styles.tdNotes}>
                    {frame.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
