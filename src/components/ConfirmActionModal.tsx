import React, { useEffect, useRef } from 'react';
import { AlertTriangle, HelpCircle, Trash2 } from 'lucide-react';
import {
  ConfirmActionTone,
  confirmActionModalStyles as styles,
} from '../styles/ConfirmActionModal.styles';

export interface ConfirmActionModalProps {
  open: boolean;
  title: string;
  message: string;
  itemLabel?: string;
  detailNote?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmActionTone;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmActionModal: React.FC<ConfirmActionModalProps> = ({
  open,
  title,
  message,
  itemLabel,
  detailNote,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  onConfirm,
  onCancel,
}) => {
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    cancelBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [open, onCancel]);

  if (!open) return null;

  const HeaderIcon =
    tone === 'danger' ? AlertTriangle : tone === 'warning' ? AlertTriangle : HelpCircle;

  return (
    <div
      className={styles.backdrop}
      onClick={onCancel}
      role="presentation"
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-action-title"
        aria-describedby="confirm-action-message"
        className={styles.dialog}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.body}>
          <div className={styles.headerRow}>
            <div className={styles.iconWrap(tone)}>
              <HeaderIcon className={styles.icon} />
            </div>
            <div className={styles.textWrap}>
              <h3 id="confirm-action-title" className={styles.title}>
                {title}
              </h3>
              <p id="confirm-action-message" className={styles.message}>
                {message}
              </p>
            </div>
          </div>

          {itemLabel && (
            <div className={styles.itemBox}>{itemLabel}</div>
          )}

          {detailNote && (
            <p className={styles.detailNote}>{detailNote}</p>
          )}
        </div>

        <div className={styles.footer}>
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onCancel}
            className={styles.cancelBtn}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={styles.confirmBtn(tone)}
          >
            {tone === 'danger' && <Trash2 className={styles.confirmIcon} />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
