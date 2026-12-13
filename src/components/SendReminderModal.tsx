import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Mail,
  Send,
  X,
} from 'lucide-react';
import { ReminderChannel, ReminderType } from '../types/church';
import { sendReminderModalStyles as styles } from '../styles/SendReminderModal.styles';

export interface ReminderComposeDraft {
  kind: 'absence' | 'birthday' | 'event' | 'drawer';
  type: ReminderType;
  kicker: string;
  recipientLabel: string;
  recipientSub?: string;
  defaultEmail: string;
  defaultPhone?: string;
  defaultSubject: string;
  defaultMessage: string;
  targetDate: string;
  memberId?: string;
  memberName?: string;
  eventId?: string;
  existingReminderId?: string;
}

interface SendReminderModalProps {
  draft: ReminderComposeDraft | null;
  churchName: string;
  authToken?: string | null;
  onClose: () => void;
  onDispatched: (result: {
    draft: ReminderComposeDraft;
    channel: ReminderChannel;
    recipientContact: string;
    subject: string;
    message: string;
  }) => void;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@<>()[\]\\,;:\s@"]+@[^\s@<>()[\]\\,;:\s@"]+\.[^\s@<>()[\]\\,;:\s@"]{2,}$/.test(
    email.trim()
  );
}

function buildMailtoHref(
  email: string,
  subject: string,
  message: string
): string | null {
  const cleanEmail = email.trim();
  if (!isValidEmail(cleanEmail)) return null;
  const params = new URLSearchParams({
    subject: subject.trim(),
    body: message.trim(),
  });
  return `mailto:${encodeURIComponent(cleanEmail)}?${params.toString()}`;
}

export const SendReminderModal: React.FC<SendReminderModalProps> = ({
  draft,
  churchName,
  authToken,
  onClose,
  onDispatched,
}) => {
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [smtpConfigured, setSmtpConfigured] = useState<boolean | null>(null);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!draft) return;
    setEmail(draft.defaultEmail);
    setSubject(draft.defaultSubject);
    setMessage(draft.defaultMessage);
    setCopied(false);
    setErrorMsg(null);
    setSendingEmail(false);
  }, [draft]);

  useEffect(() => {
    if (!draft || !authToken) return;
    let cancelled = false;
    fetch('/api/admin/reminders/email-status', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { configured?: boolean } | null) => {
        if (!cancelled && data) {
          setSmtpConfigured(Boolean(data.configured));
        }
      })
      .catch(() => {
        if (!cancelled) setSmtpConfigured(false);
      });
    return () => {
      cancelled = true;
    };
  }, [draft, authToken]);

  useEffect(() => {
    if (!draft) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [draft, onClose]);

  if (!draft) return null;

  const mailtoHref = buildMailtoHref(email, subject, message);

  const handleSendServerEmail = async () => {
    setErrorMsg(null);
    if (!isValidEmail(email)) {
      setErrorMsg('Please enter a valid recipient email address first.');
      return;
    }
    if (!subject.trim() || !message.trim()) {
      setErrorMsg('Please enter both a subject and message.');
      return;
    }
    if (!authToken) {
      setErrorMsg('Active admin session is required to send server email.');
      return;
    }

    setSendingEmail(true);
    try {
      const res = await fetch('/api/admin/reminders/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          to: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          churchName,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        notConfigured?: boolean;
      };
      if (!res.ok || !data.ok) {
        if (data.notConfigured) setSmtpConfigured(false);
        setErrorMsg(
          data.error ||
            'Could not send email via server. You can still use Open Email App or Copy Message below.'
        );
        return;
      }

      onDispatched({
        draft,
        channel: 'Email',
        recipientContact: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
    } catch {
      setErrorMsg(
        'Unable to reach server email service. Try Open Email App or Copy Message below.'
      );
    } finally {
      setSendingEmail(false);
    }
  };

  const handleCopyAndMark = async () => {
    setErrorMsg(null);
    const fullText = `${subject.trim()}\n\n${message.trim()}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      onDispatched({
        draft,
        channel: 'Messenger / Copy',
        recipientContact: email.trim() || draft.recipientLabel,
        subject: subject.trim(),
        message: message.trim(),
      });
    } catch {
      setErrorMsg('Could not access clipboard. Please select and copy the message manually.');
    }
  };

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="send-reminder-modal-title"
    >
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />

      <section className={styles.panel}>
        <div className={styles.header}>
          <div className={styles.headerTopAccent} aria-hidden="true" />
          <div className={styles.headerInner}>
            <div className={styles.headerLeft}>
              <div className={styles.headerIconBox}>
                <Send className={styles.headerIcon} />
              </div>
              <div className={styles.headerTitleWrap}>
                <p className={styles.headerKicker}>{draft.kicker}</p>
                <h2 id="send-reminder-modal-title" className={styles.headerTitle}>
                  Send Email Reminder
                </h2>
                <p className={styles.headerSub}>
                  To: {draft.recipientLabel}
                  {draft.recipientSub ? ` · ${draft.recipientSub}` : ''}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close reminder composer"
              className={styles.closeBtn}
            >
              <X className={styles.closeIcon} />
            </button>
          </div>
        </div>

        <div className={styles.body}>
          {errorMsg && (
            <div role="alert" className={styles.errorBanner}>
              <AlertCircle className={styles.bannerIcon} />
              <span>{errorMsg}</span>
            </div>
          )}

          {smtpConfigured === false && (
            <div className={styles.infoBanner}>
              <Info className={styles.bannerIcon} />
              <span>
                Free email works right away using <strong>Open Email App</strong> (opens Gmail/Mail) or <strong>Copy Message</strong> below. To send emails automatically from the server, add SMTP credentials in Secrets.
              </span>
            </div>
          )}

          <div className={styles.recipientCard}>
            <div className={styles.recipientTopRow}>
              <span className={styles.recipientName}>
                {draft.recipientLabel}
              </span>
              {draft.recipientSub && (
                <span className={styles.recipientMeta}>
                  {draft.recipientSub}
                </span>
              )}
            </div>

            <div>
              <label className={styles.label}>Recipient Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="member@email.com"
                className={styles.input}
              />
            </div>
          </div>

          <div>
            <label className={styles.label}>Email Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className={styles.input}
            />
          </div>

          <div>
            <label className={styles.label}>Message</label>
            <textarea
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className={styles.textarea}
            />
          </div>

          <div className={styles.channelsSection}>
            <p className={styles.channelsTitle}>
              Send reminder (free via Email or Copy)
            </p>

            <div className={styles.channelsGrid}>
              {smtpConfigured ? (
                <button
                  type="button"
                  disabled={sendingEmail || !isValidEmail(email)}
                  onClick={handleSendServerEmail}
                  className={styles.primaryEmailBtn}
                >
                  <Mail className={styles.btnIcon} />
                  <span>
                    {sendingEmail ? 'Sending Email...' : 'Send Email Now'}
                  </span>
                </button>
              ) : mailtoHref ? (
                <a
                  href={mailtoHref}
                  onClick={() =>
                    onDispatched({
                      draft,
                      channel: 'Email',
                      recipientContact: email.trim(),
                      subject: subject.trim(),
                      message: message.trim(),
                    })
                  }
                  className={styles.primaryEmailBtn}
                >
                  <Mail className={styles.btnIcon} />
                  <span>Open Email App</span>
                </a>
              ) : (
                <span
                  aria-disabled="true"
                  className={styles.channelLinkDisabled}
                >
                  <Mail className={styles.btnIcon} />
                  <span>Enter Email to Send</span>
                </span>
              )}

              <button
                type="button"
                onClick={handleCopyAndMark}
                className={styles.goldCopyBtn}
              >
                {copied ? (
                  <>
                    <Check className={styles.btnIcon} />
                    <span>Copied &amp; Marked Reminded</span>
                  </>
                ) : (
                  <>
                    <Copy className={styles.btnIcon} />
                    <span>Copy Message</span>
                  </>
                )}
              </button>

              {smtpConfigured && mailtoHref && (
                <a
                  href={mailtoHref}
                  onClick={() =>
                    onDispatched({
                      draft,
                      channel: 'Email',
                      recipientContact: email.trim(),
                      subject: subject.trim(),
                      message: message.trim(),
                    })
                  }
                  className={styles.channelLinkBtn}
                >
                  <Mail className={styles.btnIcon} />
                  <span>Open Email App</span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <span className={styles.footerHint}>
            Sending or copying automatically marks this item as Reminded.
          </span>

          <div className={styles.footerRight}>
            <button
              type="button"
              onClick={onClose}
              className={styles.cancelBtn}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() =>
                onDispatched({
                  draft,
                  channel: 'Office Log',
                  recipientContact: email.trim() || '',
                  subject: subject.trim(),
                  message: message.trim(),
                })
              }
              className={styles.markOnlyBtn}
            >
              <CheckCircle2 className={styles.btnIcon} />
              <span>Mark Reminded Only</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
