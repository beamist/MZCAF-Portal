import React, { useEffect, useMemo, useState } from 'react';
import { Download, FileSpreadsheet, Search, X } from 'lucide-react';
import {
  downloadWorkbookFromSpec,
  WorkbookExportSpec,
} from '../utils/excelExport';
import { PaginationBar } from './PaginationBar';
import { reportPreviewModalStyles as styles } from '../styles/ReportPreviewModal.styles';

interface ReportPreviewModalProps {
  spec: WorkbookExportSpec | null;
  filterSlot?: React.ReactNode;
  onClose: () => void;
  onDownloaded: (toastLabel: string) => void;
}

export const ReportPreviewModal: React.FC<ReportPreviewModalProps> = ({
  spec,
  filterSlot,
  onClose,
  onDownloaded,
}) => {
  const [activeSheetIdx, setActiveSheetIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  useEffect(() => {
    setActiveSheetIdx(0);
    setSearchQuery('');
    setCurrentPage(1);
  }, [spec?.id, spec?.fileName]);

  useEffect(() => {
    if (!spec) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [spec, onClose]);

  const activeSheet = useMemo(() => {
    if (!spec || spec.sheets.length === 0) return null;
    return spec.sheets[Math.min(activeSheetIdx, spec.sheets.length - 1)];
  }, [spec, activeSheetIdx]);

  const columns = useMemo(() => {
    if (!activeSheet || activeSheet.rows.length === 0) return [];
    const seen = new Set<string>();
    const ordered: string[] = [];
    for (const row of activeSheet.rows.slice(0, 20)) {
      for (const key of Object.keys(row)) {
        if (!seen.has(key)) {
          seen.add(key);
          ordered.push(key);
        }
      }
    }
    return ordered;
  }, [activeSheet]);

  const numericColumns = useMemo(() => {
    const set = new Set<string>();
    if (!activeSheet) return set;
    for (const col of columns) {
      const sample = activeSheet.rows.find(
        (r) => r[col] !== undefined && r[col] !== ''
      );
      if (sample && typeof sample[col] === 'number') {
        set.add(col);
      }
    }
    return set;
  }, [activeSheet, columns]);

  const filteredRows = useMemo(() => {
    if (!activeSheet) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeSheet.rows;
    return activeSheet.rows.filter((row) =>
      columns.some((col) => {
        const val = row[col];
        return val !== undefined && String(val).toLowerCase().includes(q);
      })
    );
  }, [activeSheet, columns, searchQuery]);

  if (!spec || !activeSheet) return null;

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pageStartIdx = (safePage - 1) * pageSize;
  const paginatedRows = filteredRows.slice(pageStartIdx, pageStartIdx + pageSize);

  const handleConfirmDownload = () => {
    downloadWorkbookFromSpec(spec);
    onDownloaded(spec.toastLabel);
    onClose();
  };

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-preview-title"
      onClick={onClose}
    >
      <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIconBox}>
              <FileSpreadsheet className={styles.headerIcon} />
            </div>
            <div className={styles.titleGroup}>
              <h3 id="report-preview-title" className={styles.title}>
                Preview: {spec.title}
              </h3>
              <p className={styles.subtitle}>{spec.subtitle}</p>
              <div className={styles.fileMeta}>
                <span>{spec.fileName}</span>
                <span className={styles.fileSeparator} aria-hidden="true">
                  ·
                </span>
                <span>
                  {spec.sheets.length}{' '}
                  {spec.sheets.length === 1 ? 'sheet' : 'sheets'}
                </span>
                <span className={styles.fileSeparator} aria-hidden="true">
                  ·
                </span>
                <span>
                  {activeSheet.rows.length.toLocaleString()} rows in active sheet
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close report preview"
            className={styles.closeBtn}
          >
            <X className={styles.closeIcon} />
          </button>
        </div>

        {/* Optional Interactive Export Filter Bar */}
        {filterSlot && <div className={styles.filterBar}>{filterSlot}</div>}

        {/* Sheet Tabs + Live Filter */}
        <div className={styles.controlsBar}>
          {spec.sheets.length > 1 ? (
            <div className={styles.sheetTabsWrap}>
              {spec.sheets.map((sheet, idx) => {
                const isActive = idx === activeSheetIdx;
                return (
                  <button
                    key={sheet.name}
                    type="button"
                    onClick={() => {
                      setActiveSheetIdx(idx);
                      setCurrentPage(1);
                    }}
                    className={styles.sheetTabBtn(isActive)}
                  >
                    <span>{sheet.name}</span>
                    <span className={styles.sheetCountText(isActive)}>
                      ({sheet.rows.length.toLocaleString()})
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className={styles.singleSheetLabel}>
              <span>Sheet: {activeSheet.name}</span>
              <span className={styles.singleSheetCount}>
                ({activeSheet.rows.length.toLocaleString()} rows)
              </span>
            </div>
          )}

          <div className={styles.searchBoxWrap}>
            <Search className={styles.searchIcon} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search preview rows..."
              className={styles.searchInput}
            />
          </div>
        </div>

        {/* Spreadsheet Table Preview */}
        <div className={styles.bodyScroll}>
          {filteredRows.length === 0 ? (
            <div className={styles.emptyState}>
              <FileSpreadsheet className={styles.emptyIcon} />
              <p className={styles.emptyTitle}>
                {activeSheet.rows.length === 0
                  ? 'No records available in this period'
                  : 'No rows match your search filter'}
              </p>
              <p className={styles.emptySub}>
                {activeSheet.rows.length === 0
                  ? 'Try switching the reporting month or year before exporting.'
                  : 'Clear the search box to view all spreadsheet rows.'}
              </p>
            </div>
          ) : (
            <table className={styles.table}>
              <thead className={styles.thead}>
                <tr className={styles.thRow}>
                  <th className={styles.thIndex}>#</th>
                  {columns.map((col) => (
                    <th
                      key={col}
                      className={styles.thCell(numericColumns.has(col))}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className={styles.tbody}>
                {paginatedRows.map((row, idx) => (
                  <tr key={pageStartIdx + idx} className={styles.tr}>
                    <td className={styles.tdIndex}>
                      {pageStartIdx + idx + 1}
                    </td>
                    {columns.map((col) => {
                      const val = row[col];
                      const isNum = numericColumns.has(col);
                      const displayVal =
                        val === undefined || val === ''
                          ? '—'
                          : isNum && typeof val === 'number'
                          ? val.toLocaleString()
                          : String(val);
                      return (
                        <td
                          key={col}
                          title={displayVal}
                          className={styles.tdCell(isNum)}
                        >
                          {displayVal}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer Pagination + Download CTA */}
        <div className={styles.footer}>
          <PaginationBar
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredRows.length}
            pageSize={pageSize}
            itemLabel="rows"
            onPageChange={setCurrentPage}
            variant="footer"
          />

          <div className={styles.footerActionsBar}>
            <span className={styles.footerHint}>
              Review the columns and records above before downloading the Excel workbook.
            </span>
            <div className={styles.footerBtns}>
              <button
                type="button"
                onClick={onClose}
                className={styles.cancelBtn}
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleConfirmDownload}
                className={styles.downloadBtn}
              >
                <Download className={styles.downloadBtnIcon} />
                <span>Download .xlsx</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
