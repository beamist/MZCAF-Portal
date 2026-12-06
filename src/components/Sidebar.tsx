import React from 'react';
import {
  Award,
  BarChart3,
  BookOpenCheck,
  Cake,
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
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: AppSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  disabled?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  churchName = 'Mount Zion Christian Alliance Fellowship',
  denomination,
  totalMembers,
  activeMembers,
  absentAlertsCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: BarChart3,
      badge: absentAlertsCount > 0 ? absentAlertsCount : undefined,
    },
    {
      id: 'attendance',
      label: 'Attendance & QR',
      icon: QrCode,
      disabled: true,
    },
    {
      id: 'members',
      label: 'Members',
      icon: Users,
      disabled: true,
    },
    {
      id: 'families',
      label: 'Families',
      icon: Home,
      disabled: true,
    },
    {
      id: 'birthdays',
      label: 'Birthdays',
      icon: Cake,
      disabled: true,
    },
    {
      id: 'tenures',
      label: 'Service Tenures',
      icon: Award,
      disabled: true,
    },
    {
      id: 'groups',
      label: 'Groups',
      icon: Layers,
      disabled: true,
    },
    {
      id: 'tithes',
      label: 'Giving Records',
      icon: BookOpenCheck,
      disabled: true,
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: FileBarChart2,
      disabled: true,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      disabled: true,
    },
  ];

  const handleNav = (id: AppSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className={sidebarStyles.container}>
      {/* Brand header */}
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

      {/* Navigation */}
      <nav className={sidebarStyles.nav} aria-label="Primary">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              disabled={item.disabled}
              title={item.disabled ? 'Coming soon' : undefined}
              className={sidebarStyles.navButton(isActive)}
            >
              <span className={sidebarStyles.navItemLeft}>
                <Icon className={sidebarStyles.navIcon(isActive)} />
                <span className={sidebarStyles.navLabel}>{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span className={sidebarStyles.navBadge(isActive)}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Congregation Roster Summary */}
      <div className={sidebarStyles.footer}>
        <p className={sidebarStyles.footerEyebrow}>Congregation Registry</p>
        <p className={sidebarStyles.footerCount}>
          {totalMembers.toLocaleString()} Members
        </p>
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
