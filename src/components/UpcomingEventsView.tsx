import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  Coins,
  Edit3,
  MapPin,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  ChurchEvent,
  EventCategory,
  EventTransaction,
  EventTransactionType,
  Member,
  PaymentMethod,
} from '../types/church';
import { formatCurrency, formatShortDate } from '../utils/churchHelpers';
import { getEventQrToken } from '../utils/qrTokens';
import { REFERENCE_TODAY } from '../data/seedData';
import { upcomingEventsViewStyles as styles } from '../styles/UpcomingEventsView.styles';
import { PaginationBar } from './PaginationBar';
import { ConfirmActionModal } from './ConfirmActionModal';

const EVENT_CATEGORIES: EventCategory[] = [
  'Worship Service',
  'Fellowship',
  'Prayer Meeting',
  'Ministry & Outreach',
  'Leadership Meeting',
  'Celebration',
];

const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'GCash / Bank', 'Check'];

const COLLECTION_PRESETS = [
  'Special Love Offering',
  'Registration / Meal Share',
  'Thanksgiving Pledges',
  'Mission & Outreach Fund',
  'Benevolence Offering',
];

const EXPENSE_PRESETS = [
  'Food & Love Feast Catering',
  'Sound, Media & Venue Setup',
  'Outreach & Relief Supplies',
  'Printed Materials & Handouts',
  'Speaker / Ministry Honorarium',
  'Transportation & Logistics',
];

const EVENTS_PAGE_SIZE = 5;
const SUB_TABLE_PAGE_SIZE = 8;

function getDaysUntil(targetDate: string, refDate: string): number {
  const t = new Date(`${targetDate}T00:00:00`).getTime();
  const r = new Date(`${refDate}T00:00:00`).getTime();
  return Math.round((t - r) / (1000 * 60 * 60 * 24));
}

function formatCountdown(days: number): string {
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days > 1) return `In ${days} days`;
  return `${Math.abs(days)}d ago`;
}

interface UpcomingEventsViewProps {
  events: ChurchEvent[];
  members: Member[];
  leadPastor: string;
  selectedEventId: string;
  sentReminderEventIds?: Set<string>;
  onSelectEvent: (eventId: string) => void;
  onAddEvent: (event: Omit<ChurchEvent, 'id'>) => string | void;
  onUpdateEvent: (
    eventId: string,
    updates: Partial<Omit<ChurchEvent, 'id'>>
  ) => void;
  onDeleteEvent: (eventId: string) => void;
  onUpdateEventStatus: (
    eventId: string,
    status: 'Upcoming' | 'Completed',
    details?: { completionNotes?: string; actualAttendance?: number }
  ) => void;
  onAddEventTransaction: (
    eventId: string,
    tx: Omit<EventTransaction, 'id' | 'recordedAt'>,
    alsoRecordInGiving?: boolean
  ) => void;
  onDeleteEventTransaction: (eventId: string, txId: string) => void;
  onSendEventReminder: (event: ChurchEvent) => void;
  onOpenEventAttendance: (eventId: string) => void;
}

export const UpcomingEventsView: React.FC<UpcomingEventsViewProps> = ({
  events,
  members,
  leadPastor,
  selectedEventId,
  sentReminderEventIds,
  onSelectEvent,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  onUpdateEventStatus,
  onAddEventTransaction,
  onDeleteEventTransaction,
  onSendEventReminder,
  onOpenEventAttendance,
}) => {
  const [listMode, setListMode] = useState<'upcoming' | 'completed'>('upcoming');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | EventCategory>('all');
  const [eventsPage, setEventsPage] = useState(1);

  const [activeTab, setActiveTab] = useState<'attendance' | 'finance'>('attendance');
  const [attendeeSearch, setAttendeeSearch] = useState('');
  const [attendeePage, setAttendeePage] = useState(1);

  // Add / Edit Event Form
  const [eventFormMode, setEventFormMode] = useState<'closed' | 'add' | 'edit'>('closed');
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<EventCategory>('Worship Service');
  const [formDate, setFormDate] = useState('2026-12-13');
  const [formTime, setFormTime] = useState('9:00 AM');
  const [formLocation, setFormLocation] = useState('MZCAF Main Sanctuary, BLISS Site');
  const [formLead, setFormLead] = useState(leadPastor);
  const [formBudget, setFormBudget] = useState('');
  const [formNotes, setFormNotes] = useState('');

  // Complete Event Form
  const [showCompleteForm, setShowCompleteForm] = useState(false);
  const [completeAttendance, setCompleteAttendance] = useState('');
  const [completeNotes, setCompleteNotes] = useState('');

  // Collections & Expenses
  const [txTypeFilter, setTxTypeFilter] = useState<'all' | EventTransactionType>('all');
  const [txPage, setTxPage] = useState(1);
  const [showTxForm, setShowTxForm] = useState(false);
  const [txType, setTxType] = useState<EventTransactionType>('Expense');
  const [txCategory, setTxCategory] = useState(EXPENSE_PRESETS[0]);
  const [txDescription, setTxDescription] = useState('');
  const [txAmount, setTxAmount] = useState('1500');
  const [txMethod, setTxMethod] = useState<PaymentMethod>('Cash');
  const [txDate, setTxDate] = useState(REFERENCE_TODAY);
  const [txHandledBy, setTxHandledBy] = useState('Church Treasurer');
  const [alsoRecordGiving, setAlsoRecordGiving] = useState(true);

  type PendingEventConfirm =
    | { kind: 'delete-event'; event: ChurchEvent }
    | {
        kind: 'delete-tx';
        eventId: string;
        eventTitle: string;
        tx: EventTransaction;
      }
    | { kind: 'reopen-event'; event: ChurchEvent };

  const [pendingConfirm, setPendingConfirm] =
    useState<PendingEventConfirm | null>(null);

  const isEventDone = (ev: ChurchEvent) =>
    ev.status === 'Completed' || (ev.status !== 'Upcoming' && ev.date < REFERENCE_TODAY);

  const upcomingEvents = useMemo(
    () => [...events].filter((e) => !isEventDone(e)).sort((a, b) => a.date.localeCompare(b.date)),
    [events]
  );

  const completedEvents = useMemo(
    () => [...events].filter((e) => isEventDone(e)).sort((a, b) => b.date.localeCompare(a.date)),
    [events]
  );

  const filteredDirectoryEvents = useMemo(() => {
    const base = listMode === 'upcoming' ? upcomingEvents : completedEvents;
    const q = searchQuery.trim().toLowerCase();
    return base.filter((ev) => {
      if (categoryFilter !== 'all' && ev.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.leadPerson.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q)
      );
    });
  }, [listMode, upcomingEvents, completedEvents, categoryFilter, searchQuery]);

  const totalEventsPages = Math.max(
    1,
    Math.ceil(filteredDirectoryEvents.length / EVENTS_PAGE_SIZE)
  );
  const safeEventsPage = Math.min(eventsPage, totalEventsPages);
  const paginatedEvents = useMemo(
    () =>
      filteredDirectoryEvents.slice(
        (safeEventsPage - 1) * EVENTS_PAGE_SIZE,
        safeEventsPage * EVENTS_PAGE_SIZE
      ),
    [filteredDirectoryEvents, safeEventsPage]
  );

  const selectedEvent = useMemo(() => {
    return (
      events.find((e) => e.id === selectedEventId) ||
      filteredDirectoryEvents[0] ||
      upcomingEvents[0] ||
      completedEvents[0] ||
      null
    );
  }, [events, selectedEventId, filteredDirectoryEvents, upcomingEvents, completedEvents]);

  useEffect(() => {
    if (selectedEvent && selectedEvent.id !== selectedEventId) {
      onSelectEvent(selectedEvent.id);
    }
  }, [selectedEvent, selectedEventId, onSelectEvent]);

  const activeMembersCount = useMemo(
    () => members.filter((m) => m.status === 'Active').length,
    [members]
  );

  const selectedEventAttendance = useMemo(() => {
    const presentIds = new Set(selectedEvent?.presentMemberIds || []);
    const attendees = members.filter((m) => presentIds.has(m.id));
    const loggedCount = attendees.length;
    const totalCount =
      selectedEvent?.actualAttendance !== undefined
        ? Math.max(selectedEvent.actualAttendance, loggedCount)
        : loggedCount;
    const rate =
      activeMembersCount > 0
        ? Math.round((totalCount / activeMembersCount) * 1000) / 10
        : 0;
    const q = attendeeSearch.trim().toLowerCase();
    const filteredAttendees = !q
      ? attendees
      : attendees.filter(
          (m) =>
            `${m.firstName} ${m.lastName}`.toLowerCase().includes(q) ||
            m.familyName.toLowerCase().includes(q) ||
            m.qrCode.toLowerCase().includes(q)
        );
    return {
      loggedCount,
      totalCount,
      rate,
      filteredAttendees,
    };
  }, [selectedEvent, members, activeMembersCount, attendeeSearch]);

  const totalAttendeePages = Math.max(
    1,
    Math.ceil(selectedEventAttendance.filteredAttendees.length / SUB_TABLE_PAGE_SIZE)
  );
  const safeAttendeePage = Math.min(attendeePage, totalAttendeePages);
  const paginatedAttendees = useMemo(
    () =>
      selectedEventAttendance.filteredAttendees.slice(
        (safeAttendeePage - 1) * SUB_TABLE_PAGE_SIZE,
        safeAttendeePage * SUB_TABLE_PAGE_SIZE
      ),
    [selectedEventAttendance.filteredAttendees, safeAttendeePage]
  );

  const selectedEventFinance = useMemo(() => {
    const txs = selectedEvent?.transactions || [];
    let collected = 0;
    let spent = 0;
    for (const tx of txs) {
      if (tx.type === 'Collection') collected += tx.amount;
      else spent += tx.amount;
    }
    const filtered = txs
      .filter((tx) => txTypeFilter === 'all' || tx.type === txTypeFilter)
      .sort((a, b) => b.date.localeCompare(a.date));
    return {
      collected,
      spent,
      net: collected - spent,
      filtered,
    };
  }, [selectedEvent, txTypeFilter]);

  const totalTxPages = Math.max(
    1,
    Math.ceil(selectedEventFinance.filtered.length / SUB_TABLE_PAGE_SIZE)
  );
  const safeTxPage = Math.min(txPage, totalTxPages);
  const paginatedTxs = useMemo(
    () =>
      selectedEventFinance.filtered.slice(
        (safeTxPage - 1) * SUB_TABLE_PAGE_SIZE,
        safeTxPage * SUB_TABLE_PAGE_SIZE
      ),
    [selectedEventFinance.filtered, safeTxPage]
  );

  const openAddEventForm = () => {
    setFormTitle('');
    setFormCategory('Worship Service');
    setFormDate('2026-12-13');
    setFormTime('9:00 AM');
    setFormLocation('MZCAF Main Sanctuary, BLISS Site');
    setFormLead(leadPastor);
    setFormBudget('');
    setFormNotes('');
    setShowCompleteForm(false);
    setEventFormMode('add');
  };

  const openEditEventForm = () => {
    if (!selectedEvent) return;
    setFormTitle(selectedEvent.title);
    setFormCategory(selectedEvent.category);
    setFormDate(selectedEvent.date);
    setFormTime(selectedEvent.time);
    setFormLocation(selectedEvent.location);
    setFormLead(selectedEvent.leadPerson);
    setFormBudget(selectedEvent.budgetTarget ? String(selectedEvent.budgetTarget) : '');
    setFormNotes(selectedEvent.notes || '');
    setShowCompleteForm(false);
    setEventFormMode('edit');
  };

  const handleSubmitEventForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formDate) return;
    const parsedBudget = Number(formBudget);
    const payload: Omit<ChurchEvent, 'id'> = {
      title: formTitle.trim(),
      category: formCategory,
      date: formDate,
      time: formTime.trim() || '9:00 AM',
      location: formLocation.trim() || 'MZCAF Main Sanctuary',
      leadPerson: formLead.trim() || leadPastor,
      notes: formNotes.trim() || undefined,
      budgetTarget:
        formBudget.trim() && !Number.isNaN(parsedBudget) && parsedBudget > 0
          ? Math.round(parsedBudget)
          : undefined,
      status: eventFormMode === 'edit' && selectedEvent ? selectedEvent.status : 'Upcoming',
    };

    if (eventFormMode === 'edit' && selectedEvent) {
      onUpdateEvent(selectedEvent.id, payload);
    } else {
      const createdId = onAddEvent(payload);
      if (typeof createdId === 'string' && createdId) {
        onSelectEvent(createdId);
      }
      setListMode('upcoming');
      setEventsPage(1);
    }
    setEventFormMode('closed');
  };

  const handleConfirmComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;
    const parsedCount = Number(completeAttendance);
    onUpdateEventStatus(selectedEvent.id, 'Completed', {
      completionNotes: completeNotes,
      actualAttendance:
        completeAttendance.trim() && !Number.isNaN(parsedCount) && parsedCount >= 0
          ? Math.round(parsedCount)
          : (selectedEvent.presentMemberIds || []).length || undefined,
    });
    setShowCompleteForm(false);
  };

  const handleSubmitTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;
    const numericAmount = Number(txAmount);
    if (!numericAmount || numericAmount <= 0 || !txCategory.trim()) return;

    onAddEventTransaction(
      selectedEvent.id,
      {
        type: txType,
        category: txCategory.trim(),
        description: txDescription.trim() || selectedEvent.title,
        amount: numericAmount,
        method: txMethod,
        date: txDate || REFERENCE_TODAY,
        handledBy: txHandledBy.trim() || 'Church Office',
      },
      txType === 'Collection' && alsoRecordGiving
    );

    setTxDescription('');
    setTxAmount('1500');
    setShowTxForm(false);
    setTxPage(1);
  };

  return (
    <div className={styles.page}>
      {/* SECTION 1: CLEAN EVENTS SCHEDULE TABLE */}
      <section className={styles.card}>
        <div className={styles.toolbar}>
          <div className={styles.toolbarLeft}>
            <div className={styles.segmentedTrack}>
              <button
                type="button"
                onClick={() => {
                  setListMode('upcoming');
                  setEventsPage(1);
                }}
                className={styles.segmentedBtn(listMode === 'upcoming')}
              >
                <span>Upcoming</span>
                <span className={styles.segmentedCount(listMode === 'upcoming')}>
                  ({upcomingEvents.length})
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setListMode('completed');
                  setEventsPage(1);
                }}
                className={styles.segmentedBtn(listMode === 'completed')}
              >
                <span>Completed</span>
                <span className={styles.segmentedCount(listMode === 'completed')}>
                  ({completedEvents.length})
                </span>
              </button>
            </div>

            <div className={styles.searchWrap}>
              <Search className={styles.searchIcon} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setEventsPage(1);
                }}
                placeholder="Search events..."
                className={styles.searchInput}
              />
            </div>

            <select
              aria-label="Filter category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value as 'all' | EventCategory);
                setEventsPage(1);
              }}
              className={styles.filterSelect}
            >
              <option value="all">All Categories</option>
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.toolbarRight}>
            <button
              type="button"
              onClick={openAddEventForm}
              className={styles.primaryBtn}
            >
              <Plus className={styles.primaryBtnIcon} />
              <span>Add Event</span>
            </button>
          </div>
        </div>

        {/* Inline Add / Edit Event Form */}
        {eventFormMode !== 'closed' && (
          <form onSubmit={handleSubmitEventForm} className={styles.inlinePanelForm}>
            <div className={styles.inlineFormHeader}>
              <h3 className={styles.inlineFormTitle}>
                {eventFormMode === 'add' ? 'New Event' : `Edit: ${selectedEvent?.title}`}
              </h3>
              <button
                type="button"
                onClick={() => setEventFormMode('closed')}
                className={styles.cancelBtn}
              >
                Close
              </button>
            </div>

            <div className={styles.formGrid3}>
              <div className={styles.formCol2}>
                <label className={styles.formLabel}>Title *</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Event name..."
                  className={styles.formInput}
                />
              </div>
              <div>
                <label className={styles.formLabel}>Category</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as EventCategory)}
                  className={styles.formInput}
                >
                  {EVENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={styles.formLabel}>Date *</label>
                <input
                  type="date"
                  required
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className={styles.formInputMono}
                />
              </div>
              <div>
                <label className={styles.formLabel}>Time</label>
                <input
                  type="text"
                  value={formTime}
                  onChange={(e) => setFormTime(e.target.value)}
                  placeholder="9:00 AM"
                  className={styles.formInput}
                />
              </div>
              <div>
                <label className={styles.formLabel}>Budget (₱)</label>
                <input
                  type="number"
                  min={0}
                  value={formBudget}
                  onChange={(e) => setFormBudget(e.target.value)}
                  placeholder="Optional"
                  className={styles.formInputMono}
                />
              </div>
              <div>
                <label className={styles.formLabel}>Location</label>
                <input
                  type="text"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  className={styles.formInput}
                />
              </div>
              <div>
                <label className={styles.formLabel}>Lead</label>
                <input
                  type="text"
                  value={formLead}
                  onChange={(e) => setFormLead(e.target.value)}
                  className={styles.formInput}
                />
              </div>
              <div>
                <label className={styles.formLabel}>Notes</label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Optional note..."
                  className={styles.formInput}
                />
              </div>
            </div>

            <div className={styles.formFooter}>
              <button
                type="button"
                onClick={() => setEventFormMode('closed')}
                className={styles.cancelBtn}
              >
                Cancel
              </button>
              <button type="submit" className={styles.saveGoldBtn}>
                {eventFormMode === 'add' ? 'Save Event' : 'Update Event'}
              </button>
            </div>
          </form>
        )}

        {filteredDirectoryEvents.length === 0 ? (
          <div className={styles.emptyBox}>
            <CalendarDays className={styles.emptyIcon} />
            <p className={styles.emptyTitle}>
              {listMode === 'upcoming' ? 'No upcoming events' : 'No completed events'}
            </p>
            {listMode === 'upcoming' && (
              <button
                type="button"
                onClick={openAddEventForm}
                className={styles.emptyBtn}
              >
                <Plus className={styles.btnIcon} />
                <span>Add Event</span>
              </button>
            )}
          </div>
        ) : (
          <>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead className={styles.thead}>
                  <tr className={styles.thRow}>
                    <th className={styles.th}>Date</th>
                    <th className={styles.th}>Event</th>
                    <th className={styles.thRight}>Attended</th>
                    <th className={styles.thRight}>Net Funds</th>
                    <th className={styles.thRight}>Actions</th>
                  </tr>
                </thead>
                <tbody className={styles.tbody}>
                  {paginatedEvents.map((ev) => {
                    const isSelected = selectedEvent?.id === ev.id;
                    const done = isEventDone(ev);
                    const daysLeft = getDaysUntil(ev.date, REFERENCE_TODAY);
                    const attendeeCount =
                      ev.actualAttendance !== undefined
                        ? Math.max(ev.actualAttendance, (ev.presentMemberIds || []).length)
                        : (ev.presentMemberIds || []).length;

                    const txs = ev.transactions || [];
                    const netFunds = txs.reduce(
                      (acc, tx) => acc + (tx.type === 'Collection' ? tx.amount : -tx.amount),
                      0
                    );

                    return (
                      <tr
                        key={ev.id}
                        onClick={() => {
                          onSelectEvent(ev.id);
                          setEventFormMode('closed');
                          setShowCompleteForm(false);
                          setAttendeePage(1);
                          setTxPage(1);
                        }}
                        className={styles.eventTr(isSelected)}
                      >
                        <td className={styles.tdDateCol}>
                          <div className={styles.dateText}>{formatShortDate(ev.date)}</div>
                          <div className={styles.timeText}>{ev.time}</div>
                          {done ? (
                            <div className={styles.doneStatusText}>
                              <CheckCircle2 className={styles.doneIcon} />
                              <span>Done</span>
                            </div>
                          ) : (
                            <div className={styles.countdownText}>
                              {formatCountdown(daysLeft)}
                            </div>
                          )}
                        </td>

                        <td className={styles.tdEventCol}>
                          <div className={styles.eventTitle}>{ev.title}</div>
                          <div className={styles.eventMetaLine}>
                            <span className={styles.eventCategory(ev.category)}>
                              {ev.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{ev.location}</span>
                            <span aria-hidden="true">·</span>
                            <span>{ev.leadPerson}</span>
                            {sentReminderEventIds?.has(ev.id) && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className={styles.eventRemindedTag}>
                                  <CheckCircle2 className={styles.eventRemindedIcon} />
                                  <span>Reminded</span>
                                </span>
                              </>
                            )}
                          </div>
                        </td>

                        <td className={styles.tdNumeric}>
                          {attendeeCount.toLocaleString()}
                        </td>

                        <td
                          className={
                            txs.length === 0
                              ? styles.tdNumericMuted
                              : styles.tdNetFunds(netFunds)
                          }
                        >
                          {txs.length === 0 ? '—' : formatCurrency(netFunds)}
                        </td>

                        <td
                          className={styles.tdActions}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className={styles.rowIconGroup}>
                            <button
                              type="button"
                              onClick={() => onOpenEventAttendance(ev.id)}
                              title="Attendance & QR"
                              aria-label={`Attendance for ${ev.title}`}
                              className={styles.rowIconBtn}
                            >
                              <QrCode className={styles.btnIcon} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingConfirm({
                                  kind: 'delete-event',
                                  event: ev,
                                })
                              }
                              title="Delete event"
                              aria-label={`Delete ${ev.title}`}
                              className={styles.rowDeleteBtn}
                            >
                              <Trash2 className={styles.btnIcon} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <PaginationBar
              currentPage={safeEventsPage}
              totalPages={totalEventsPages}
              totalItems={filteredDirectoryEvents.length}
              pageSize={EVENTS_PAGE_SIZE}
              itemLabel="events"
              onPageChange={setEventsPage}
              variant="footer"
            />
          </>
        )}
      </section>

      {/* SECTION 2: SELECTED EVENT DETAILS */}
      {selectedEvent && (
        <section className={styles.card}>
          <div className={styles.detailHeader}>
            <div className={styles.detailTopRow}>
              <div className={styles.detailTitleWrap}>
                <h2 className={styles.detailTitle}>{selectedEvent.title}</h2>
                <div className={styles.detailMeta}>
                  <span className={styles.eventCategory(selectedEvent.category)}>
                    {selectedEvent.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {formatShortDate(selectedEvent.date)} · {selectedEvent.time}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className={styles.detailLocation}>
                    <MapPin className={styles.btnIcon} />
                    <span>{selectedEvent.location}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Lead: {selectedEvent.leadPerson}</span>
                  {selectedEvent.budgetTarget ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Budget: {formatCurrency(selectedEvent.budgetTarget)}</span>
                    </>
                  ) : null}
                </div>
                {(selectedEvent.notes || selectedEvent.completionNotes) && (
                  <p className={styles.detailNotes}>
                    {selectedEvent.completionNotes || selectedEvent.notes}
                  </p>
                )}
              </div>

              <div className={styles.detailActions}>
                <button
                  type="button"
                  onClick={() => onOpenEventAttendance(selectedEvent.id)}
                  className={styles.actionBtnAttendance}
                >
                  <QrCode className={styles.btnIcon} />
                  <span>Attendance & QR</span>
                </button>

                {(() => {
                  const isEventReminded =
                    sentReminderEventIds?.has(selectedEvent.id) ?? false;
                  return (
                    <button
                      type="button"
                      disabled={isEventReminded}
                      onClick={() => onSendEventReminder(selectedEvent)}
                      className={
                        isEventReminded
                          ? styles.actionBtnReminded
                          : styles.actionBtnOutline
                      }
                    >
                      {isEventReminded ? (
                        <>
                          <CheckCircle2 className={styles.btnIcon} />
                          <span>Reminded</span>
                        </>
                      ) : (
                        <>
                          <Bell className={styles.btnIcon} />
                          <span>Remind</span>
                        </>
                      )}
                    </button>
                  );
                })()}

                <button
                  type="button"
                  onClick={openEditEventForm}
                  className={styles.actionBtnOutline}
                >
                  <Edit3 className={styles.btnIcon} />
                  <span>Edit</span>
                </button>

                {isEventDone(selectedEvent) ? (
                  <button
                    type="button"
                    onClick={() =>
                      setPendingConfirm({
                        kind: 'reopen-event',
                        event: selectedEvent,
                      })
                    }
                    className={styles.actionBtnReopen}
                  >
                    <RotateCcw className={styles.btnIcon} />
                    <span>Reopen</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setCompleteAttendance(
                        String(
                          selectedEvent.actualAttendance ??
                            (selectedEvent.presentMemberIds || []).length
                        )
                      );
                      setCompleteNotes(selectedEvent.completionNotes || '');
                      setShowCompleteForm((prev) => !prev);
                    }}
                    className={styles.actionBtnComplete}
                  >
                    <CheckCircle2 className={styles.btnIcon} />
                    <span>Mark Done</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setPendingConfirm({
                      kind: 'delete-event',
                      event: selectedEvent,
                    })
                  }
                  className={styles.actionBtnDelete}
                  aria-label={`Delete ${selectedEvent.title}`}
                >
                  <Trash2 className={styles.btnIcon} />
                </button>
              </div>
            </div>

            <div className={styles.segmentedTrack}>
              <button
                type="button"
                onClick={() => setActiveTab('attendance')}
                className={styles.segmentedBtn(activeTab === 'attendance')}
              >
                <Users className={styles.btnIcon} />
                <span>Attendance ({selectedEventAttendance.totalCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('finance')}
                className={styles.segmentedBtn(activeTab === 'finance')}
              >
                <Coins className={styles.btnIcon} />
                <span>
                  Collections &amp; Expenses ({(selectedEvent.transactions || []).length})
                </span>
              </button>
            </div>
          </div>

          {showCompleteForm && (
            <form
              onSubmit={handleConfirmComplete}
              className={styles.inlinePanelSuccess}
            >
              <div className={styles.inlineFormHeader}>
                <span className={styles.inlineCompleteTitle}>
                  <CheckCircle2 className={styles.btnIcon} />
                  <span>Mark Event Done</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowCompleteForm(false)}
                  className={styles.cancelBtn}
                >
                  Cancel
                </button>
              </div>
              <div className={styles.formGrid3}>
                <div>
                  <label className={styles.formLabel}>Final Attendance</label>
                  <input
                    type="number"
                    min={0}
                    value={completeAttendance}
                    onChange={(e) => setCompleteAttendance(e.target.value)}
                    className={styles.formInputMono}
                  />
                </div>
                <div className={styles.formCol2}>
                  <label className={styles.formLabel}>Summary Note</label>
                  <input
                    type="text"
                    value={completeNotes}
                    onChange={(e) => setCompleteNotes(e.target.value)}
                    placeholder="Optional post-event note..."
                    className={styles.formInput}
                  />
                </div>
              </div>
              <div className={styles.formFooter}>
                <button type="submit" className={styles.saveGreenBtn}>
                  <Check className={styles.btnIcon} />
                  <span>Confirm Done</span>
                </button>
              </div>
            </form>
          )}

          <div className={styles.detailBody}>
            {/* TAB 1: VIEW-ONLY ATTENDANCE TURNOUT */}
            {activeTab === 'attendance' && (
              <>
                <div className={styles.summaryStrip}>
                  <div className={styles.summaryMetrics}>
                    <span>
                      Attended:{' '}
                      <strong className={styles.metricHighlightGreen}>
                        {selectedEventAttendance.totalCount.toLocaleString()}
                      </strong>{' '}
                      ({selectedEventAttendance.rate}%)
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className={styles.tokenMono}>
                      QR: {getEventQrToken(selectedEvent)}
                    </span>
                  </div>

                  <div className={styles.summaryControls}>
                    <div className={styles.searchWrap}>
                      <Search className={styles.searchIcon} />
                      <input
                        type="search"
                        value={attendeeSearch}
                        onChange={(e) => {
                          setAttendeeSearch(e.target.value);
                          setAttendeePage(1);
                        }}
                        placeholder="Search attendees..."
                        className={styles.searchInput}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenEventAttendance(selectedEvent.id)}
                      className={styles.primaryBtn}
                    >
                      <QrCode className={styles.primaryBtnIcon} />
                      <span>Open Attendance &amp; QR</span>
                    </button>
                  </div>
                </div>

                {selectedEventAttendance.filteredAttendees.length === 0 ? (
                  <div className={styles.emptyBox}>
                    <Users className={styles.emptyIcon} />
                    <p className={styles.emptyTitle}>
                      {selectedEventAttendance.loggedCount === 0
                        ? 'No attendees logged yet.'
                        : 'No matching attendees.'}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className={styles.innerTableWrap}>
                      <table className={styles.table}>
                        <thead className={styles.thead}>
                          <tr className={styles.thRow}>
                            <th className={styles.th}>QR ID</th>
                            <th className={styles.th}>Member</th>
                            <th className={styles.th}>Family</th>
                            <th className={styles.th}>Status</th>
                          </tr>
                        </thead>
                        <tbody className={styles.tbody}>
                          {paginatedAttendees.map((m) => (
                            <tr key={m.id} className={styles.tr}>
                              <td className={styles.tdAttendeeQr}>{m.qrCode}</td>
                              <td className={styles.tdAttendeeName}>
                                {m.firstName} {m.lastName}
                              </td>
                              <td className={styles.tdAttendeeMeta}>
                                {m.familyName} · {m.householdRole}
                              </td>
                              <td className={styles.tdAttendeeMeta}>
                                {m.membershipStatus}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <PaginationBar
                      currentPage={safeAttendeePage}
                      totalPages={totalAttendeePages}
                      totalItems={selectedEventAttendance.filteredAttendees.length}
                      pageSize={SUB_TABLE_PAGE_SIZE}
                      itemLabel="attendees"
                      onPageChange={setAttendeePage}
                      variant="compact"
                    />
                  </>
                )}
              </>
            )}

            {/* TAB 2: COLLECTIONS & EXPENSES */}
            {activeTab === 'finance' && (
              <>
                <div className={styles.summaryStrip}>
                  <div className={styles.summaryMetrics}>
                    <span>
                      Collected:{' '}
                      <strong className={styles.metricHighlightGreen}>
                        {formatCurrency(selectedEventFinance.collected)}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Expenses:{' '}
                      <strong className={styles.metricHighlightRed}>
                        {formatCurrency(selectedEventFinance.spent)}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Net:{' '}
                      <strong className={styles.metricHighlightNavy}>
                        {formatCurrency(selectedEventFinance.net)}
                      </strong>
                    </span>
                  </div>

                  <div className={styles.summaryControls}>
                    <div className={styles.segmentedTrack}>
                      {(['all', 'Collection', 'Expense'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => {
                            setTxTypeFilter(t);
                            setTxPage(1);
                          }}
                          className={styles.segmentedBtn(txTypeFilter === t)}
                        >
                          {t === 'all'
                            ? 'All'
                            : t === 'Collection'
                            ? 'Collections'
                            : 'Expenses'}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowTxForm((prev) => !prev)}
                      className={styles.primaryBtn}
                    >
                      {showTxForm ? (
                        <>
                          <X className={styles.btnIcon} />
                          <span>Close</span>
                        </>
                      ) : (
                        <>
                          <Plus className={styles.primaryBtnIcon} />
                          <span>Add Entry</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {showTxForm && (
                  <form onSubmit={handleSubmitTransaction} className={styles.txFormBox}>
                    <div className={styles.formGrid3}>
                      <div>
                        <label className={styles.formLabel}>Type</label>
                        <select
                          value={txType}
                          onChange={(e) => {
                            const next = e.target.value as EventTransactionType;
                            setTxType(next);
                            setTxCategory(
                              next === 'Collection'
                                ? COLLECTION_PRESETS[0]
                                : EXPENSE_PRESETS[0]
                            );
                          }}
                          className={styles.formInput}
                        >
                          <option value="Expense">Expense</option>
                          <option value="Collection">Collection</option>
                        </select>
                      </div>

                      <div>
                        <label className={styles.formLabel}>Category *</label>
                        <input
                          type="text"
                          required
                          list="event-tx-presets"
                          value={txCategory}
                          onChange={(e) => setTxCategory(e.target.value)}
                          className={styles.formInput}
                        />
                        <datalist id="event-tx-presets">
                          {(txType === 'Collection'
                            ? COLLECTION_PRESETS
                            : EXPENSE_PRESETS
                          ).map((p) => (
                            <option key={p} value={p} />
                          ))}
                        </datalist>
                      </div>

                      <div>
                        <label className={styles.formLabel}>Amount (₱) *</label>
                        <input
                          type="number"
                          min={1}
                          step={1}
                          required
                          value={txAmount}
                          onChange={(e) => setTxAmount(e.target.value)}
                          className={styles.formInputMono}
                        />
                      </div>

                      <div>
                        <label className={styles.formLabel}>Method</label>
                        <select
                          value={txMethod}
                          onChange={(e) =>
                            setTxMethod(e.target.value as PaymentMethod)
                          }
                          className={styles.formInput}
                        >
                          {PAYMENT_METHODS.map((pm) => (
                            <option key={pm} value={pm}>
                              {pm}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className={styles.formLabel}>Date</label>
                        <input
                          type="date"
                          value={txDate}
                          onChange={(e) => setTxDate(e.target.value)}
                          className={styles.formInputMono}
                        />
                      </div>

                      <div>
                        <label className={styles.formLabel}>Handled By</label>
                        <input
                          type="text"
                          value={txHandledBy}
                          onChange={(e) => setTxHandledBy(e.target.value)}
                          className={styles.formInput}
                        />
                      </div>

                      <div className={styles.formCol2}>
                        <label className={styles.formLabel}>Notes</label>
                        <input
                          type="text"
                          value={txDescription}
                          onChange={(e) => setTxDescription(e.target.value)}
                          placeholder="Optional details..."
                          className={styles.formInput}
                        />
                      </div>
                    </div>

                    <div className={styles.txLinkToggleRow}>
                      {txType === 'Collection' ? (
                        <label className={styles.checkboxLabel}>
                          <input
                            type="checkbox"
                            checked={alsoRecordGiving}
                            onChange={(e) => setAlsoRecordGiving(e.target.checked)}
                            className={styles.checkboxInput}
                          />
                          <span>Also post to Giving Records</span>
                        </label>
                      ) : (
                        <span />
                      )}

                      <div className={styles.formFooter}>
                        <button
                          type="button"
                          onClick={() => setShowTxForm(false)}
                          className={styles.cancelBtn}
                        >
                          Cancel
                        </button>
                        <button type="submit" className={styles.saveGoldBtn}>
                          Save Entry
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                {selectedEventFinance.filtered.length === 0 ? (
                  <div className={styles.emptyBox}>
                    <Coins className={styles.emptyIcon} />
                    <p className={styles.emptyTitle}>No entries yet.</p>
                  </div>
                ) : (
                  <>
                    <div className={styles.innerTableWrap}>
                      <table className={styles.table}>
                        <thead className={styles.thead}>
                          <tr className={styles.thRow}>
                            <th className={styles.th}>Date</th>
                            <th className={styles.th}>Type</th>
                            <th className={styles.th}>Details</th>
                            <th className={styles.th}>Method</th>
                            <th className={styles.thRight}>Amount</th>
                            <th className={styles.thRight}>Action</th>
                          </tr>
                        </thead>
                        <tbody className={styles.tbody}>
                          {paginatedTxs.map((tx) => (
                            <tr key={tx.id} className={styles.tr}>
                              <td className={styles.tdLedgerDate}>
                                {formatShortDate(tx.date)}
                              </td>
                              <td className={styles.tdLedgerType(tx.type)}>{tx.type}</td>
                              <td className={styles.tdLedgerDescCell}>
                                <div className={styles.tdLedgerTitle}>
                                  {tx.category}
                                </div>
                                <div className={styles.tdLedgerSub}>
                                  {tx.description} · {tx.handledBy}
                                </div>
                              </td>
                              <td className={styles.tdLedgerMethod}>{tx.method}</td>
                              <td className={styles.tdLedgerAmount(tx.type)}>
                                {tx.type === 'Collection' ? '+' : '-'}
                                {formatCurrency(tx.amount)}
                              </td>
                              <td className={styles.tdLedgerAction}>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPendingConfirm({
                                      kind: 'delete-tx',
                                      eventId: selectedEvent.id,
                                      eventTitle: selectedEvent.title,
                                      tx,
                                    })
                                  }
                                  aria-label={`Remove ${tx.category}`}
                                  className={styles.rowDeleteBtn}
                                >
                                  <Trash2 className={styles.btnIcon} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <PaginationBar
                      currentPage={safeTxPage}
                      totalPages={totalTxPages}
                      totalItems={selectedEventFinance.filtered.length}
                      pageSize={SUB_TABLE_PAGE_SIZE}
                      itemLabel="entries"
                      onPageChange={setTxPage}
                      variant="compact"
                    />
                  </>
                )}
              </>
            )}
          </div>
        </section>
      )}

      <ConfirmActionModal
        open={pendingConfirm !== null}
        title={
          pendingConfirm?.kind === 'delete-event'
            ? 'Delete Church Event?'
            : pendingConfirm?.kind === 'delete-tx'
              ? 'Delete Financial Entry?'
              : 'Reopen Completed Event?'
        }
        message={
          pendingConfirm?.kind === 'delete-event'
            ? 'Are you sure you want to delete this event? Admin confirmation is required before removing records.'
            : pendingConfirm?.kind === 'delete-tx'
              ? `Are you sure you want to remove this ${pendingConfirm.tx.type.toLowerCase()} entry from ${pendingConfirm.eventTitle}?`
              : 'Are you sure you want to move this completed event back to Upcoming?'
        }
        itemLabel={
          pendingConfirm?.kind === 'delete-event'
            ? `${pendingConfirm.event.title} · ${formatShortDate(pendingConfirm.event.date)} (${pendingConfirm.event.category})`
            : pendingConfirm?.kind === 'delete-tx'
              ? `${pendingConfirm.tx.category} · ${formatCurrency(pendingConfirm.tx.amount)} (${pendingConfirm.tx.method})`
              : pendingConfirm?.kind === 'reopen-event'
                ? `${pendingConfirm.event.title} · ${formatShortDate(pendingConfirm.event.date)}`
                : undefined
        }
        detailNote={
          pendingConfirm?.kind === 'delete-event'
            ? `This will permanently remove the event, its attendance list, and ${(pendingConfirm.event.transactions || []).length} financial ledger entr${(pendingConfirm.event.transactions || []).length === 1 ? 'y' : 'ies'}.`
            : pendingConfirm?.kind === 'delete-tx'
              ? pendingConfirm.tx.linkedTitheId
                ? 'This collection is also linked to Giving Records and will be removed from both places.'
                : 'This action cannot be undone.'
              : pendingConfirm?.kind === 'reopen-event'
                ? 'Any recorded completion summary note or final attendance override will be cleared.'
                : undefined
        }
        confirmLabel={
          pendingConfirm?.kind === 'delete-event'
            ? 'Yes, Delete Event'
            : pendingConfirm?.kind === 'delete-tx'
              ? 'Yes, Delete Entry'
              : 'Yes, Reopen Event'
        }
        tone={pendingConfirm?.kind === 'reopen-event' ? 'warning' : 'danger'}
        onCancel={() => setPendingConfirm(null)}
        onConfirm={() => {
          if (!pendingConfirm) return;
          if (pendingConfirm.kind === 'delete-event') {
            onDeleteEvent(pendingConfirm.event.id);
          } else if (pendingConfirm.kind === 'delete-tx') {
            onDeleteEventTransaction(pendingConfirm.eventId, pendingConfirm.tx.id);
          } else if (pendingConfirm.kind === 'reopen-event') {
            onUpdateEventStatus(pendingConfirm.event.id, 'Upcoming');
          }
          setPendingConfirm(null);
        }}
      />
    </div>
  );
};
