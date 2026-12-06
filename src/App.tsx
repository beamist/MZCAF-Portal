import React, { useMemo, useState } from 'react';
import {
  AppSection,
  ChurchEvent,
  Member,
  ReminderItem,
  ReminderType,
} from './types/church';
import {
  buildSeedDatabase,
  REFERENCE_TODAY,
} from './data/seedData';
import { getMembersWithConsecutiveAbsences } from './utils/churchHelpers';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { MemberModal } from './components/MemberModal';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { AdminLoginView, AdminSessionInfo } from './components/AdminLoginView';
import { appStyles } from './styles/App.styles';

export default function App() {
  const database = useMemo(() => buildSeedDatabase(), []);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminUsername, setAdminUsername] = useState('admin');
  const [activeSection, setActiveSection] = useState<AppSection>('dashboard');
  const [members, setMembers] = useState<Member[]>(database.members);
  const [reminders, setReminders] = useState<ReminderItem[]>(database.reminders);
  const [events, setEvents] = useState<ChurchEvent[]>(database.events);
  const [selectedYear, setSelectedYear] = useState(
    database.settings.defaultReportYear
  );
  const [selectedMonth, setSelectedMonth] = useState<number | 'all'>(10);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [memberModalOpen, setMemberModalOpen] = useState(false);

  const consecutiveAbsences = useMemo(
    () =>
      getMembersWithConsecutiveAbsences(
        members,
        database.services,
        REFERENCE_TODAY,
        database.settings.absenceAlertThreshold
      ),
    [members, database.services, database.settings.absenceAlertThreshold]
  );

  const activeMemberCount = useMemo(
    () => members.filter((member) => member.status === 'Active').length,
    [members]
  );

  const unreadNotifications = useMemo(
    () => reminders.filter((reminder) => !reminder.read).length,
    [reminders]
  );

  const sentReminderMemberIds = useMemo(() => {
    const sentIds = new Set<string>();
    reminders.forEach((reminder) => {
      if (
        reminder.sent &&
        reminder.memberId &&
        reminder.type === 'Absence Alert'
      ) {
        sentIds.add(reminder.memberId);
      }
    });
    return sentIds;
  }, [reminders]);

  const sentBirthdayGreetingMemberIds = useMemo(() => {
    const sentIds = new Set<string>();
    reminders.forEach((reminder) => {
      if (reminder.sent && reminder.memberId && reminder.type === 'Birthday') {
        sentIds.add(reminder.memberId);
      }
    });
    return sentIds;
  }, [reminders]);

  const existingFamilies = useMemo(() => {
    const families = new Map<
      string,
      { familyId: string; familyName: string; address: string }
    >();
    members.forEach((member) => {
      if (!families.has(member.familyId)) {
        families.set(member.familyId, {
          familyId: member.familyId,
          familyName: member.familyName,
          address: member.address,
        });
      }
    });
    return Array.from(families.values());
  }, [members]);

  const handleSaveMember = (data: Omit<Member, 'id' | 'qrCode'>) => {
    const nextNumber = members.length + 1;
    const member: Member = {
      ...data,
      id: `MEM-${String(nextNumber).padStart(4, '0')}`,
      qrCode: `SL-${String(nextNumber).padStart(4, '0')}`,
    };
    setMembers((current) => [member, ...current]);
  };

  const handleAddReminder = (item: {
    type: ReminderType;
    title: string;
    message: string;
    targetDate: string;
  }) => {
    const reminder: ReminderItem = {
      id: `REM-${Date.now()}`,
      ...item,
      read: false,
      sent: false,
      createdAt: new Date().toISOString(),
    };
    setReminders((current) => [reminder, ...current]);
  };

  const handleMarkReminderSent = (id: string) => {
    setReminders((current) =>
      current.map((reminder) =>
        reminder.id === id
          ? { ...reminder, sent: true, read: true }
          : reminder
      )
    );
  };

  const handleSendAbsenceReminder = (info: {
    member: Member;
    consecutiveSundays: number;
  }) => {
    const reminder: ReminderItem = {
      id: `REM-${Date.now()}`,
      type: 'Absence Alert',
      title: `Pastoral Follow-Up Sent · ${info.member.firstName} ${info.member.lastName}`,
      message: `Sent check-in reminder for ${info.consecutiveSundays} consecutive missed Sundays (${info.member.familyName}).`,
      targetDate: REFERENCE_TODAY,
      memberId: info.member.id,
      memberName: `${info.member.firstName} ${info.member.lastName}`,
      read: true,
      sent: true,
      createdAt: new Date().toISOString(),
    };
    setReminders((current) => [reminder, ...current]);
  };

  const handleSendBirthdayGreeting = (member: Member) => {
    const reminder: ReminderItem = {
      id: `REM-${Date.now()}`,
      type: 'Birthday',
      title: `Birthday Blessing Scheduled · ${member.firstName} ${member.lastName}`,
      message: `Birthday greeting queued for ${member.familyName} (${member.birthday}).`,
      targetDate: REFERENCE_TODAY,
      memberId: member.id,
      memberName: `${member.firstName} ${member.lastName}`,
      read: true,
      sent: true,
      createdAt: new Date().toISOString(),
    };
    setReminders((current) => [reminder, ...current]);
  };

  const handleAddEvent = (event: Omit<ChurchEvent, 'id'>) => {
    setEvents((current) => [...current, { ...event, id: `EVT-${Date.now()}` }]);
  };

  const handleDeleteEvent = (eventId: string) => {
    setEvents((current) => current.filter((event) => event.id !== eventId));
  };

  const handleAuthSuccess = (session: AdminSessionInfo) => {
    setAdminUsername(session.username);
    setAuthenticated(true);
    setActiveSection('dashboard');
  };

  const handleSignOut = () => {
    setAuthenticated(false);
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
    setMemberModalOpen(false);
  };

  if (!authenticated) {
    return (
      <AdminLoginView
        churchName={database.settings.churchName}
        denomination={database.settings.denomination}
        churchAddress={database.settings.churchAddress}
        leadPastor={database.settings.leadPastor}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  return (
    <div className={appStyles.shell}>
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        churchName={database.settings.churchName}
        denomination={database.settings.denomination}
        totalMembers={members.length}
        activeMembers={activeMemberCount}
        absentAlertsCount={consecutiveAbsences.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className={appStyles.mainColumn}>
        <TopBar
          activeSection={activeSection}
          settings={database.settings}
          unreadNotifications={unreadNotifications}
          adminUsername={adminUsername}
          onOpenNotifications={() => setNotificationsOpen(true)}
          onOpenRegisterMember={() => setMemberModalOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSignOut={handleSignOut}
        />

        <main className={appStyles.mainContent}>
          {activeSection === 'dashboard' && (
            <DashboardView
              members={members}
              services={database.services}
              tithes={database.tithes}
              events={events}
              churchName={database.settings.churchName}
              leadPastor={database.settings.leadPastor}
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              onChangeYear={setSelectedYear}
              onChangeMonth={setSelectedMonth}
              consecutiveAbsences={consecutiveAbsences}
              absenceThreshold={database.settings.absenceAlertThreshold}
              sentReminderMemberIds={sentReminderMemberIds}
              sentBirthdayGreetingMemberIds={sentBirthdayGreetingMemberIds}
              onSendAbsenceReminder={handleSendAbsenceReminder}
              onSendBirthdayGreeting={handleSendBirthdayGreeting}
              onAddEvent={handleAddEvent}
              onDeleteEvent={handleDeleteEvent}
              onNavigateToFamily={() => undefined}
              onNavigateToAttendance={() => undefined}
              onNavigateToBirthdays={() => undefined}
              onOpenRegisterMember={() => setMemberModalOpen(true)}
            />
          )}
        </main>
      </div>

      <MemberModal
        open={memberModalOpen}
        editingMember={null}
        existingFamilies={existingFamilies}
        churchSettings={database.settings}
        onClose={() => setMemberModalOpen(false)}
        onSave={handleSaveMember}
      />

      <NotificationsDrawer
        open={notificationsOpen}
        reminders={reminders}
        onClose={() => setNotificationsOpen(false)}
        onMarkAllRead={() =>
          setReminders((current) =>
            current.map((reminder) => ({ ...reminder, read: true }))
          )
        }
        onMarkSent={handleMarkReminderSent}
        onAddReminder={handleAddReminder}
      />
    </div>
  );
}
