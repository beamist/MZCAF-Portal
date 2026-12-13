import React from 'react';
import {
  paginationBarStyles,
  PaginationVariant,
} from '../styles/PaginationBar.styles';

interface PaginationBarProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize?: number;
  itemLabel?: string;
  onPageChange: (page: number) => void;
  variant?: PaginationVariant;
}

export const PaginationBar: React.FC<PaginationBarProps> = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize = 10,
  itemLabel = '',
  onPageChange,
  variant = 'footer',
}) => {
  if (totalItems === 0) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);
  const buttonClass = paginationBarStyles.button(variant);

  return (
    <div className={paginationBarStyles.container(variant)}>
      <span className={paginationBarStyles.summaryText}>
        Showing {start}–{end} of {totalItems.toLocaleString()}
        {itemLabel ? ` ${itemLabel}` : ''}
      </span>
      <div className={paginationBarStyles.controlsGroup}>
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          className={buttonClass}
        >
          Previous
        </button>
        <span className={paginationBarStyles.pageIndicator}>
          Page {currentPage} / {totalPages}
        </span>
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          className={buttonClass}
        >
          Next
        </button>
      </div>
    </div>
  );
};
