import React, { useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, RefreshCw, X } from 'lucide-react';
import { ChurchEvent, Member, SundayService } from '../types/church';
import { formatServiceDuration, formatShortDate } from '../utils/churchHelpers';
import {
  buildMemberSessionQrPayload,
  getEventQrToken,
  getSundayQrToken,
  QrSessionTarget,
} from '../utils/qrTokens';
import { REFERENCE_TODAY } from '../data/seedData';
import { ConfirmActionModal } from './ConfirmActionModal';
import { memberQrModalStyles } from '../styles/MemberQrModal.styles';

interface MemberQrModalProps {
  member: Member | null;
  services: SundayService[];
  events: ChurchEvent[];
  initialMode?: 'sunday' | 'event';
  selectedSundayDate: string;
  selectedEventId: string;
  onRotateSessionQr: (kind: 'sunday' | 'event', key: string) => void;
  onClose: () => void;
}

export const MemberQrModal: React.FC<MemberQrModalProps> = ({
  member,
  services,
  events,
  initialMode = 'sunday',
  selectedSundayDate,
  selectedEventId,
  onRotateSessionQr,
  onClose,
}) => {
  const [sessionMode, setSessionMode] = useState<'sunday' | 'event'>(initialMode);
  const [sundayKey, setSundayKey] = useState<string>(selectedSundayDate);
  const [eventKey, setEventKey] = useState<string>(selectedEventId);
  const [confirmRotateOpen, setConfirmRotateOpen] = useState(false);

  const sortedSundays = useMemo(
    () => [...services].sort((a, b) => b.date.localeCompare(a.date)),
    [services]
  );

  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => b.date.localeCompare(a.date)),
    [events]
  );

  useEffect(() => {
    if (!member) return;
    setSessionMode(initialMode);
    setSundayKey(selectedSundayDate || sortedSundays[0]?.date || '');
    setEventKey(selectedEventId || sortedEvents[0]?.id || '');
    setConfirmRotateOpen(false);
  }, [member?.id, initialMode, selectedSundayDate, selectedEventId, sortedSundays, sortedEvents]);

  const activeTarget: QrSessionTarget | null = useMemo(() => {
    if (sessionMode === 'event') {
      const ev =
        sortedEvents.find((e) => e.id === eventKey) || sortedEvents[0];
      if (ev) {
        return {
          kind: 'event',
          eventId: ev.id,
          title: ev.title,
          date: ev.date,
          token: getEventQrToken(ev),
        };
      }
    }

    const srv =
      sortedSundays.find((s) => s.date === sundayKey) || sortedSundays[0];
    if (!srv) return null;
    return {
      kind: 'sunday',
      date: srv.date,
      label: srv.serviceType,
      token: getSundayQrToken(srv),
    };
  }, [sessionMode, sortedEvents, eventKey, sortedSundays, sundayKey]);

  if (!member || !activeTarget) return null;

  const qrValue = buildMemberSessionQrPayload(member, activeTarget);

  return (
    <div className={memberQrModalStyles.overlay} onClick={onClose}>
      <div
        className={memberQrModalStyles.dialog}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={memberQrModalStyles.header}>
          <span className={memberQrModalStyles.headerLabel}>
            Dynamic Attendance QR Pass
          </span>
          <button
            type="button"
            onClick={onClose}
            className={memberQrModalStyles.closeButton}
            aria-label="Close QR pass"
          >
            <X className={memberQrModalStyles.closeIcon} />
          </button>
        </div>

        <div className={memberQrModalStyles.memberInfo}>
          <h3 className={memberQrModalStyles.memberName}>
            {member.firstName} {member.lastName}
          </h3>
          <p className={memberQrModalStyles.memberMeta}>
            {member.familyName} · {member.position} (
            {formatServiceDuration(member.serviceStartDate, REFERENCE_TODAY)})
          </p>
        </div>

        {/* Select Sunday Service or Church Event so each session issues a unique QR */}
        <div className={memberQrModalStyles.sessionPickerBox}>
          <div className={memberQrModalStyles.sessionSegmented}>
            <button
              type="button"
              onClick={() => setSessionMode('sunday')}
              className={memberQrModalStyles.sessionTabBtn(
                sessionMode === 'sunday'
              )}
            >
              Sunday Service
            </button>
            <button
              type="button"
              onClick={() => setSessionMode('event')}
              className={memberQrModalStyles.sessionTabBtn(
                sessionMode === 'event'
              )}
              disabled={sortedEvents.length === 0}
            >
              Church Event
            </button>
          </div>

          {sessionMode === 'sunday' ? (
            <select
              aria-label="Select Sunday service for QR pass"
              value={activeTarget.kind === 'sunday' ? activeTarget.date : sundayKey}
              onChange={(e) => setSundayKey(e.target.value)}
              className={memberQrModalStyles.sessionSelect}
            >
              {sortedSundays.map((s) => (
                <option key={s.date} value={s.date}>
                  {formatShortDate(s.date)} · {s.serviceType}
                </option>
              ))}
            </select>
          ) : (
            <select
              aria-label="Select church event for QR pass"
              value={activeTarget.kind === 'event' ? activeTarget.eventId : eventKey}
              onChange={(e) => setEventKey(e.target.value)}
              className={memberQrModalStyles.sessionSelect}
            >
              {sortedEvents.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {formatShortDate(ev.date)} · {ev.title}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className={memberQrModalStyles.qrBox}>
          <QRCodeSVG
            value={qrValue}
            size={180}
            level="H"
            fgColor="#101B2E"
          />
        </div>

        <div className={memberQrModalStyles.passInfoBox}>
          <p className={memberQrModalStyles.codeText}>
            {member.qrCode} · {member.id}
          </p>
          <p className={memberQrModalStyles.sessionTargetText}>
            {activeTarget.kind === 'sunday'
              ? `Valid for ${formatShortDate(activeTarget.date)} (${activeTarget.label})`
              : `Valid for ${activeTarget.title} (${formatShortDate(activeTarget.date)})`}
          </p>
          <div className={memberQrModalStyles.tokenRow}>
            <span>{activeTarget.token}</span>
            <button
              type="button"
              onClick={() => setConfirmRotateOpen(true)}
              className={memberQrModalStyles.rotateBtn}
              title="Generate a brand-new QR code for this Sunday or Event"
            >
              <RefreshCw className={memberQrModalStyles.rotateIcon} />
              <span>New QR</span>
            </button>
          </div>
          <p className={memberQrModalStyles.helperNote}>
            This QR automatically changes every Sunday and event so past passes cannot be reused.
          </p>
        </div>

        <div className={memberQrModalStyles.actions}>
          <button
            type="button"
            onClick={() => window.print()}
            className={memberQrModalStyles.printButton}
          >
            <Printer className={memberQrModalStyles.printIcon} />
            <span>Print Pass</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className={memberQrModalStyles.cancelButton}
          >
            Close
          </button>
        </div>
      </div>

      <ConfirmActionModal
        open={confirmRotateOpen}
        title="Generate New Session QR Code?"
        message="Are you sure you want to replace the current QR token for this Sunday or Event?"
        itemLabel={
          activeTarget.kind === 'sunday'
            ? `${formatShortDate(activeTarget.date)} · ${activeTarget.label} (${activeTarget.token})`
            : `${activeTarget.title} · ${formatShortDate(activeTarget.date)} (${activeTarget.token})`
        }
        detailNote="Previous printed QR passes for this session will no longer work once rotated."
        confirmLabel="Yes, Generate New QR"
        tone="warning"
        onCancel={() => setConfirmRotateOpen(false)}
        onConfirm={() => {
          onRotateSessionQr(
            activeTarget.kind,
            activeTarget.kind === 'sunday'
              ? activeTarget.date
              : activeTarget.eventId
          );
          setConfirmRotateOpen(false);
        }}
      />
    </div>
  );
};
