import {
  ChurchEvent,
  ChurchGroup,
  ChurchSettings,
  Member,
  ReminderItem,
  SundayService,
  TitheRecord,
} from '../types/church';

export interface ChurchDatabaseSnapshot {
  members: Member[];
  services: SundayService[];
  tithes: TitheRecord[];
  reminders: ReminderItem[];
  groups: ChurchGroup[];
  events: ChurchEvent[];
  settings: ChurchSettings;
}

function sqlStr(value: string | undefined | null): string {
  if (value === undefined || value === null || value === '') return 'NULL';
  const escaped = String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\0/g, '\\0')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/'/g, "\\'");
  return `'${escaped}'`;
}

function sqlStrReq(value: string | undefined | null, fallback = ''): string {
  const text = value !== undefined && value !== null ? String(value) : fallback;
  const escaped = text
    .replace(/\\/g, '\\\\')
    .replace(/\0/g, '\\0')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/'/g, "\\'");
  return `'${escaped}'`;
}

function sqlDate(value: string | undefined | null): string {
  if (!value) return 'NULL';
  const match = String(value).trim().match(/^\d{4}-\d{2}-\d{2}/);
  return match ? `'${match[0]}'` : 'NULL';
}

function sqlDateTime(value: string | undefined | null): string {
  if (!value) return 'CURRENT_TIMESTAMP';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'CURRENT_TIMESTAMP';
  const yyyy = parsed.getUTCFullYear();
  const mm = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(parsed.getUTCDate()).padStart(2, '0');
  const hh = String(parsed.getUTCHours()).padStart(2, '0');
  const mi = String(parsed.getUTCMinutes()).padStart(2, '0');
  const ss = String(parsed.getUTCSeconds()).padStart(2, '0');
  return `'${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}'`;
}

function sqlNum(value: number | undefined | null): string {
  if (value === undefined || value === null || Number.isNaN(Number(value))) {
    return 'NULL';
  }
  return String(Number(value));
}

function sqlBool(value: boolean | undefined): string {
  return value ? '1' : '0';
}

function emitBatchedInserts(
  table: string,
  columns: string[],
  rows: string[][],
  batchSize = 100,
  tuplesPerLine = 1
): string[] {
  if (rows.length === 0) return [];
  const lines: string[] = [];
  const colList = columns.map((c) => `\`${c}\``).join(', ');
  for (let i = 0; i < rows.length; i += batchSize) {
    const chunk = rows.slice(i, i + batchSize);
    if (tuplesPerLine <= 1) {
      const valuesBlock = chunk.map((r) => `  (${r.join(', ')})`).join(',\n');
      lines.push(`INSERT INTO \`${table}\` (${colList}) VALUES\n${valuesBlock};`);
    } else {
      const groupedLines: string[] = [];
      for (let j = 0; j < chunk.length; j += tuplesPerLine) {
        const sub = chunk.slice(j, j + tuplesPerLine);
        groupedLines.push(sub.map((r) => `(${r.join(',')})`).join(','));
      }
      lines.push(
        `INSERT INTO \`${table}\` (${colList}) VALUES\n${groupedLines.join(',\n')};`
      );
    }
  }
  return lines;
}

export interface GenerateMysqlOptions {
  exportedDate?: string;
  includeData?: boolean;
}

export function generateMysqlDump(
  snapshot: ChurchDatabaseSnapshot,
  optionsOrDate: string | GenerateMysqlOptions = {}
): string {
  const opts: GenerateMysqlOptions =
    typeof optionsOrDate === 'string'
      ? { exportedDate: optionsOrDate, includeData: true }
      : optionsOrDate;
  const exportedDate =
    opts.exportedDate || new Date().toISOString().slice(0, 10);
  const includeData = opts.includeData !== false;
  const { members, services, tithes, reminders, groups, events, settings } =
    snapshot;

  const memberIdSet = new Set(members.map((m) => m.id));
  const titheIdSet = new Set(tithes.map((t) => t.id));
  const eventIdSet = new Set(events.map((event) => event.id));

  // Deduplicate family households from members
  const familiesMap = new Map<
    string,
    { familyId: string; familyName: string; address: string }
  >();
  for (const m of members) {
    if (!familiesMap.has(m.familyId)) {
      familiesMap.set(m.familyId, {
        familyId: m.familyId,
        familyName: m.familyName,
        address: m.address || '',
      });
    }
  }
  const families = Array.from(familiesMap.values());

  const sections: string[] = [];

  sections.push(`-- ============================================================================
-- Mount Zion Christian Alliance Fellowship (MZCAF) — Church Office Database
-- Compatible with MySQL 8.0+ and MariaDB 10.4+ (XAMPP / phpMyAdmin)
-- Generated: ${exportedDate}
-- ============================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+08:00";
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS \`mzcaf_church_office\`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE \`mzcaf_church_office\`;

SET FOREIGN_KEY_CHECKS = 0;

DROP VIEW IF EXISTS \`v_monthly_giving_summary\`;
DROP VIEW IF EXISTS \`v_event_finance_summary\`;
DROP VIEW IF EXISTS \`v_sunday_attendance_summary\`;
DROP VIEW IF EXISTS \`v_family_households\`;
DROP VIEW IF EXISTS \`v_member_directory\`;

DROP TABLE IF EXISTS \`reminders\`;
DROP TABLE IF EXISTS \`event_tasks\`;
DROP TABLE IF EXISTS \`event_transactions\`;
DROP TABLE IF EXISTS \`event_attendance\`;
DROP TABLE IF EXISTS \`church_events\`;
DROP TABLE IF EXISTS \`tithe_records\`;
DROP TABLE IF EXISTS \`group_members\`;
DROP TABLE IF EXISTS \`church_groups\`;
DROP TABLE IF EXISTS \`sunday_attendance\`;
DROP TABLE IF EXISTS \`sunday_services\`;
DROP TABLE IF EXISTS \`member_service_history\`;
DROP TABLE IF EXISTS \`members\`;
DROP TABLE IF EXISTS \`families\`;
DROP TABLE IF EXISTS \`admin_users\`;
DROP TABLE IF EXISTS \`church_settings\`;

-- ----------------------------------------------------------------------------
-- 1. Church Settings (Singleton Configuration)
-- ----------------------------------------------------------------------------
CREATE TABLE \`church_settings\` (
  \`id\` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  \`church_name\` VARCHAR(160) NOT NULL,
  \`denomination\` VARCHAR(160) DEFAULT NULL,
  \`facebook_page\` VARCHAR(160) DEFAULT NULL,
  \`admin_label\` VARCHAR(120) NOT NULL,
  \`lead_pastor\` VARCHAR(120) NOT NULL,
  \`church_address\` VARCHAR(255) NOT NULL,
  \`contact_phone\` VARCHAR(40) NOT NULL,
  \`contact_email\` VARCHAR(120) NOT NULL,
  \`sunday_service_time\` VARCHAR(40) NOT NULL,
  \`kiosk_open_time\` VARCHAR(40) NOT NULL,
  \`default_check_in_mode\` ENUM('qr', 'checklist') NOT NULL DEFAULT 'qr',
  \`absence_alert_threshold\` SMALLINT UNSIGNED NOT NULL DEFAULT 2,
  \`birthday_alerts_enabled\` TINYINT(1) NOT NULL DEFAULT 1,
  \`default_report_year\` SMALLINT UNSIGNED NOT NULL DEFAULT 2026,
  \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Admin Users (For XAMPP Local / Backend Auth)
-- ----------------------------------------------------------------------------
CREATE TABLE \`admin_users\` (
  \`id\` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  \`username\` VARCHAR(60) NOT NULL,
  \`admin_name\` VARCHAR(120) NOT NULL,
  \`password_hash\` VARCHAR(255) NOT NULL,
  \`salt\` VARCHAR(64) DEFAULT NULL,
  \`is_active\` TINYINT(1) NOT NULL DEFAULT 1,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uq_admin_username\` (\`username\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Family Households
-- ----------------------------------------------------------------------------
CREATE TABLE \`families\` (
  \`family_id\` VARCHAR(64) NOT NULL,
  \`family_name\` VARCHAR(160) NOT NULL,
  \`address\` VARCHAR(255) NOT NULL,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`family_id\`),
  KEY \`idx_family_name\` (\`family_name\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Congregation Members
-- ----------------------------------------------------------------------------
CREATE TABLE \`members\` (
  \`id\` VARCHAR(64) NOT NULL,
  \`qr_code\` VARCHAR(64) NOT NULL,
  \`first_name\` VARCHAR(100) NOT NULL,
  \`last_name\` VARCHAR(100) NOT NULL,
  \`preferred_name\` VARCHAR(100) DEFAULT NULL,
  \`sex\` ENUM('Male', 'Female') DEFAULT NULL,
  \`marital_status\` ENUM('Single', 'Married', 'Widowed', 'Separated') DEFAULT NULL,
  \`family_id\` VARCHAR(64) NOT NULL,
  \`family_name\` VARCHAR(160) NOT NULL,
  \`household_role\` ENUM('Head', 'Spouse', 'Child', 'Relative', 'Individual') NOT NULL DEFAULT 'Head',
  \`birthday\` DATE NOT NULL,
  \`address\` VARCHAR(255) NOT NULL,
  \`phone\` VARCHAR(40) NOT NULL,
  \`email\` VARCHAR(140) DEFAULT NULL,
  \`emergency_contact\` VARCHAR(160) DEFAULT NULL,
  \`baptism_date\` DATE DEFAULT NULL,
  \`ministry_interests\` TEXT DEFAULT NULL,
  \`status\` ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  \`inactive_reason\` ENUM('Deceased', 'Transferred', 'Other') DEFAULT NULL,
  \`inactive_date\` DATE DEFAULT NULL,
  \`inactive_notes\` TEXT DEFAULT NULL,
  \`membership_status\` VARCHAR(60) NOT NULL,
  \`position\` VARCHAR(80) NOT NULL DEFAULT 'Congregation Member',
  \`service_start_date\` DATE NOT NULL,
  \`service_end_date\` DATE DEFAULT NULL,
  \`replaced_by\` VARCHAR(140) DEFAULT NULL,
  \`joined_date\` DATE NOT NULL,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uq_member_qr\` (\`qr_code\`),
  KEY \`idx_member_family\` (\`family_id\`),
  KEY \`idx_member_status\` (\`status\`),
  KEY \`idx_member_name\` (\`last_name\`, \`first_name\`),
  CONSTRAINT \`fk_members_family\`
    FOREIGN KEY (\`family_id\`) REFERENCES \`families\` (\`family_id\`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Member Prior Service / Leadership History
-- ----------------------------------------------------------------------------
CREATE TABLE \`member_service_history\` (
  \`id\` VARCHAR(64) NOT NULL,
  \`member_id\` VARCHAR(64) NOT NULL,
  \`position\` VARCHAR(80) NOT NULL,
  \`start_date\` DATE NOT NULL,
  \`end_date\` DATE DEFAULT NULL,
  \`replaced_by\` VARCHAR(140) DEFAULT NULL,
  \`notes\` TEXT DEFAULT NULL,
  PRIMARY KEY (\`id\`),
  KEY \`idx_history_member\` (\`member_id\`),
  CONSTRAINT \`fk_history_member\`
    FOREIGN KEY (\`member_id\`) REFERENCES \`members\` (\`id\`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. Sunday Worship Services & Attendance
-- ----------------------------------------------------------------------------
CREATE TABLE \`sunday_services\` (
  \`service_date\` DATE NOT NULL,
  \`label\` VARCHAR(120) NOT NULL,
  \`service_type\` VARCHAR(80) NOT NULL,
  \`qr_token\` VARCHAR(80) NOT NULL,
  PRIMARY KEY (\`service_date\`),
  KEY \`idx_sunday_token\` (\`qr_token\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE \`sunday_attendance\` (
  \`service_date\` DATE NOT NULL,
  \`member_id\` VARCHAR(64) NOT NULL,
  \`checked_in_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`service_date\`, \`member_id\`),
  KEY \`idx_sunday_att_member\` (\`member_id\`),
  CONSTRAINT \`fk_sunday_att_service\`
    FOREIGN KEY (\`service_date\`) REFERENCES \`sunday_services\` (\`service_date\`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT \`fk_sunday_att_member\`
    FOREIGN KEY (\`member_id\`) REFERENCES \`members\` (\`id\`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. Church Groups & Ministries
-- ----------------------------------------------------------------------------
CREATE TABLE \`church_groups\` (
  \`id\` VARCHAR(64) NOT NULL,
  \`name\` VARCHAR(160) NOT NULL,
  \`category\` ENUM('Care & Cell Group', 'Ministry Team', 'Fellowship') NOT NULL,
  \`leader_id\` VARCHAR(64) DEFAULT NULL,
  \`leader_name\` VARCHAR(140) NOT NULL,
  \`meeting_schedule\` VARCHAR(120) NOT NULL,
  \`location\` VARCHAR(160) NOT NULL,
  \`description\` TEXT NOT NULL,
  \`created_at\` DATE NOT NULL,
  PRIMARY KEY (\`id\`),
  KEY \`idx_group_leader\` (\`leader_id\`),
  CONSTRAINT \`fk_group_leader\`
    FOREIGN KEY (\`leader_id\`) REFERENCES \`members\` (\`id\`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE \`group_members\` (
  \`group_id\` VARCHAR(64) NOT NULL,
  \`member_id\` VARCHAR(64) NOT NULL,
  \`enrolled_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`group_id\`, \`member_id\`),
  KEY \`idx_group_member_id\` (\`member_id\`),
  CONSTRAINT \`fk_gm_group\`
    FOREIGN KEY (\`group_id\`) REFERENCES \`church_groups\` (\`id\`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT \`fk_gm_member\`
    FOREIGN KEY (\`member_id\`) REFERENCES \`members\` (\`id\`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. Church Events, Attendance, Finance & Preparation Tasks
-- ----------------------------------------------------------------------------
CREATE TABLE \`church_events\` (
  \`id\` VARCHAR(64) NOT NULL,
  \`title\` VARCHAR(180) NOT NULL,
  \`category\` VARCHAR(80) NOT NULL,
  \`event_date\` DATE NOT NULL,
  \`event_time\` VARCHAR(40) NOT NULL,
  \`location\` VARCHAR(180) NOT NULL,
  \`lead_person\` VARCHAR(140) NOT NULL,
  \`notes\` TEXT DEFAULT NULL,
  \`budget_target\` DECIMAL(12, 2) DEFAULT NULL,
  \`status\` ENUM('Upcoming', 'Completed') NOT NULL DEFAULT 'Upcoming',
  \`completed_at\` DATE DEFAULT NULL,
  \`completion_notes\` TEXT DEFAULT NULL,
  \`actual_attendance\` INT UNSIGNED DEFAULT NULL,
  \`qr_token\` VARCHAR(80) DEFAULT NULL,
  PRIMARY KEY (\`id\`),
  KEY \`idx_event_date\` (\`event_date\`),
  KEY \`idx_event_status\` (\`status\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE \`event_attendance\` (
  \`event_id\` VARCHAR(64) NOT NULL,
  \`member_id\` VARCHAR(64) NOT NULL,
  \`checked_in_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`event_id\`, \`member_id\`),
  KEY \`idx_event_att_member\` (\`member_id\`),
  CONSTRAINT \`fk_ea_event\`
    FOREIGN KEY (\`event_id\`) REFERENCES \`church_events\` (\`id\`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT \`fk_ea_member\`
    FOREIGN KEY (\`member_id\`) REFERENCES \`members\` (\`id\`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 9. Tithes & Giving Records
-- ----------------------------------------------------------------------------
CREATE TABLE \`tithe_records\` (
  \`id\` VARCHAR(64) NOT NULL,
  \`sunday_date\` DATE NOT NULL,
  \`member_id\` VARCHAR(64) DEFAULT NULL,
  \`contributor_name\` VARCHAR(140) DEFAULT NULL,
  \`family_name\` VARCHAR(160) DEFAULT NULL,
  \`category\` VARCHAR(80) NOT NULL,
  \`amount\` DECIMAL(12, 2) NOT NULL,
  \`method\` ENUM('Cash', 'GCash / Bank', 'Check') NOT NULL DEFAULT 'Cash',
  \`notes\` TEXT DEFAULT NULL,
  \`recorded_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  KEY \`idx_tithe_date\` (\`sunday_date\`),
  KEY \`idx_tithe_category\` (\`category\`),
  KEY \`idx_tithe_member\` (\`member_id\`),
  CONSTRAINT \`fk_tithe_member\`
    FOREIGN KEY (\`member_id\`) REFERENCES \`members\` (\`id\`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE \`event_transactions\` (
  \`id\` VARCHAR(64) NOT NULL,
  \`event_id\` VARCHAR(64) NOT NULL,
  \`tx_type\` ENUM('Collection', 'Expense') NOT NULL,
  \`category\` VARCHAR(100) NOT NULL,
  \`description\` TEXT NOT NULL,
  \`amount\` DECIMAL(12, 2) NOT NULL,
  \`method\` ENUM('Cash', 'GCash / Bank', 'Check') NOT NULL DEFAULT 'Cash',
  \`tx_date\` DATE NOT NULL,
  \`handled_by\` VARCHAR(120) NOT NULL,
  \`linked_tithe_id\` VARCHAR(64) DEFAULT NULL,
  \`recorded_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  KEY \`idx_evtx_event\` (\`event_id\`),
  KEY \`idx_evtx_tithe\` (\`linked_tithe_id\`),
  CONSTRAINT \`fk_evtx_event\`
    FOREIGN KEY (\`event_id\`) REFERENCES \`church_events\` (\`id\`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT \`fk_evtx_tithe\`
    FOREIGN KEY (\`linked_tithe_id\`) REFERENCES \`tithe_records\` (\`id\`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE \`event_tasks\` (
  \`id\` VARCHAR(64) NOT NULL,
  \`event_id\` VARCHAR(64) NOT NULL,
  \`title\` VARCHAR(200) NOT NULL,
  \`assigned_to\` VARCHAR(140) NOT NULL,
  \`due_date\` DATE DEFAULT NULL,
  \`completed\` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (\`id\`),
  KEY \`idx_evtask_event\` (\`event_id\`),
  CONSTRAINT \`fk_evtask_event\`
    FOREIGN KEY (\`event_id\`) REFERENCES \`church_events\` (\`id\`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 10. Pastoral Reminders & Alerts
-- ----------------------------------------------------------------------------
CREATE TABLE \`reminders\` (
  \`id\` VARCHAR(64) NOT NULL,
  \`type\` ENUM('Absence Alert', 'Birthday', 'Sunday Service', 'Custom') NOT NULL,
  \`title\` VARCHAR(180) NOT NULL,
  \`message\` TEXT NOT NULL,
  \`target_date\` DATE NOT NULL,
  \`member_id\` VARCHAR(64) DEFAULT NULL,
  \`member_name\` VARCHAR(140) DEFAULT NULL,
  \`event_id\` VARCHAR(64) DEFAULT NULL,
  \`channel\` VARCHAR(40) DEFAULT NULL,
  \`recipient_contact\` VARCHAR(160) DEFAULT NULL,
  \`reminded_at\` DATETIME DEFAULT NULL,
  \`is_read\` TINYINT(1) NOT NULL DEFAULT 0,
  \`is_sent\` TINYINT(1) NOT NULL DEFAULT 0,
  \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  KEY \`idx_rem_date\` (\`target_date\`),
  KEY \`idx_rem_member\` (\`member_id\`),
  KEY \`idx_rem_event\` (\`event_id\`),
  CONSTRAINT \`fk_rem_member\`
    FOREIGN KEY (\`member_id\`) REFERENCES \`members\` (\`id\`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`);

  if (includeData) {
    // Seed Data Inserts
    sections.push(`-- ============================================================================
-- Seed / Snapshot Data Inserts
-- ============================================================================`);

    sections.push(
      ...emitBatchedInserts(
        'church_settings',
        [
          'id',
          'church_name',
          'denomination',
          'facebook_page',
          'admin_label',
          'lead_pastor',
          'church_address',
          'contact_phone',
          'contact_email',
          'sunday_service_time',
          'kiosk_open_time',
          'default_check_in_mode',
          'absence_alert_threshold',
          'birthday_alerts_enabled',
          'default_report_year',
        ],
        [
          [
            '1',
            sqlStrReq(settings.churchName),
            sqlStr(settings.denomination),
            sqlStr(settings.facebookPage),
            sqlStrReq(settings.adminLabel),
            sqlStrReq(settings.leadPastor),
            sqlStrReq(settings.churchAddress),
            sqlStrReq(settings.contactPhone),
            sqlStrReq(settings.contactEmail),
            sqlStrReq(settings.sundayServiceTime),
            sqlStrReq(settings.kioskOpenTime),
            sqlStrReq(settings.defaultCheckInMode, 'qr'),
            sqlNum(settings.absenceAlertThreshold),
            sqlBool(settings.birthdayAlertsEnabled),
            sqlNum(settings.defaultReportYear),
          ],
        ]
      )
    );

    sections.push(
      ...emitBatchedInserts(
        'families',
        ['family_id', 'family_name', 'address'],
        families.map((f) => [
          sqlStrReq(f.familyId),
          sqlStrReq(f.familyName),
          sqlStrReq(f.address),
        ])
      )
    );

    sections.push(
      ...emitBatchedInserts(
        'members',
        [
          'id',
          'qr_code',
          'first_name',
          'last_name',
          'preferred_name',
          'sex',
          'marital_status',
          'family_id',
          'family_name',
          'household_role',
          'birthday',
          'address',
          'phone',
          'email',
          'emergency_contact',
          'baptism_date',
          'ministry_interests',
          'status',
          'inactive_reason',
          'inactive_date',
          'inactive_notes',
          'membership_status',
          'position',
          'service_start_date',
          'service_end_date',
          'replaced_by',
          'joined_date',
        ],
        members.map((m) => [
          sqlStrReq(m.id),
          sqlStrReq(m.qrCode),
          sqlStrReq(m.firstName),
          sqlStrReq(m.lastName),
          sqlStr(m.preferredName),
          sqlStr(m.sex),
          sqlStr(m.maritalStatus),
          sqlStrReq(m.familyId),
          sqlStrReq(m.familyName),
          sqlStrReq(m.householdRole, 'Head'),
          sqlDate(m.birthday) === 'NULL' ? "'1990-01-01'" : sqlDate(m.birthday),
          sqlStrReq(m.address),
          sqlStrReq(m.phone),
          sqlStr(m.email),
          sqlStr(m.emergencyContact),
          sqlDate(m.baptismDate),
          sqlStr(m.ministryInterests),
          sqlStrReq(m.status, 'Active'),
          sqlStr(m.inactiveReason),
          sqlDate(m.inactiveDate),
          sqlStr(m.inactiveNotes),
          sqlStrReq(m.membershipStatus, 'Baptized Member'),
          sqlStrReq(m.position, 'Congregation Member'),
          sqlDate(m.serviceStartDate) === 'NULL'
            ? "'2020-01-01'"
            : sqlDate(m.serviceStartDate),
          sqlDate(m.serviceEndDate),
          sqlStr(m.replacedBy),
          sqlDate(m.joinedDate) === 'NULL' ? "'2020-01-01'" : sqlDate(m.joinedDate),
        ])
      )
    );

    const serviceHistoryRows: string[][] = [];
    for (const m of members) {
      for (const term of m.serviceHistory || []) {
        serviceHistoryRows.push([
          sqlStrReq(term.id),
          sqlStrReq(m.id),
          sqlStrReq(term.position),
          sqlDate(term.startDate) === 'NULL' ? "'2020-01-01'" : sqlDate(term.startDate),
          sqlDate(term.endDate),
          sqlStr(term.replacedBy),
          sqlStr(term.notes),
        ]);
      }
    }
    sections.push(
      ...emitBatchedInserts(
        'member_service_history',
        ['id', 'member_id', 'position', 'start_date', 'end_date', 'replaced_by', 'notes'],
        serviceHistoryRows
      )
    );

    sections.push(
      ...emitBatchedInserts(
        'sunday_services',
        ['service_date', 'label', 'service_type', 'qr_token'],
        services.map((s) => [
          sqlDate(s.date),
          sqlStrReq(s.label),
          sqlStrReq(s.serviceType),
          sqlStrReq(s.qrToken),
        ])
      )
    );

    const sundayAttendanceRows: string[][] = [];
    for (const s of services) {
      const seen = new Set<string>();
      for (const memberId of s.presentMemberIds) {
        if (!memberIdSet.has(memberId) || seen.has(memberId)) continue;
        seen.add(memberId);
        sundayAttendanceRows.push([sqlDate(s.date), sqlStrReq(memberId)]);
      }
    }
    sections.push(
      ...emitBatchedInserts(
        'sunday_attendance',
        ['service_date', 'member_id'],
        sundayAttendanceRows,
        500,
        10
      )
    );

    sections.push(
      ...emitBatchedInserts(
        'church_groups',
        [
          'id',
          'name',
          'category',
          'leader_id',
          'leader_name',
          'meeting_schedule',
          'location',
          'description',
          'created_at',
        ],
        groups.map((g) => [
          sqlStrReq(g.id),
          sqlStrReq(g.name),
          sqlStrReq(g.category),
          g.leaderId && memberIdSet.has(g.leaderId) ? sqlStrReq(g.leaderId) : 'NULL',
          sqlStrReq(g.leaderName),
          sqlStrReq(g.meetingSchedule),
          sqlStrReq(g.location),
          sqlStrReq(g.description),
          sqlDate(g.createdAt) === 'NULL' ? `'${exportedDate}'` : sqlDate(g.createdAt),
        ])
      )
    );

    const groupMemberRows: string[][] = [];
    for (const g of groups) {
      const seen = new Set<string>();
      for (const memberId of g.memberIds) {
        if (!memberIdSet.has(memberId) || seen.has(memberId)) continue;
        seen.add(memberId);
        groupMemberRows.push([sqlStrReq(g.id), sqlStrReq(memberId)]);
      }
    }
    sections.push(
      ...emitBatchedInserts(
        'group_members',
        ['group_id', 'member_id'],
        groupMemberRows,
        250,
        8
      )
    );

    sections.push(
      ...emitBatchedInserts(
        'church_events',
        [
          'id',
          'title',
          'category',
          'event_date',
          'event_time',
          'location',
          'lead_person',
          'notes',
          'budget_target',
          'status',
          'completed_at',
          'completion_notes',
          'actual_attendance',
          'qr_token',
        ],
        events.map((ev) => [
          sqlStrReq(ev.id),
          sqlStrReq(ev.title),
          sqlStrReq(ev.category),
          sqlDate(ev.date) === 'NULL' ? `'${exportedDate}'` : sqlDate(ev.date),
          sqlStrReq(ev.time, '9:00 AM'),
          sqlStrReq(ev.location),
          sqlStrReq(ev.leadPerson),
          sqlStr(ev.notes),
          sqlNum(ev.budgetTarget),
          sqlStrReq(ev.status || 'Upcoming'),
          sqlDate(ev.completedAt),
          sqlStr(ev.completionNotes),
          sqlNum(ev.actualAttendance),
          sqlStr(ev.qrToken),
        ])
      )
    );

    const eventAttendanceRows: string[][] = [];
    for (const ev of events) {
      const seen = new Set<string>();
      for (const memberId of ev.presentMemberIds || []) {
        if (!memberIdSet.has(memberId) || seen.has(memberId)) continue;
        seen.add(memberId);
        eventAttendanceRows.push([sqlStrReq(ev.id), sqlStrReq(memberId)]);
      }
    }
    sections.push(
      ...emitBatchedInserts(
        'event_attendance',
        ['event_id', 'member_id'],
        eventAttendanceRows,
        250,
        8
      )
    );

    sections.push(
      ...emitBatchedInserts(
        'tithe_records',
        [
          'id',
          'sunday_date',
          'member_id',
          'contributor_name',
          'family_name',
          'category',
          'amount',
          'method',
          'notes',
          'recorded_at',
        ],
        tithes.map((t) => [
          sqlStrReq(t.id),
          sqlDate(t.sundayDate) === 'NULL' ? `'${exportedDate}'` : sqlDate(t.sundayDate),
          t.memberId && memberIdSet.has(t.memberId) ? sqlStrReq(t.memberId) : 'NULL',
          sqlStr(t.contributorName),
          sqlStr(t.familyName),
          sqlStrReq(t.category),
          sqlNum(t.amount),
          sqlStrReq(t.method, 'Cash'),
          sqlStr(t.notes),
          sqlDateTime(t.recordedAt),
        ])
      )
    );

    const eventTxRows: string[][] = [];
    const eventTaskRows: string[][] = [];
    for (const ev of events) {
      for (const tx of ev.transactions || []) {
        eventTxRows.push([
          sqlStrReq(tx.id),
          sqlStrReq(ev.id),
          sqlStrReq(tx.type),
          sqlStrReq(tx.category),
          sqlStrReq(tx.description),
          sqlNum(tx.amount),
          sqlStrReq(tx.method, 'Cash'),
          sqlDate(tx.date) === 'NULL' ? `'${exportedDate}'` : sqlDate(tx.date),
          sqlStrReq(tx.handledBy),
          tx.linkedTitheId && titheIdSet.has(tx.linkedTitheId)
            ? sqlStrReq(tx.linkedTitheId)
            : 'NULL',
          sqlDateTime(tx.recordedAt),
        ]);
      }
      for (const task of ev.tasks || []) {
        eventTaskRows.push([
          sqlStrReq(task.id),
          sqlStrReq(ev.id),
          sqlStrReq(task.title),
          sqlStrReq(task.assignedTo),
          sqlDate(task.dueDate),
          sqlBool(task.completed),
        ]);
      }
    }

    sections.push(
      ...emitBatchedInserts(
        'event_transactions',
        [
          'id',
          'event_id',
          'tx_type',
          'category',
          'description',
          'amount',
          'method',
          'tx_date',
          'handled_by',
          'linked_tithe_id',
          'recorded_at',
        ],
        eventTxRows
      )
    );

    sections.push(
      ...emitBatchedInserts(
        'event_tasks',
        ['id', 'event_id', 'title', 'assigned_to', 'due_date', 'completed'],
        eventTaskRows
      )
    );

    sections.push(
      ...emitBatchedInserts(
        'reminders',
        [
          'id',
          'type',
          'title',
          'message',
          'target_date',
          'member_id',
          'member_name',
          'event_id',
          'channel',
          'recipient_contact',
          'reminded_at',
          'is_read',
          'is_sent',
          'created_at',
        ],
        reminders.map((r) => [
          sqlStrReq(r.id),
          sqlStrReq(r.type, 'Custom'),
          sqlStrReq(r.title),
          sqlStrReq(r.message),
          sqlDate(r.targetDate) === 'NULL' ? `'${exportedDate}'` : sqlDate(r.targetDate),
          r.memberId && memberIdSet.has(r.memberId) ? sqlStrReq(r.memberId) : 'NULL',
          sqlStr(r.memberName),
          r.eventId && eventIdSet.has(r.eventId)
            ? sqlStrReq(r.eventId)
            : 'NULL',
          sqlStr(r.channel),
          sqlStr(r.recipientContact),
          r.remindedAt ? sqlDateTime(r.remindedAt) : 'NULL',
          sqlBool(r.read),
          sqlBool(r.sent),
          sqlDateTime(r.createdAt),
        ])
      )
    );
  }

  // Useful Reporting Views for phpMyAdmin
  sections.push(`-- ============================================================================
-- Reporting Views (Ready to query in phpMyAdmin)
-- ============================================================================

CREATE OR REPLACE VIEW \`v_member_directory\` AS
SELECT
  m.id,
  m.qr_code,
  CONCAT(m.first_name, ' ', m.last_name) AS full_name,
  m.family_name,
  m.household_role,
  m.position,
  m.membership_status,
  m.status,
  m.inactive_reason,
  m.phone,
  m.birthday,
  m.joined_date
FROM \`members\` m
ORDER BY m.last_name ASC, m.first_name ASC;

CREATE OR REPLACE VIEW \`v_family_households\` AS
SELECT
  f.family_id,
  f.family_name,
  f.address,
  COUNT(m.id) AS total_members,
  SUM(CASE WHEN m.status = 'Active' THEN 1 ELSE 0 END) AS active_members
FROM \`families\` f
LEFT JOIN \`members\` m ON m.family_id = f.family_id
GROUP BY f.family_id, f.family_name, f.address
ORDER BY f.family_name ASC;

CREATE OR REPLACE VIEW \`v_sunday_attendance_summary\` AS
SELECT
  s.service_date,
  s.label,
  s.service_type,
  COUNT(sa.member_id) AS present_count
FROM \`sunday_services\` s
LEFT JOIN \`sunday_attendance\` sa ON sa.service_date = s.service_date
GROUP BY s.service_date, s.label, s.service_type
ORDER BY s.service_date DESC;

CREATE OR REPLACE VIEW \`v_event_finance_summary\` AS
SELECT
  e.id AS event_id,
  e.title,
  e.category,
  e.event_date,
  e.status,
  COALESCE(SUM(CASE WHEN t.tx_type = 'Collection' THEN t.amount ELSE 0 END), 0) AS total_collections,
  COALESCE(SUM(CASE WHEN t.tx_type = 'Expense' THEN t.amount ELSE 0 END), 0) AS total_expenses,
  COALESCE(SUM(CASE WHEN t.tx_type = 'Collection' THEN t.amount ELSE -t.amount END), 0) AS net_balance
FROM \`church_events\` e
LEFT JOIN \`event_transactions\` t ON t.event_id = e.id
GROUP BY e.id, e.title, e.category, e.event_date, e.status
ORDER BY e.event_date DESC;

CREATE OR REPLACE VIEW \`v_monthly_giving_summary\` AS
SELECT
  DATE_FORMAT(t.sunday_date, '%Y-%m') AS year_month_key,
  t.category,
  t.method,
  COUNT(t.id) AS entry_count,
  SUM(t.amount) AS total_amount
FROM \`tithe_records\` t
GROUP BY DATE_FORMAT(t.sunday_date, '%Y-%m'), t.category, t.method
ORDER BY year_month_key DESC, total_amount DESC;

SET FOREIGN_KEY_CHECKS = 1;
`);

  return sections.join('\n\n');
}
