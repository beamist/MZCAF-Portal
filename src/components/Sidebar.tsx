import React from 'react';
import {
  Award,
  BarChart3,
  BookOpenCheck,
  Cake,
  CalendarDays,
  FileBarChart2,
  Home,
  Layers,
  QrCode,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { AppSection } from '../types/church';
import { MzcafLogo } from './ChurchMasthead';
import { sidebarStyles } from '../styles/Sidebar.styles';

interface SidebarProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  churchName?: string;
  denomination?: string;
  totalMembers: number;
  activeMembers: number;
  absentAlertsCount: number;
  weeklyBirthdaysCount?: number;
  upcomingEventsCount?: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: AppSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  churchName = 'Mount Zion Christian Alliance Fellowship',
  denomination,
  totalMembers,
  activeMembers,
  absentAlertsCount,
  weeklyBirthdaysCount = 0,
  upcomingEventsCount = 0,
  mobileOpen,
  onCloseMobile,
}) => {
  const navGroups: NavGroup[] = [
    {
      title: 'Fellowship & Events',
      items: [
        {
          id: 'dashboard',
          label: 'Dashboard',
          icon: BarChart3,
          badge: absentAlertsCount > 0 ? absentAlertsCount : undefined,
        },
        {
          id: 'events',
          label: 'Upcoming Events',
          icon: CalendarDays,
          badge: upcomingEventsCount > 0 ? upcomingEventsCount : undefined,
        },
        {
          id: 'attendance',
          label: 'Attendance & QR',
          icon: QrCode,
        },
      ],
    },
    {
      title: 'Congregation',
      items: [
        {
          id: 'members',
          label: 'Members',
          icon: Users,
        },
        {
          id: 'families',
          label: 'Families',
          icon: Home,
        },
        {
          id: 'birthdays',
          label: 'Birthdays',
          icon: Cake,
          badge: weeklyBirthdaysCount > 0 ? weeklyBirthdaysCount : undefined,
        },
        {
          id: 'tenures',
          label: 'Service Tenures',
          icon: Award,
        },
        {
          id: 'groups',
          label: 'Groups',
          icon: Layers,
        },
      ],
    },
    {
      title: 'Stewardship & Admin',
      items: [
        {
          id: 'tithes',
          label: 'Giving Records',
          icon: BookOpenCheck,
        },
        {
          id: 'reports',
          label: 'Reports',
          icon: FileBarChart2,
        },
        {
          id: 'settings',
          label: 'Settings',
          icon: Settings,
        },
      ],
    },
  ];

  const handleNav = (id: AppSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className={sidebarStyles.container}>
      {/* Clean 64px Brand Header */}
      <div className={sidebarStyles.brandHeader} title={denomination}>
        <div className={sidebarStyles.brandIdentity}>
          <MzcafLogo variant="dark" className={sidebarStyles.brandLogo} />
          <div className={sidebarStyles.brandTextWrap}>
            <span className={sidebarStyles.brandTitle}>{churchName}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className={sidebarStyles.closeMobileButton}
          aria-label="Close navigation menu"
        >
          <X className={sidebarStyles.closeMobileIcon} />
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav className={sidebarStyles.nav} aria-label="Primary">
        {navGroups.map((group, groupIndex) => (
          <div
            key={group.title}
            className={`${sidebarStyles.navGroup} ${
              groupIndex > 0 ? sidebarStyles.navGroupDivider : ''
            }`}
          >
            <p className={sidebarStyles.navGroupLabel}>{group.title}</p>
            <div className={sidebarStyles.navList}>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={sidebarStyles.navButton(isActive)}
                  >
                    <span className={sidebarStyles.navItemLeft}>
                      <Icon className={sidebarStyles.navIcon(isActive)} />
                      <span className={sidebarStyles.navLabel}>
                        {item.label}
                      </span>
                    </span>
                    {item.badge !== undefined && (
                      <span className={sidebarStyles.navCount(isActive)}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Congregation Registry Footer */}
      <div className={sidebarStyles.footerWrap}>
        <div className={sidebarStyles.footerTopRow}>
          <span className={sidebarStyles.footerEyebrow}>
            Congregation Registry
          </span>
          <span className={sidebarStyles.footerCount}>
            {totalMembers.toLocaleString()} Members
          </span>
        </div>
        <p className={sidebarStyles.footerBreakdown}>
          {activeMembers.toLocaleString()} Active ·{' '}
          {(totalMembers - activeMembers).toLocaleString()} Inactive
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className={sidebarStyles.desktopAside}>{sidebarContent}</aside>

      {/* Mobile slide-over */}
      {mobileOpen && (
        <div className={sidebarStyles.mobileOverlay}>
          <div
            className={sidebarStyles.mobileBackdrop}
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className={sidebarStyles.mobileDrawer}>{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
