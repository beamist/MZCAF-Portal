import React from 'react';
import { Bell, LogOut, Menu, Plus } from 'lucide-react';
import { AppSection, ChurchSettings } from '../types/church';
import { MzcafLogo } from './ChurchMasthead';
import { topBarStyles } from '../styles/TopBar.styles';

interface TopBarProps {
  activeSection: AppSection;
  settings: ChurchSettings;
  unreadNotifications: number;
  adminUsername?: string;
  onOpenNotifications: () => void;
  onOpenRegisterMember: () => void;
  onOpenMobileMenu: () => void;
  onSignOut: () => void;
}

const SECTION_LABELS: Record<AppSection, string> = {
  dashboard: 'Dashboard',
  events: 'Upcoming Events & Preparation',
  attendance: 'Sunday Attendance & QR Check-In',
  members: 'Members Directory',
  families: 'Family Households',
  birthdays: 'Congregation Birthdays',
  tenures: 'Service Tenures & Leadership',
  groups: 'Groups & Ministries',
  tithes: 'Giving Records',
  reports: 'Reports & Summaries',
  settings: 'Church Settings',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  settings,
  unreadNotifications,
  adminUsername,
  onOpenNotifications,
  onOpenRegisterMember,
  onOpenMobileMenu,
  onSignOut,
}) => {
  return (
    <header className={topBarStyles.header}>
      <div className={topBarStyles.leftGroup}>
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className={topBarStyles.mobileMenuButton}
          aria-label="Open navigation menu"
        >
          <Menu className={topBarStyles.mobileMenuIcon} />
        </button>
        <div className={topBarStyles.breadcrumbGroup}>
          <MzcafLogo className={topBarStyles.breadcrumbLogo} />
          <span className={topBarStyles.adminLabel}>
            {settings.adminLabel || 'MZCAF Church Office'}
          </span>
          <span className={topBarStyles.separator} aria-hidden="true">
            /
          </span>
          <h1 className={topBarStyles.sectionTitle}>
            {SECTION_LABELS[activeSection]}
          </h1>
        </div>
      </div>

      <div className={topBarStyles.actionsGroup}>
        <button
          type="button"
          onClick={onOpenNotifications}
          className={topBarStyles.remindersButton}
          aria-label="Open reminders and notifications"
        >
          <Bell className={topBarStyles.remindersIcon} />
          <span className={topBarStyles.remindersLabel}>Reminders</span>
          {unreadNotifications > 0 && (
            <span className={topBarStyles.remindersCount}>
              ({unreadNotifications})
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenRegisterMember}
          className={topBarStyles.registerButton}
        >
          <Plus className={topBarStyles.registerIcon} />
          <span>Register Member</span>
        </button>

        <button
          type="button"
          onClick={onSignOut}
          title={adminUsername ? `Sign out (@${adminUsername})` : 'Sign Out'}
          aria-label="Sign out of Church Office"
          className={topBarStyles.signOutButton}
        >
          <LogOut className={topBarStyles.signOutIcon} />
          <span className={topBarStyles.signOutLabel}>Sign Out</span>
        </button>
      </div>
    </header>
  );
};
