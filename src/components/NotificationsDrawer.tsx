import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Cake,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Plus,
  Send,
  X,
} from 'lucide-react';
import { ReminderItem, ReminderType } from '../types/church';
import { PaginationBar } from './PaginationBar';
import { notificationsDrawerStyles as styles } from '../styles/NotificationsDrawer.styles';

interface NotificationsDrawerProps {
  open: boolean;
  reminders: ReminderItem[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onMarkSent: (item: ReminderItem) => void;
  onAddReminder: (item: {
    type: ReminderType;
    title: string;
    message: string;
    targetDate: string;
  }) => void;
}

const FILTER_OPTIONS: Array<{ value: 'all' | ReminderType; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'Absence Alert', label: 'Absences' },
  { value: 'Birthday', label: 'Birthdays' },
  { value: 'Sunday Service', label: 'Sunday' },
  { value: 'Custom', label: 'Events & Custom' },
];

function formatRemindedTimestamp(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function renderReminderTypeIcon(type: ReminderType) {
  switch (type) {
    case 'Absence Alert':
      return <AlertTriangle className={styles.itemTypeIcon} />;
    case 'Birthday':
      return <Cake className={styles.itemTypeIcon} />;
    case 'Sunday Service':
      return <CalendarCheck2 className={styles.itemTypeIcon} />;
    default:
      return <CalendarDays className={styles.itemTypeIcon} />;
  }
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  open,
  reminders,
  onClose,
  onMarkAllRead,
  onMarkSent,
  onAddReminder,
}) => {
  const [filterType, setFilterType] = useState<'all' | ReminderType>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<ReminderType>('Sunday Service');
  const [targetDate, setTargetDate] = useState('2026-12-13');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const filtered =
    filterType === 'all'
      ? reminders
      : reminders.filter((r) => r.type === filterType);

  const remindedCount = filtered.filter((r) => r.sent).length;
  const pendingCount = filtered.length - remindedCount;
  const unreadCount = filtered.filter((r) => !r.read).length;

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedReminders = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    onAddReminder({
      type,
      title: title.trim(),
      message: message.trim(),
      targetDate,
    });
    setTitle('');
    setMessage('');
    setShowCreate(false);
    setPage(1);
  };

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-modal-title"
    >
      <div
        className={styles.backdrop}
        onClick={onClose}
        aria-hidden="true"
      />

      <section className={styles.panel}>
        {/* Deep Navy & Gold Sanctuary Modal Header */}
        <div className={styles.header}>
          <div className={styles.headerTopAccent} aria-hidden="true" />
          <div className={styles.headerInner}>
            <div className={styles.headerLeft}>
              <div className={styles.headerIconBox}>
                <Bell className={styles.headerIcon} />
              </div>
              <div className={styles.headerTitleWrap}>
                <p className={styles.headerKicker}>Pastoral Outreach &amp; Alerts</p>
                <h2
                  id="notifications-modal-title"
                  className={styles.headerTitle}
                >
                  Reminders &amp; Notifications
                </h2>
                <div className={styles.headerSummary}>
                  <span className={styles.headerSummaryReminded}>
                    {remindedCount} reminded
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{pendingCount} pending</span>
                  {unreadCount > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{unreadCount} unread</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className={styles.closeButton}
              aria-label="Close notifications"
            >
              <X className={styles.closeIcon} />
            </button>
          </div>
        </div>

        {/* Filter Tabs & Primary Actions */}
        <div className={styles.toolbar}>
          <div className={styles.filterTrack}>
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setFilterType(opt.value);
                  setPage(1);
                }}
                className={styles.filterTabBtn(filterType === opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className={styles.actionsRight}>
            <button
              type="button"
              disabled={unreadCount === 0}
              onClick={onMarkAllRead}
              className={styles.markReadButton}
            >
              Mark all read
            </button>
            <button
              type="button"
              onClick={() => setShowCreate((v) => !v)}
              className={styles.newReminderButton}
            >
              <Plus className={styles.newReminderIcon} />
              <span>New Reminder</span>
            </button>
          </div>
        </div>

        {/* Collapsible Create Form */}
        {showCreate && (
          <div className={styles.createWrap}>
            <form onSubmit={handleAdd} className={styles.createForm}>
              <div className={styles.createFormHeader}>
                <p className={styles.createFormTitle}>Create Pastoral Reminder</p>
              </div>
              <div className={styles.createGrid}>
                <div>
                  <label className={styles.fieldLabel}>Category</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as ReminderType)}
                    className={styles.createSelect}
                  >
                    <option value="Sunday Service">Sunday Service</option>
                    <option value="Absence Alert">Absence Follow-Up</option>
                    <option value="Birthday">Birthday Greeting</option>
                    <option value="Custom">Custom Reminder</option>
                  </select>
                </div>
                <div>
                  <label className={styles.fieldLabel}>Target Date</label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className={styles.createDateInput}
                  />
                </div>
              </div>
              <div>
                <label className={styles.fieldLabel}>Reminder Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Sunday Choir Call Time"
                  className={styles.createInput}
                />
              </div>
              <div>
                <label className={styles.fieldLabel}>Message</label>
                <textarea
                  required
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Message for pastoral team or congregation..."
                  className={styles.createInput}
                />
              </div>
              <div className={styles.createActions}>
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className={styles.cancelCreateButton}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.saveCreateButton}>
                  Save Reminder
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Scrollable Floating Cards Feed */}
        <div className={styles.listScroll}>
          {paginatedReminders.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIconBox}>
                <Bell className={styles.emptyIcon} />
              </div>
              <p className={styles.emptyTitle}>No reminders in this category</p>
              <p className={styles.emptySubtitle}>
                Switch categories above or create a new pastoral reminder.
              </p>
            </div>
          ) : (
            paginatedReminders.map((item) => {
              const remindedDateLabel = formatRemindedTimestamp(item.remindedAt);
              return (
                <div
                  key={item.id}
                  className={styles.itemCard(item.read, item.sent)}
                >
                  <div className={styles.itemLayout}>
                    <div
                      className={styles.itemTypeIconBox(item.type, item.sent)}
                    >
                      {renderReminderTypeIcon(item.type)}
                    </div>

                    <div className={styles.itemBody}>
                      <div className={styles.itemMetaRow}>
                        <div className={styles.itemMetaText}>
                          <span className={styles.itemTypeLabel(item.type)}>
                            {item.type}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={styles.itemDate}>
                            {item.targetDate}
                          </span>
                        </div>

                        {item.sent ? (
                          <span className={styles.remindedTopMark}>
                            <CheckCircle2 className={styles.remindedTopIcon} />
                            <span>Reminded</span>
                          </span>
                        ) : (
                          !item.read && (
                            <span className={styles.unreadMark}>Unread</span>
                          )
                        )}
                      </div>

                      <h3 className={styles.itemTitle}>{item.title}</h3>
                      <p className={styles.itemMessage}>{item.message}</p>

                      <div className={styles.itemFooter}>
                        {item.sent ? (
                          <span className={styles.remindedAtNote}>
                            {item.channel ? `Via ${item.channel}` : 'Confirmed'}
                            {remindedDateLabel ? ` · ${remindedDateLabel}` : ''}
                          </span>
                        ) : (
                          <span className={styles.pendingHint}>
                            Send via Email
                          </span>
                        )}

                        <button
                          type="button"
                          disabled={item.sent}
                          onClick={() => onMarkSent(item)}
                          className={styles.sendButton(item.sent)}
                        >
                          {item.sent ? (
                            <>
                              <CheckCircle2 className={styles.sendButtonIcon} />
                              <span>Reminded</span>
                            </>
                          ) : (
                            <>
                              <Send className={styles.sendButtonIcon} />
                              <span>Send Reminder</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className={styles.footerPaginationWrap}>
          <PaginationBar
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={pageSize}
            itemLabel="reminders"
            onPageChange={setPage}
            variant="compact"
          />
        </div>
      </section>
    </div>
  );
};
