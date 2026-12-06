import React, { useState } from 'react';
import { Bell, Check, Plus, Send, X } from 'lucide-react';
import { ReminderItem, ReminderType } from '../types/church';
import { PaginationBar } from './PaginationBar';
import { notificationsDrawerStyles } from '../styles/NotificationsDrawer.styles';

interface NotificationsDrawerProps {
  open: boolean;
  reminders: ReminderItem[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onMarkSent: (id: string) => void;
  onAddReminder: (item: {
    type: ReminderType;
    title: string;
    message: string;
    targetDate: string;
  }) => void;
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
  const [targetDate, setTargetDate] = useState('2026-11-22');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  if (!open) return null;

  const filtered =
    filterType === 'all'
      ? reminders
      : reminders.filter((r) => r.type === filterType);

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
  };

  return (
    <div className={notificationsDrawerStyles.overlay}>
      <div
        className={notificationsDrawerStyles.backdrop}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={notificationsDrawerStyles.panel}>
        <div className={notificationsDrawerStyles.header}>
          <div className={notificationsDrawerStyles.headerTitleGroup}>
            <Bell className={notificationsDrawerStyles.headerIcon} />
            <h2 className={notificationsDrawerStyles.headerTitle}>
              Reminders & Notifications
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={notificationsDrawerStyles.closeButton}
            aria-label="Close notifications"
          >
            <X className={notificationsDrawerStyles.closeIcon} />
          </button>
        </div>

        {/* Actions Bar */}
        <div className={notificationsDrawerStyles.actionsBar}>
          <select
            aria-label="Filter notifications"
            value={filterType}
            onChange={(e) => {
              setFilterType(e.target.value as 'all' | ReminderType);
              setPage(1);
            }}
            className={notificationsDrawerStyles.filterSelect}
          >
            <option value="all">All ({reminders.length})</option>
            <option value="Absence Alert">2+ Absence Alerts</option>
            <option value="Birthday">Birthdays</option>
            <option value="Sunday Service">Sunday Reminders</option>
            <option value="Custom">Custom</option>
          </select>

          <div className={notificationsDrawerStyles.actionsRight}>
            <button
              type="button"
              onClick={onMarkAllRead}
              className={notificationsDrawerStyles.markReadButton}
            >
              Mark all read
            </button>
            <button
              type="button"
              onClick={() => setShowCreate((v) => !v)}
              className={notificationsDrawerStyles.newReminderButton}
            >
              <Plus className={notificationsDrawerStyles.newReminderIcon} />
              <span>New Reminder</span>
            </button>
          </div>
        </div>

        {showCreate && (
          <form
            onSubmit={handleAdd}
            className={notificationsDrawerStyles.createForm}
          >
            <div className={notificationsDrawerStyles.createGrid}>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ReminderType)}
                className={notificationsDrawerStyles.createSelect}
              >
                <option value="Sunday Service">Sunday Service</option>
                <option value="Absence Alert">Absence Follow-Up</option>
                <option value="Birthday">Birthday Greeting</option>
                <option value="Custom">Custom Reminder</option>
              </select>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className={notificationsDrawerStyles.createDateInput}
              />
            </div>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Reminder title..."
              className={notificationsDrawerStyles.createInput}
            />
            <textarea
              required
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Message for pastoral team or congregation..."
              className={notificationsDrawerStyles.createInput}
            />
            <div className={notificationsDrawerStyles.createActions}>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className={notificationsDrawerStyles.cancelCreateButton}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={notificationsDrawerStyles.saveCreateButton}
              >
                Save Reminder
              </button>
            </div>
          </form>
        )}

        <div className={notificationsDrawerStyles.listScroll}>
          {paginatedReminders.length === 0 ? (
            <div className={notificationsDrawerStyles.emptyState}>
              No reminders in this category.
            </div>
          ) : (
            paginatedReminders.map((item) => (
              <div
                key={item.id}
                className={notificationsDrawerStyles.itemCard(item.read)}
              >
                <div className={notificationsDrawerStyles.itemMetaRow}>
                  <div className={notificationsDrawerStyles.itemMetaText}>
                    <span
                      className={notificationsDrawerStyles.itemTypeBadge(
                        item.type
                      )}
                    >
                      {item.type}
                    </span>{' '}
                    ·{' '}
                    <span className={notificationsDrawerStyles.itemDate}>
                      {item.targetDate}
                    </span>
                  </div>
                  {!item.read && (
                    <span className={notificationsDrawerStyles.unreadBadge}>
                      Unread
                    </span>
                  )}
                </div>

                <h3 className={notificationsDrawerStyles.itemTitle}>
                  {item.title}
                </h3>
                <p className={notificationsDrawerStyles.itemMessage}>
                  {item.message}
                </p>

                <div className={notificationsDrawerStyles.itemFooter}>
                  <button
                    type="button"
                    disabled={item.sent}
                    onClick={() => onMarkSent(item.id)}
                    className={notificationsDrawerStyles.sendButton(item.sent)}
                  >
                    {item.sent ? (
                      <>
                        <Check
                          className={notificationsDrawerStyles.sendButtonIcon}
                        />
                        <span>Sent</span>
                      </>
                    ) : (
                      <>
                        <Send
                          className={notificationsDrawerStyles.sendButtonIcon}
                        />
                        <span>Send Reminder</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <PaginationBar
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={pageSize}
          itemLabel="reminders"
          onPageChange={setPage}
          variant="compact"
        />
      </aside>
    </div>
  );
};
