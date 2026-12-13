import React, { useEffect, useMemo, useState } from 'react';
import {
  AppSection,
  ChurchEvent,
  ChurchGroup,
  ChurchSettings,
  EventTransaction,
  Member,
  ReminderChannel,
  ReminderItem,
  ReminderType,
  SundayService,
  TitheRecord,
} from './types/church';
import {
  buildSeedDatabase,
  DEFAULT_SETTINGS,
  LATEST_COMPLETED_SUNDAY,
  REFERENCE_TODAY,
} from './data/seedData';
import {
  ConsecutiveAbsenceInfo,
  getBirthdaysForFilter,
  getMembersWithConsecutiveAbsences,
} from './utils/churchHelpers';
import {
  generateSessionQrToken,
  getEventQrToken,
  getSundayQrToken,
} from './utils/qrTokens';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { UpcomingEventsView } from './components/UpcomingEventsView';
import { AttendanceView } from './components/AttendanceView';
import { MembersView } from './components/MembersView';
import { ServiceTenuresView } from './components/ServiceTenuresView';
import { BirthdaysView } from './components/BirthdaysView';
import { GroupsView } from './components/GroupsView';
import { TithesView } from './components/TithesView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { MemberModal } from './components/MemberModal';
import { MemberQrModal } from './components/MemberQrModal';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import {
  ReminderComposeDraft,
  SendReminderModal,
} from './components/SendReminderModal';
import { AdminLoginView, AdminSessionInfo } from './components/AdminLoginView';
import { SelfCheckInView } from './components/SelfCheckInView';
import { appStyles } from './styles/App.styles';

const STORAGE_KEY = 'sanctuary_ledger_db_v3';
const SEED_DATA_MIGRATION_KEY = 'sanctuary_ledger_seed_cap_v1';
const MAX_SEED_RECORDS = 5;

const LEGACY_SEED_TITHE_NOTES = new Set([
  'Consolidated Sunday tithes count',
  'General Sunday love offering',
  'Local & outreach missions collection',
  'Sanctuary & facility stewardship fund',
  'Congregation thanksgiving offering',
]);

function getNumberedSeedId(id: string, prefix: string): number | null {
  if (!id.startsWith(prefix)) return null;
  const suffix = id.slice(prefix.length);
  return /^\d+$/.test(suffix) ? Number(suffix) : null;
}

function trimLegacySeedRecords<T>(
  records: T[],
  isLegacySeed: (record: T) => boolean,
  selectSeedRecords: (seedRecords: T[]) => T[]
): T[] {
  const legacySeeds = records.filter(isLegacySeed);
  const retainedSeeds = new Set(selectSeedRecords(legacySeeds));
  return records.filter(
    (record) => !isLegacySeed(record) || retainedSeeds.has(record)
  );
}

export default function App() {
  const initialDb = useMemo(() => {
    const freshSeed = buildSeedDatabase();
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          Array.isArray(parsed.members) &&
          parsed.members.length > 0 &&
          Array.isArray(parsed.services)
        ) {
          const shouldTrimLegacySeeds =
            localStorage.getItem(SEED_DATA_MIGRATION_KEY) !== '1';
          const savedMembers = shouldTrimLegacySeeds
            ? trimLegacySeedRecords(
                parsed.members as Member[],
                (member) => {
                  const seedNumber = getNumberedSeedId(member.id, 'MEM-');
                  return seedNumber !== null && seedNumber <= 724;
                },
                (seedMembers) =>
                  seedMembers
                    .slice()
                    .sort((a, b) => a.id.localeCompare(b.id))
                    .slice(0, MAX_SEED_RECORDS)
              )
            : (parsed.members as Member[]);
          const savedTithes = Array.isArray(parsed.tithes)
            ? (parsed.tithes as TitheRecord[])
            : freshSeed.tithes;
          const trimmedTithes = shouldTrimLegacySeeds
            ? trimLegacySeedRecords(
                savedTithes,
                (tithe) =>
                  LEGACY_SEED_TITHE_NOTES.has(tithe.notes || '') &&
                  tithe.recordedAt === `${tithe.sundayDate}T12:15:00`,
                (seedTithes) =>
                  seedTithes
                    .slice()
                    .sort((a, b) =>
                      `${a.sundayDate}-${a.id}`.localeCompare(
                        `${b.sundayDate}-${b.id}`
                      )
                    )
                    .slice(-MAX_SEED_RECORDS)
              )
            : savedTithes;
          const savedServicesBeforeTrim = parsed.services as SundayService[];
          const savedServicesToHydrate = shouldTrimLegacySeeds
            ? trimLegacySeedRecords(
                savedServicesBeforeTrim,
                (service) =>
                  service.label === `Sunday Worship · ${service.date}`,
                (seedServices) =>
                  seedServices
                    .slice()
                    .sort((a, b) => a.date.localeCompare(b.date))
                    .slice(-MAX_SEED_RECORDS)
              )
            : savedServicesBeforeTrim;
          const savedServices = savedServicesToHydrate.map((s) => ({
            ...s,
            qrToken: getSundayQrToken(s),
          }));
          const savedDec6 = savedServices.find((s) => s.date === LATEST_COMPLETED_SUNDAY);
          const freshDec6 = freshSeed.services.find((s) => s.date === LATEST_COMPLETED_SUNDAY);
          const hasDecTithes = trimmedTithes.some((t) => t.sundayDate.startsWith('2026-12-'));
          const needsDecBackfill =
            Boolean(savedDec6 && savedDec6.presentMemberIds.length === 0 && freshDec6 && freshDec6.presentMemberIds.length > 0) &&
            !hasDecTithes;

          const hydratedServices = needsDecBackfill && freshDec6
            ? savedServices.map((s) => (s.date === LATEST_COMPLETED_SUNDAY ? freshDec6 : s))
            : savedServices;

          const hydratedTithes = needsDecBackfill
            ? [
                ...freshSeed.tithes.filter((t) => t.sundayDate.startsWith('2026-12-')),
                ...trimmedTithes,
              ]
            : trimmedTithes;

          const savedEvents =
            Array.isArray(parsed.events) && parsed.events.length > 0
              ? (parsed.events as ChurchEvent[])
              : freshSeed.events;
          const trimmedEvents = shouldTrimLegacySeeds
            ? trimLegacySeedRecords(
                savedEvents,
                (event) => {
                  const seedNumber = getNumberedSeedId(event.id, 'EVT-');
                  return seedNumber !== null && seedNumber <= 10;
                },
                (seedEvents) =>
                  seedEvents.filter(
                    (event) => (getNumberedSeedId(event.id, 'EVT-') || 0) <= MAX_SEED_RECORDS
                  )
              )
            : savedEvents;
          const rawSavedEvents = trimmedEvents;
          const hasStaleNovSeedEvents = rawSavedEvents.some(
            (ev) => ev.id === 'EVT-001' && ev.date === '2026-11-21' && ev.status === 'Upcoming'
          );
          const seedEventIds = new Set(freshSeed.events.map((e) => e.id));
          const mergedEvents = (
            hasStaleNovSeedEvents
              ? [
                  ...freshSeed.events,
                  ...rawSavedEvents.filter((ev) => !seedEventIds.has(ev.id)),
                ]
              : rawSavedEvents
          ).map((ev) => ({
            ...ev,
            qrToken: getEventQrToken(ev),
            presentMemberIds: Array.isArray(ev.presentMemberIds)
              ? ev.presentMemberIds
              : [],
            transactions: Array.isArray(ev.transactions)
              ? ev.transactions
              : [],
            tasks: Array.isArray(ev.tasks) ? ev.tasks : [],
          }));

          const savedReminders = Array.isArray(parsed.reminders)
            ? (parsed.reminders as ReminderItem[])
            : freshSeed.reminders;
          const rawReminders = shouldTrimLegacySeeds
            ? trimLegacySeedRecords(
                savedReminders,
                (reminder) =>
                  reminder.id === 'REM-SUN-01' ||
                  reminder.id === 'REM-BDAY-01' ||
                  /^REM-ABS-\d+$/.test(reminder.id),
                (seedReminders) => seedReminders.slice(0, MAX_SEED_RECORDS)
              )
            : savedReminders;
          const hasStaleNovReminder = rawReminders.some(
            (r) => r.id === 'REM-SUN-01' && r.targetDate === '2026-11-22'
          );
          const mergedReminders = hasStaleNovReminder
            ? [
                ...freshSeed.reminders,
                ...rawReminders.filter(
                  (r) => r.id !== 'REM-SUN-01' && r.id !== 'REM-BDAY-01' && !r.id.startsWith('REM-ABS-')
                ),
              ]
            : rawReminders;
          const savedGroups =
            Array.isArray(parsed.groups) && parsed.groups.length > 0
              ? (parsed.groups as ChurchGroup[])
              : freshSeed.groups;
          const trimmedGroups = shouldTrimLegacySeeds
            ? trimLegacySeedRecords(
                savedGroups,
                (group) => {
                  const seedNumber = getNumberedSeedId(group.id, 'GRP-');
                  return seedNumber !== null && seedNumber <= 10;
                },
                (seedGroups) =>
                  seedGroups.filter(
                    (group) =>
                      (getNumberedSeedId(group.id, 'GRP-') || 0) <=
                      MAX_SEED_RECORDS
                  )
              )
            : savedGroups;

          return {
            members: savedMembers,
            services: hydratedServices,
            tithes: hydratedTithes,
            reminders: mergedReminders,
            groups: trimmedGroups,
            events: mergedEvents,
            settings: parsed.settings
              ? (() => {
                  const s = parsed.settings as ChurchSettings;
                  const isLegacyDefault =
                    !s.churchName || s.churchName === 'Sanctuary Ledger';
                  return {
                    ...DEFAULT_SETTINGS,
                    ...s,
                    churchName: isLegacyDefault
                      ? DEFAULT_SETTINGS.churchName
                      : s.churchName,
                    denomination:
                      s.denomination || DEFAULT_SETTINGS.denomination,
                    facebookPage:
                      s.facebookPage || DEFAULT_SETTINGS.facebookPage,
                    adminLabel:
                      s.adminLabel === 'Parish Admin' || !s.adminLabel
                        ? DEFAULT_SETTINGS.adminLabel
                        : s.adminLabel,
                    churchAddress:
                      s.churchAddress ===
                        'Brgy. San Nicolas, San Fernando, Pampanga' ||
                      !s.churchAddress
                        ? DEFAULT_SETTINGS.churchAddress
                        : s.churchAddress,
                    contactEmail:
                      s.contactEmail === 'office@sanctuaryledger.org' ||
                      !s.contactEmail
                        ? DEFAULT_SETTINGS.contactEmail
                        : s.contactEmail,
                  } as ChurchSettings;
                })()
              : freshSeed.settings,
          };
        }
      }
    } catch {
      // Fallback to fresh seed if storage is unavailable or invalid
    }
    return freshSeed;
  }, []);

  const [members, setMembers] = useState<Member[]>(initialDb.members);
  const [services, setServices] = useState<SundayService[]>(initialDb.services);
  const [tithes, setTithes] = useState<TitheRecord[]>(initialDb.tithes);
  const [reminders, setReminders] = useState<ReminderItem[]>(
    initialDb.reminders
  );
  const [groups, setGroups] = useState<ChurchGroup[]>(initialDb.groups);
  const [events, setEvents] = useState<ChurchEvent[]>(initialDb.events);
  const [settings, setSettings] = useState<ChurchSettings>(initialDb.settings);

  // Navigation & Global Filters
  const [activeSection, setActiveSection] = useState<AppSection>('dashboard');
  const [selectedYear, setSelectedYear] = useState<number>(
    initialDb.settings.defaultReportYear || 2026
  );
  const [selectedMonth, setSelectedMonth] = useState<number | 'all'>(11); // December (0-indexed = 11)
  const [selectedSundayDate, setSelectedSundayDate] = useState<string>(
    LATEST_COMPLETED_SUNDAY
  );
  const [attendanceMode, setAttendanceMode] = useState<'sunday' | 'event'>('sunday');
  const [selectedEventId, setSelectedEventId] = useState<string>(() => {
    const firstUpcoming = initialDb.events.find(
      (ev) => ev.status !== 'Completed' && ev.date >= REFERENCE_TODAY
    );
    return firstUpcoming?.id || initialDb.events[0]?.id || '';
  });

  // Modals & Drawers
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [qrModalMember, setQrModalMember] = useState<Member | null>(null);
  const [reminderDraft, setReminderDraft] =
    useState<ReminderComposeDraft | null>(null);
  const [directoryFamilyFilter, setDirectoryFamilyFilter] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Admin Authentication State (token kept strictly in React memory)
  const [authStatus, setAuthStatus] = useState<
    'loading' | 'setup' | 'login' | 'authenticated'
  >('loading');
  const [adminSession, setAdminSession] = useState<AdminSessionInfo | null>(
    null
  );
  const [defaultAdminUsername, setDefaultAdminUsername] = useState('admin');

  const publicCheckInParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    if (params.get('checkin') !== '1') return null;
    const kind = params.get('kind');
    const sessionKey = params.get('session') || '';
    const token = params.get('token') || '';
    if ((kind !== 'sunday' && kind !== 'event') || !sessionKey || !token) {
      return null;
    }
    return { kind, sessionKey, token } as const;
  }, []);

  useEffect(() => {
    if (publicCheckInParams) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/admin/auth/status');
        if (!res.ok) throw new Error('Auth status check failed');
        const data = (await res.json()) as {
          mode?: 'setup' | 'login';
          username?: string;
        };
        if (cancelled) return;
        if (data.username) setDefaultAdminUsername(data.username);
        setAuthStatus(data.mode === 'setup' ? 'setup' : 'login');
      } catch {
        if (!cancelled) setAuthStatus('login');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          members,
          services,
          tithes,
          reminders,
          groups,
          events,
          settings,
        })
      );
      localStorage.setItem(SEED_DATA_MIGRATION_KEY, '1');
    } catch {
      // Ignore quota errors cleanly
    }
  }, [members, services, tithes, reminders, groups, events, settings]);

  // Sync active check-in directory & session tokens to Express backend when Admin is signed in
  useEffect(() => {
    if (
      publicCheckInParams ||
      authStatus !== 'authenticated' ||
      !adminSession?.token
    ) {
      return;
    }

    const controller = new AbortController();
    fetch('/api/admin/checkin/sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminSession.token}`,
      },
      body: JSON.stringify({
        churchName: settings.churchName,
        sundayServiceTime: settings.sundayServiceTime,
        members: members.map((m) => ({
          id: m.id,
          fullName: `${m.firstName} ${m.lastName}`,
          familyId: m.familyId,
          familyName: m.familyName,
          qrCode: m.qrCode,
          status: m.status,
        })),
        services: services.map((s) => ({
          date: s.date,
          serviceType: s.serviceType,
          qrToken: getSundayQrToken(s),
          presentMemberIds: s.presentMemberIds,
        })),
        events: events.map((ev) => ({
          id: ev.id,
          title: ev.title,
          date: ev.date,
          time: ev.time,
          location: ev.location,
          qrToken: getEventQrToken(ev),
          presentMemberIds: ev.presentMemberIds || [],
        })),
      }),
      signal: controller.signal,
    }).catch(() => {
      // Ignore transient sync errors
    });

    return () => controller.abort();
  }, [
    publicCheckInParams,
    authStatus,
    adminSession?.token,
    members,
    services,
    events,
    settings.churchName,
    settings.sundayServiceTime,
  ]);

  // Poll live phone check-ins from server while Admin is active
  useEffect(() => {
    if (
      publicCheckInParams ||
      authStatus !== 'authenticated' ||
      !adminSession?.token
    ) {
      return;
    }

    const syncFromServer = async () => {
      try {
        const res = await fetch('/api/admin/checkin/updates', {
          headers: { Authorization: `Bearer ${adminSession.token}` },
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          sundays?: Record<string, string[]>;
          events?: Record<string, string[]>;
        };

        if (data.sundays) {
          setServices((prev) => {
            let changed = false;
            const next = prev.map((srv) => {
              const serverIds = data.sundays?.[srv.date];
              if (!Array.isArray(serverIds)) return srv;
              if (
                serverIds.length === srv.presentMemberIds.length &&
                serverIds.every((id, i) => srv.presentMemberIds[i] === id)
              ) {
                return srv;
              }
              changed = true;
              return { ...srv, presentMemberIds: serverIds };
            });
            return changed ? next : prev;
          });
        }

        if (data.events) {
          setEvents((prev) => {
            let changed = false;
            const next = prev.map((ev) => {
              const serverIds = data.events?.[ev.id];
              if (!Array.isArray(serverIds)) return ev;
              const currentIds = ev.presentMemberIds || [];
              if (
                serverIds.length === currentIds.length &&
                serverIds.every((id, i) => currentIds[i] === id)
              ) {
                return ev;
              }
              changed = true;
              return { ...ev, presentMemberIds: serverIds };
            });
            return changed ? next : prev;
          });
        }
      } catch {
        // Ignore transient poll errors
      }
    };

    const initialTimer = window.setTimeout(syncFromServer, 600);
    const intervalId = window.setInterval(syncFromServer, 3000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
    };
  }, [publicCheckInParams, authStatus, adminSession?.token]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // Compute consecutive Sundays absent alerts live using threshold from settings
  const consecutiveAbsences = useMemo(
    () =>
      getMembersWithConsecutiveAbsences(
        members,
        services,
        REFERENCE_TODAY,
        settings.absenceAlertThreshold || 2
      ),
    [members, services, settings.absenceAlertThreshold]
  );

  const activeMemberCount = useMemo(
    () => members.filter((m) => m.status === 'Active').length,
    [members]
  );

  const unreadNotifications = useMemo(
    () => reminders.filter((r) => !r.read).length,
    [reminders]
  );

  const sentReminderMemberIds = useMemo(() => {
    const set = new Set<string>();
    reminders.forEach((r) => {
      if (r.sent && r.memberId && r.type === 'Absence Alert') set.add(r.memberId);
    });
    return set;
  }, [reminders]);

  const sentBirthdayGreetingMemberIds = useMemo(() => {
    const set = new Set<string>();
    reminders.forEach((r) => {
      if (r.sent && r.memberId && r.type === 'Birthday') set.add(r.memberId);
    });
    return set;
  }, [reminders]);

  const sentReminderEventIds = useMemo(() => {
    const set = new Set<string>();
    reminders.forEach((r) => {
      if (r.sent && r.eventId) set.add(r.eventId);
      if (
        r.sent &&
        r.type === 'Custom' &&
        r.title.startsWith('Upcoming Event · ')
      ) {
        const eventTitle = r.title.replace('Upcoming Event · ', '');
        const match = events.find((e) => e.title === eventTitle);
        if (match) set.add(match.id);
      }
    });
    return set;
  }, [reminders, events]);

  const weeklyBirthdaysCount = useMemo(
    () =>
      getBirthdaysForFilter(
        members,
        'weekly',
        selectedMonth === 'all' ? 11 : selectedMonth,
        REFERENCE_TODAY
      ).length,
    [members, selectedMonth]
  );

  const upcomingEventsCount = useMemo(
    () =>
      events.filter(
        (ev) =>
          ev.status !== 'Completed' &&
          (ev.status === 'Upcoming' || ev.date >= REFERENCE_TODAY)
      ).length,
    [events]
  );

  const existingFamilies = useMemo(() => {
    const map = new Map<
      string,
      { familyId: string; familyName: string; address: string }
    >();
    members.forEach((m) => {
      if (!map.has(m.familyId)) {
        map.set(m.familyId, {
          familyId: m.familyId,
          familyName: m.familyName,
          address: m.address,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) =>
      a.familyName.localeCompare(b.familyName)
    );
  }, [members]);

  // Handlers
  const handleChangeYear = (year: number) => {
    setSelectedYear(year);
    const match = services.find((s) => s.date.startsWith(`${year}-`));
    if (match) setSelectedSundayDate(match.date);
  };

  const handleChangeMonth = (month: number | 'all') => {
    setSelectedMonth(month);
    if (month !== 'all') {
      const prefix = `${selectedYear}-${String(month + 1).padStart(2, '0')}`;
      const match = services.find((s) => s.date.startsWith(prefix));
      if (match) setSelectedSundayDate(match.date);
    }
  };

  const handleToggleAttendance = (
    sundayDate: string,
    memberIds: string[],
    markPresent: boolean
  ) => {
    setServices((prev) =>
      prev.map((srv) => {
        if (srv.date !== sundayDate) return srv;
        const nextSet = new Set(srv.presentMemberIds);
        memberIds.forEach((id) => {
          if (markPresent) nextSet.add(id);
          else nextSet.delete(id);
        });
        return {
          ...srv,
          presentMemberIds: Array.from(nextSet),
        };
      })
    );

    if (adminSession?.token) {
      fetch('/api/admin/checkin/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSession.token}`,
        },
        body: JSON.stringify({
          kind: 'sunday',
          sessionKey: sundayDate,
          memberIds,
          markPresent,
        }),
      }).catch(() => {});
    }
  };

  const handleToggleEventAttendance = (
    eventId: string,
    memberIds: string[],
    markPresent: boolean
  ) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        const nextSet = new Set(ev.presentMemberIds || []);
        memberIds.forEach((id) => {
          if (markPresent) nextSet.add(id);
          else nextSet.delete(id);
        });
        return {
          ...ev,
          presentMemberIds: Array.from(nextSet),
        };
      })
    );

    if (adminSession?.token) {
      fetch('/api/admin/checkin/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSession.token}`,
        },
        body: JSON.stringify({
          kind: 'event',
          sessionKey: eventId,
          memberIds,
          markPresent,
        }),
      }).catch(() => {});
    }
  };

  const handleRotateSessionQr = (kind: 'sunday' | 'event', key: string) => {
    if (kind === 'sunday') {
      const nextToken = generateSessionQrToken('sunday', key);
      setServices((prev) =>
        prev.map((srv) =>
          srv.date === key ? { ...srv, qrToken: nextToken } : srv
        )
      );
      if (adminSession?.token) {
        fetch('/api/admin/checkin/rotate-qr', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminSession.token}`,
          },
          body: JSON.stringify({
            kind: 'sunday',
            sessionKey: key,
            token: nextToken,
          }),
        }).catch(() => {});
      }
      showToast(`Generated new QR code for Sunday (${key}): ${nextToken}`);
      return nextToken;
    }
    const targetEvent = events.find((e) => e.id === key);
    const nextToken = generateSessionQrToken(
      'event',
      targetEvent?.date || key
    );
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === key ? { ...ev, qrToken: nextToken } : ev
      )
    );
    if (adminSession?.token) {
      fetch('/api/admin/checkin/rotate-qr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminSession.token}`,
        },
        body: JSON.stringify({
          kind: 'event',
          sessionKey: key,
          token: nextToken,
        }),
      }).catch(() => {});
    }
    showToast(
      `Generated new QR code for ${targetEvent?.title || 'Event'}: ${nextToken}`
    );
    return nextToken;
  };

  const handleSaveMember = (
    data: Omit<Member, 'id' | 'qrCode'>,
    existingId?: string
  ) => {
    if (existingId) {
      setMembers((prev) =>
        prev.map((m) => (m.id === existingId ? { ...m, ...data } : m))
      );
      showToast(`Updated ${data.firstName} ${data.lastName}.`);
    } else {
      const nextNum = members.length + 1;
      const newMember: Member = {
        ...data,
        id: `MEM-${String(nextNum).padStart(4, '0')}`,
        qrCode: `SL-${String(nextNum).padStart(4, '0')}`,
      };
      setMembers((prev) => [newMember, ...prev]);
      showToast(
        `Registered ${newMember.firstName} ${newMember.lastName} (${newMember.qrCode}).`
      );
    }
  };

  const handleQuickStatusChange = (
    memberId: string,
    status: Member['status'],
    reason?: Member['inactiveReason']
  ) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? {
              ...m,
              status,
              inactiveReason: status === 'Inactive' ? reason : undefined,
              inactiveDate:
                status === 'Inactive' ? REFERENCE_TODAY : undefined,
            }
          : m
      )
    );
    showToast(`Member marked ${status}${reason ? ` (${reason})` : ''}.`);
  };

  const handleAddTitheRecord = (
    record: Omit<TitheRecord, 'id' | 'recordedAt'>
  ) => {
    const newEntry: TitheRecord = {
      ...record,
      id: `GIV-${String(tithes.length + 1).padStart(5, '0')}`,
      recordedAt: new Date().toISOString(),
    };
    setTithes((prev) => [newEntry, ...prev]);
    showToast(
      `Recorded ${newEntry.category} (₱${newEntry.amount.toLocaleString()}).`
    );
  };

  const handleSendAbsenceReminder = (info: ConsecutiveAbsenceInfo) => {
    if (sentReminderMemberIds.has(info.member.id)) {
      showToast(
        `${info.member.firstName} ${info.member.lastName} has already been reminded.`
      );
      return;
    }
    setReminderDraft({
      kind: 'absence',
      type: 'Absence Alert',
      kicker: 'Pastoral Follow-Up Reminder',
      recipientLabel: `${info.member.firstName} ${info.member.lastName}`,
      recipientSub: `${info.member.familyName} · ${info.consecutiveSundays} Sundays missed`,
      defaultEmail: info.member.email || '',
      defaultPhone: info.member.phone || '',
      defaultSubject: `We Missed You at ${settings.churchName}!`,
      defaultMessage: `Hi ${info.member.firstName}! Warm greetings from ${settings.churchName}. We missed seeing you over the past ${info.consecutiveSundays} Sundays and wanted to check in on you and the ${info.member.familyName}. We're praying for you and hope to worship with you this Sunday at ${settings.sundayServiceTime}.\n\nGod bless!\n— ${settings.leadPastor}`,
      targetDate: REFERENCE_TODAY,
      memberId: info.member.id,
      memberName: `${info.member.firstName} ${info.member.lastName}`,
    });
  };

  const handleSendBirthdayGreeting = (member: Member) => {
    if (sentBirthdayGreetingMemberIds.has(member.id)) {
      showToast(
        `${member.firstName} ${member.lastName} has already been reminded.`
      );
      return;
    }
    setReminderDraft({
      kind: 'birthday',
      type: 'Birthday',
      kicker: 'Birthday Fellowship Greeting',
      recipientLabel: `${member.firstName} ${member.lastName}`,
      recipientSub: member.familyName,
      defaultEmail: member.email || '',
      defaultPhone: member.phone || '',
      defaultSubject: `Happy Birthday, ${member.firstName}! · ${settings.churchName}`,
      defaultMessage: `Happy Birthday, ${member.firstName}! Praise God for another blessed year of your life. Your ${settings.churchName} family is praying for your good health, joy, and abundant grace in the year ahead!\n\nWith love and prayers,\n${settings.leadPastor}`,
      targetDate: REFERENCE_TODAY,
      memberId: member.id,
      memberName: `${member.firstName} ${member.lastName}`,
    });
  };

  const handleOpenDrawerReminderComposer = (item: ReminderItem) => {
    const matchedMember = item.memberId
      ? members.find((m) => m.id === item.memberId)
      : undefined;
    setReminderDraft({
      kind: 'drawer',
      type: item.type,
      kicker: `${item.type} Reminder`,
      recipientLabel:
        item.memberName || matchedMember
          ? `${matchedMember?.firstName ?? ''} ${matchedMember?.lastName ?? ''}`.trim() ||
            item.memberName ||
            'Church Recipient'
          : settings.churchName,
      recipientSub: matchedMember?.familyName || item.targetDate,
      defaultEmail: matchedMember?.email || settings.contactEmail || '',
      defaultPhone: matchedMember?.phone || '',
      defaultSubject: item.title,
      defaultMessage: `${item.message}\n\n— ${settings.churchName} (${settings.leadPastor})`,
      targetDate: item.targetDate,
      memberId: item.memberId,
      memberName: item.memberName,
      eventId: item.eventId,
      existingReminderId: item.id,
    });
  };

  const handleReminderDispatched = ({
    draft,
    channel,
    recipientContact,
    subject,
    message,
  }: {
    draft: ReminderComposeDraft;
    channel: ReminderChannel;
    recipientContact: string;
    subject: string;
    message: string;
  }) => {
    const nowIso = new Date().toISOString();
    if (draft.existingReminderId) {
      setReminders((prev) =>
        prev.map((r) =>
          r.id === draft.existingReminderId
            ? {
                ...r,
                sent: true,
                read: true,
                channel,
                recipientContact: recipientContact || undefined,
                remindedAt: nowIso,
              }
            : r
        )
      );
    } else {
      const newRem: ReminderItem = {
        id: `REM-${Date.now()}`,
        type: draft.type,
        title: subject || draft.defaultSubject,
        message: message.split('\n')[0]?.slice(0, 220) || draft.defaultMessage,
        targetDate: draft.targetDate,
        memberId: draft.memberId,
        memberName: draft.memberName,
        eventId: draft.eventId,
        channel,
        recipientContact: recipientContact || undefined,
        remindedAt: nowIso,
        read: true,
        sent: true,
        createdAt: nowIso,
      };
      setReminders((prev) => [newRem, ...prev]);
    }
    setReminderDraft(null);
    showToast(
      `Reminder sent via ${channel} to ${draft.recipientLabel}.`
    );
  };

  const handleAddReminder = (item: {
    type: ReminderType;
    title: string;
    message: string;
    targetDate: string;
  }) => {
    const newRem: ReminderItem = {
      id: `REM-${Date.now()}`,
      ...item,
      read: false,
      sent: false,
      createdAt: new Date().toISOString(),
    };
    setReminders((prev) => [newRem, ...prev]);
    showToast('Reminder added.');
  };

  // Groups handlers
  const handleSaveGroup = (
    data: Omit<ChurchGroup, 'id' | 'createdAt' | 'memberIds'>,
    existingId?: string
  ) => {
    if (existingId) {
      setGroups((prev) =>
        prev.map((g) => (g.id === existingId ? { ...g, ...data } : g))
      );
      showToast(`Updated group "${data.name}".`);
    } else {
      const nextNum = groups.length + 1;
      const newGroup: ChurchGroup = {
        ...data,
        id: `GRP-${String(nextNum).padStart(3, '0')}`,
        memberIds: data.leaderId ? [data.leaderId] : [],
        createdAt: REFERENCE_TODAY,
      };
      setGroups((prev) => [newGroup, ...prev]);
      showToast(`Created group "${newGroup.name}".`);
    }
  };

  const handleDeleteGroup = (groupId: string) => {
    const target = groups.find((g) => g.id === groupId);
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
    if (target) showToast(`Removed group "${target.name}".`);
  };

  const handleAddMembersToGroup = (groupId: string, memberIds: string[]) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const nextSet = new Set(g.memberIds);
        memberIds.forEach((id) => nextSet.add(id));
        return { ...g, memberIds: Array.from(nextSet) };
      })
    );
    showToast(`Added ${memberIds.length} member(s) to group.`);
  };

  const handleRemoveMemberFromGroup = (groupId: string, memberId: string) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? { ...g, memberIds: g.memberIds.filter((id) => id !== memberId) }
          : g
      )
    );
    showToast('Member removed from group.');
  };

  // Settings handlers
  const handleSaveSettings = (next: ChurchSettings) => {
    setSettings(next);
    setSelectedYear(next.defaultReportYear);
    showToast('Church settings saved.');
  };

  const handleAddEvent = (data: Omit<ChurchEvent, 'id'>) => {
    const newEvent: ChurchEvent = {
      ...data,
      id: `EVT-${Date.now()}`,
      qrToken: data.qrToken || generateSessionQrToken('event', data.date),
      presentMemberIds: data.presentMemberIds || [],
      transactions: data.transactions || [],
      tasks: data.tasks || [],
    };
    setEvents((prev) => [...prev, newEvent]);
    setSelectedEventId(newEvent.id);
    showToast(`Scheduled event "${newEvent.title}" with unique QR ${newEvent.qrToken}.`);
    return newEvent.id;
  };

  const handleUpdateEvent = (
    eventId: string,
    updates: Partial<Omit<ChurchEvent, 'id'>>
  ) => {
    setEvents((prev) =>
      prev.map((ev) => (ev.id === eventId ? { ...ev, ...updates } : ev))
    );
    showToast('Event details updated.');
  };

  const handleDeleteEvent = (eventId: string) => {
    const target = events.find((e) => e.id === eventId);
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
    if (target) showToast(`Removed event "${target.title}".`);
  };

  const handleUpdateEventStatus = (
    eventId: string,
    status: 'Upcoming' | 'Completed',
    details?: { completionNotes?: string; actualAttendance?: number }
  ) => {
    const target = events.find((e) => e.id === eventId);
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        if (status === 'Completed') {
          return {
            ...ev,
            status: 'Completed',
            completedAt: REFERENCE_TODAY,
            completionNotes: details?.completionNotes?.trim() || undefined,
            actualAttendance: details?.actualAttendance,
          };
        }
        return {
          ...ev,
          status: 'Upcoming',
          completedAt: undefined,
          completionNotes: undefined,
          actualAttendance: undefined,
        };
      })
    );
    if (target) {
      showToast(
        status === 'Completed'
          ? `Marked "${target.title}" as completed.`
          : `Restored "${target.title}" to upcoming events.`
      );
    }
  };

  const handleAddEventTransaction = (
    eventId: string,
    tx: Omit<EventTransaction, 'id' | 'recordedAt'>,
    alsoRecordInGiving?: boolean
  ) => {
    const targetEvent = events.find((e) => e.id === eventId);
    let linkedTitheId: string | undefined;

    if (tx.type === 'Collection' && alsoRecordInGiving) {
      linkedTitheId = `GIV-${String(tithes.length + 1).padStart(5, '0')}`;
      const newGiving: TitheRecord = {
        id: linkedTitheId,
        sundayDate: tx.date,
        category: tx.category,
        amount: tx.amount,
        method: tx.method,
        notes: `${targetEvent?.title || 'Event'}: ${tx.description}`,
        recordedAt: new Date().toISOString(),
      };
      setTithes((prev) => [newGiving, ...prev]);
    }

    const newTx: EventTransaction = {
      ...tx,
      id: `EVTX-${Date.now()}`,
      linkedTitheId,
      recordedAt: new Date().toISOString(),
    };

    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? { ...ev, transactions: [newTx, ...(ev.transactions || [])] }
          : ev
      )
    );
    showToast(
      `Recorded event ${tx.type.toLowerCase()} (₱${tx.amount.toLocaleString()})${
        linkedTitheId ? ' & posted to Giving Records' : ''
      }.`
    );
  };

  const handleDeleteEventTransaction = (eventId: string, txId: string) => {
    const targetEvent = events.find((e) => e.id === eventId);
    const targetTx = targetEvent?.transactions?.find((t) => t.id === txId);
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              transactions: (ev.transactions || []).filter((t) => t.id !== txId),
            }
          : ev
      )
    );
    if (targetTx?.linkedTitheId) {
      setTithes((prev) => prev.filter((g) => g.id !== targetTx.linkedTitheId));
    }
    showToast('Event transaction entry removed.');
  };

  const handleAddEventTask = (
    eventId: string,
    task: { title: string; assignedTo: string; dueDate?: string }
  ) => {
    const newTask = {
      id: `EVTSK-${Date.now()}`,
      title: task.title,
      assignedTo: task.assignedTo,
      dueDate: task.dueDate,
      completed: false,
    };
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? { ...ev, tasks: [...(ev.tasks || []), newTask] }
          : ev
      )
    );
    showToast('Added preparation task.');
  };

  const handleToggleEventTask = (eventId: string, taskId: string) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              tasks: (ev.tasks || []).map((t) =>
                t.id === taskId ? { ...t, completed: !t.completed } : t
              ),
            }
          : ev
      )
    );
  };

  const handleDeleteEventTask = (eventId: string, taskId: string) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              tasks: (ev.tasks || []).filter((t) => t.id !== taskId),
            }
          : ev
      )
    );
    showToast('Preparation task removed.');
  };

  const handleSendEventReminder = (event: ChurchEvent) => {
    if (sentReminderEventIds.has(event.id)) {
      showToast(`"${event.title}" has already been reminded.`);
      return;
    }
    const leadMember = members.find(
      (m) => `${m.firstName} ${m.lastName}` === event.leadPerson
    );
    setReminderDraft({
      kind: 'event',
      type: 'Custom',
      kicker: 'Upcoming Event Reminder',
      recipientLabel: event.title,
      recipientSub: `${event.date} · ${event.time}`,
      defaultEmail: leadMember?.email || settings.contactEmail || '',
      defaultPhone: leadMember?.phone || '',
      defaultSubject: `Event Reminder: ${event.title} (${event.date})`,
      defaultMessage: `Warm greetings from ${settings.churchName}! Friendly reminder for our upcoming "${event.title}" on ${event.date} at ${event.time} (${event.location}). Lead coordinator: ${event.leadPerson}.\n\nSee you there!\n— ${settings.churchName}`,
      targetDate: event.date,
      eventId: event.id,
    });
  };

  const handleAuthSuccess = (session: AdminSessionInfo) => {
    setAdminSession(session);
    setDefaultAdminUsername(session.username);
    setAuthStatus('authenticated');
    setActiveSection('dashboard');
    showToast(`Welcome, ${session.adminName}.`);
  };

  const handleSignOut = async () => {
    const token = adminSession?.token;
    setAdminSession(null);
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
    setMemberModalOpen(false);
    setQrModalMember(null);
    setAuthStatus('login');

    if (token) {
      try {
        await fetch('/api/admin/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Ignore network errors during sign-out cleanup
      }
    }
  };

  if (publicCheckInParams) {
    return (
      <SelfCheckInView
        kind={publicCheckInParams.kind}
        sessionKey={publicCheckInParams.sessionKey}
        token={publicCheckInParams.token}
      />
    );
  }

  if (authStatus !== 'authenticated') {
    return (
      <AdminLoginView
        churchName={settings.churchName}
        denomination={settings.denomination}
        churchAddress={settings.churchAddress}
        leadPastor={settings.leadPastor}
        authMode={authStatus}
        defaultUsername={defaultAdminUsername}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  return (
    <div className={appStyles.shell}>
      <Sidebar
        activeSection={activeSection}
        onSelectSection={(sec) => {
          setActiveSection(sec);
          if (sec !== 'families') setDirectoryFamilyFilter('');
        }}
        churchName={settings.churchName}
        denomination={settings.denomination}
        totalMembers={members.length}
        activeMembers={activeMemberCount}
        absentAlertsCount={consecutiveAbsences.length}
        weeklyBirthdaysCount={weeklyBirthdaysCount}
        upcomingEventsCount={upcomingEventsCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className={appStyles.mainColumn}>
        <TopBar
          activeSection={activeSection}
          settings={settings}
          unreadNotifications={unreadNotifications}
          adminUsername={adminSession?.username}
          onOpenNotifications={() => setNotificationsOpen(true)}
          onOpenRegisterMember={() => {
            setEditingMember(null);
            setMemberModalOpen(true);
          }}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSignOut={handleSignOut}
        />

        <main className={appStyles.mainContent}>
          {activeSection === 'dashboard' && (
            <DashboardView
              members={members}
              services={services}
              tithes={tithes}
              events={events}
              churchName={settings.churchName}
              leadPastor={settings.leadPastor}
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              onChangeYear={handleChangeYear}
              onChangeMonth={handleChangeMonth}
              consecutiveAbsences={consecutiveAbsences}
              absenceThreshold={settings.absenceAlertThreshold}
              sentReminderMemberIds={sentReminderMemberIds}
              sentBirthdayGreetingMemberIds={sentBirthdayGreetingMemberIds}
              onSendAbsenceReminder={handleSendAbsenceReminder}
              onSendBirthdayGreeting={handleSendBirthdayGreeting}
              onNavigateToFamily={(familyName) => {
                setDirectoryFamilyFilter(familyName);
                setActiveSection('families');
              }}
              onNavigateToAttendance={(sundayDate) => {
                if (sundayDate) setSelectedSundayDate(sundayDate);
                setAttendanceMode('sunday');
                setActiveSection('attendance');
              }}
              onNavigateToEvents={(eventId) => {
                if (eventId) setSelectedEventId(eventId);
                setActiveSection('events');
              }}
              onNavigateToBirthdays={() => setActiveSection('birthdays')}
              onOpenRegisterMember={() => {
                setEditingMember(null);
                setMemberModalOpen(true);
              }}
            />
          )}

          {activeSection === 'events' && (
            <UpcomingEventsView
              events={events}
              members={members}
              leadPastor={settings.leadPastor}
              selectedEventId={selectedEventId}
              sentReminderEventIds={sentReminderEventIds}
              onSelectEvent={setSelectedEventId}
              onAddEvent={handleAddEvent}
              onUpdateEvent={handleUpdateEvent}
              onDeleteEvent={handleDeleteEvent}
              onUpdateEventStatus={handleUpdateEventStatus}
              onAddEventTransaction={handleAddEventTransaction}
              onDeleteEventTransaction={handleDeleteEventTransaction}
              onSendEventReminder={handleSendEventReminder}
              onOpenEventAttendance={(eventId) => {
                setSelectedEventId(eventId);
                setAttendanceMode('event');
                setActiveSection('attendance');
              }}
            />
          )}

          {activeSection === 'birthdays' && (
            <BirthdaysView
              members={members}
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              sentGreetingMemberIds={sentBirthdayGreetingMemberIds}
              onSendBirthdayGreeting={handleSendBirthdayGreeting}
              onNavigateToFamily={(familyName) => {
                setDirectoryFamilyFilter(familyName);
                setActiveSection('families');
              }}
            />
          )}

          {activeSection === 'attendance' && (
            <AttendanceView
              members={members}
              services={services}
              events={events}
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              selectedSundayDate={selectedSundayDate}
              attendanceMode={attendanceMode}
              selectedEventId={selectedEventId}
              defaultCheckInMode={settings.defaultCheckInMode}
              churchName={settings.churchName}
              sundayServiceTime={settings.sundayServiceTime}
              adminToken={adminSession?.token || ''}
              onChangeYear={handleChangeYear}
              onChangeMonth={handleChangeMonth}
              onSelectSunday={setSelectedSundayDate}
              onChangeAttendanceMode={setAttendanceMode}
              onSelectEvent={setSelectedEventId}
              onToggleAttendance={handleToggleAttendance}
              onToggleEventAttendance={handleToggleEventAttendance}
              onRotateSessionQr={handleRotateSessionQr}
              onOpenMemberQr={(m) => setQrModalMember(m)}
            />
          )}

          {(activeSection === 'members' || activeSection === 'families') && (
            <MembersView
              sectionMode={activeSection}
              members={members}
              initialFamilyFilter={
                activeSection === 'families' ? directoryFamilyFilter : ''
              }
              onClearInitialFamily={() => setDirectoryFamilyFilter('')}
              onSelectFamily={(familyName) => {
                setDirectoryFamilyFilter(familyName);
                setActiveSection('families');
              }}
              onEditMember={(m) => {
                setEditingMember(m);
                setMemberModalOpen(true);
              }}
              onOpenMemberQr={(m) => setQrModalMember(m)}
              onQuickStatusChange={handleQuickStatusChange}
            />
          )}

          {activeSection === 'tenures' && (
            <ServiceTenuresView
              members={members}
              onEditMember={(m) => {
                setEditingMember(m);
                setMemberModalOpen(true);
              }}
              onSelectFamily={(familyName) => {
                setDirectoryFamilyFilter(familyName);
                setActiveSection('families');
              }}
            />
          )}

          {activeSection === 'groups' && (
            <GroupsView
              groups={groups}
              members={members}
              onSaveGroup={handleSaveGroup}
              onDeleteGroup={handleDeleteGroup}
              onAddMembersToGroup={handleAddMembersToGroup}
              onRemoveMemberFromGroup={handleRemoveMemberFromGroup}
              onNavigateToFamily={(familyName) => {
                setDirectoryFamilyFilter(familyName);
                setActiveSection('families');
              }}
            />
          )}

          {activeSection === 'tithes' && (
            <TithesView
              tithes={tithes}
              members={members}
              services={services}
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              onChangeYear={handleChangeYear}
              onChangeMonth={handleChangeMonth}
              onAddTitheRecord={handleAddTitheRecord}
            />
          )}

          {activeSection === 'reports' && (
            <ReportsView
              members={members}
              services={services}
              tithes={tithes}
              groups={groups}
              events={events}
              consecutiveAbsences={consecutiveAbsences}
              settings={settings}
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              onChangeYear={handleChangeYear}
              onChangeMonth={handleChangeMonth}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              settings={settings}
              adminUsername={adminSession?.username}
              hasConfiguredEnv={adminSession?.hasConfiguredEnv}
              authToken={adminSession?.token}
              onSaveSettings={handleSaveSettings}
              onSignOut={handleSignOut}
            />
          )}
        </main>
      </div>

      {/* Modals & Drawers */}
      <MemberModal
        open={memberModalOpen}
        editingMember={editingMember}
        existingFamilies={existingFamilies}
        churchSettings={settings}
        onClose={() => {
          setMemberModalOpen(false);
          setEditingMember(null);
        }}
        onSave={handleSaveMember}
      />

      <MemberQrModal
        member={qrModalMember}
        services={services}
        events={events}
        initialMode={attendanceMode}
        selectedSundayDate={selectedSundayDate}
        selectedEventId={selectedEventId}
        onRotateSessionQr={handleRotateSessionQr}
        onClose={() => setQrModalMember(null)}
      />

      <NotificationsDrawer
        open={notificationsOpen}
        reminders={reminders}
        onClose={() => setNotificationsOpen(false)}
        onMarkAllRead={() =>
          setReminders((prev) => prev.map((r) => ({ ...r, read: true })))
        }
        onMarkSent={handleOpenDrawerReminderComposer}
        onAddReminder={handleAddReminder}
      />

      <SendReminderModal
        draft={reminderDraft}
        churchName={settings.churchName}
        authToken={adminSession?.token}
        onClose={() => setReminderDraft(null)}
        onDispatched={handleReminderDispatched}
      />

      {/* Action Confirmation Toast */}
      {toastMessage && (
        <div role="status" className={appStyles.toast}>
          {toastMessage}
        </div>
      )}
    </div>
  );
}
