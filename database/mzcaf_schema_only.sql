-- ============================================================================
-- Mount Zion Christian Alliance Fellowship (MZCAF) — Church Office Database
-- Compatible with MySQL 8.0+ and MariaDB 10.4+ (XAMPP / phpMyAdmin)
-- Generated: 2026-12-11
-- ============================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+08:00";
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS `mzcaf_church_office`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `mzcaf_church_office`;

SET FOREIGN_KEY_CHECKS = 0;

DROP VIEW IF EXISTS `v_monthly_giving_summary`;
DROP VIEW IF EXISTS `v_event_finance_summary`;
DROP VIEW IF EXISTS `v_sunday_attendance_summary`;
DROP VIEW IF EXISTS `v_family_households`;
DROP VIEW IF EXISTS `v_member_directory`;

DROP TABLE IF EXISTS `reminders`;
DROP TABLE IF EXISTS `event_tasks`;
DROP TABLE IF EXISTS `event_transactions`;
DROP TABLE IF EXISTS `event_attendance`;
DROP TABLE IF EXISTS `church_events`;
DROP TABLE IF EXISTS `tithe_records`;
DROP TABLE IF EXISTS `group_members`;
DROP TABLE IF EXISTS `church_groups`;
DROP TABLE IF EXISTS `sunday_attendance`;
DROP TABLE IF EXISTS `sunday_services`;
DROP TABLE IF EXISTS `member_service_history`;
DROP TABLE IF EXISTS `members`;
DROP TABLE IF EXISTS `families`;
DROP TABLE IF EXISTS `admin_users`;
DROP TABLE IF EXISTS `church_settings`;

-- ----------------------------------------------------------------------------
-- 1. Church Settings (Singleton Configuration)
-- ----------------------------------------------------------------------------
CREATE TABLE `church_settings` (
  `id` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `church_name` VARCHAR(160) NOT NULL,
  `denomination` VARCHAR(160) DEFAULT NULL,
  `facebook_page` VARCHAR(160) DEFAULT NULL,
  `admin_label` VARCHAR(120) NOT NULL,
  `lead_pastor` VARCHAR(120) NOT NULL,
  `church_address` VARCHAR(255) NOT NULL,
  `contact_phone` VARCHAR(40) NOT NULL,
  `contact_email` VARCHAR(120) NOT NULL,
  `sunday_service_time` VARCHAR(40) NOT NULL,
  `kiosk_open_time` VARCHAR(40) NOT NULL,
  `default_check_in_mode` ENUM('qr', 'checklist') NOT NULL DEFAULT 'qr',
  `absence_alert_threshold` SMALLINT UNSIGNED NOT NULL DEFAULT 2,
  `birthday_alerts_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `default_report_year` SMALLINT UNSIGNED NOT NULL DEFAULT 2026,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Admin Users (For XAMPP Local / Backend Auth)
-- ----------------------------------------------------------------------------
CREATE TABLE `admin_users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(60) NOT NULL,
  `admin_name` VARCHAR(120) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `salt` VARCHAR(64) DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_admin_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Family Households
-- ----------------------------------------------------------------------------
CREATE TABLE `families` (
  `family_id` VARCHAR(64) NOT NULL,
  `family_name` VARCHAR(160) NOT NULL,
  `address` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`family_id`),
  KEY `idx_family_name` (`family_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Congregation Members
-- ----------------------------------------------------------------------------
CREATE TABLE `members` (
  `id` VARCHAR(64) NOT NULL,
  `qr_code` VARCHAR(64) NOT NULL,
  `first_name` VARCHAR(100) NOT NULL,
  `last_name` VARCHAR(100) NOT NULL,
  `preferred_name` VARCHAR(100) DEFAULT NULL,
  `sex` ENUM('Male', 'Female') DEFAULT NULL,
  `marital_status` ENUM('Single', 'Married', 'Widowed', 'Separated') DEFAULT NULL,
  `family_id` VARCHAR(64) NOT NULL,
  `family_name` VARCHAR(160) NOT NULL,
  `household_role` ENUM('Head', 'Spouse', 'Child', 'Relative', 'Individual') NOT NULL DEFAULT 'Head',
  `birthday` DATE NOT NULL,
  `address` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(40) NOT NULL,
  `email` VARCHAR(140) DEFAULT NULL,
  `emergency_contact` VARCHAR(160) DEFAULT NULL,
  `baptism_date` DATE DEFAULT NULL,
  `ministry_interests` TEXT DEFAULT NULL,
  `status` ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  `inactive_reason` ENUM('Deceased', 'Transferred', 'Other') DEFAULT NULL,
  `inactive_date` DATE DEFAULT NULL,
  `inactive_notes` TEXT DEFAULT NULL,
  `membership_status` VARCHAR(60) NOT NULL,
  `position` VARCHAR(80) NOT NULL DEFAULT 'Congregation Member',
  `service_start_date` DATE NOT NULL,
  `service_end_date` DATE DEFAULT NULL,
  `replaced_by` VARCHAR(140) DEFAULT NULL,
  `joined_date` DATE NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_member_qr` (`qr_code`),
  KEY `idx_member_family` (`family_id`),
  KEY `idx_member_status` (`status`),
  KEY `idx_member_name` (`last_name`, `first_name`),
  CONSTRAINT `fk_members_family`
    FOREIGN KEY (`family_id`) REFERENCES `families` (`family_id`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Member Prior Service / Leadership History
-- ----------------------------------------------------------------------------
CREATE TABLE `member_service_history` (
  `id` VARCHAR(64) NOT NULL,
  `member_id` VARCHAR(64) NOT NULL,
  `position` VARCHAR(80) NOT NULL,
  `start_date` DATE NOT NULL,
  `end_date` DATE DEFAULT NULL,
  `replaced_by` VARCHAR(140) DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_history_member` (`member_id`),
  CONSTRAINT `fk_history_member`
    FOREIGN KEY (`member_id`) REFERENCES `members` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. Sunday Worship Services & Attendance
-- ----------------------------------------------------------------------------
CREATE TABLE `sunday_services` (
  `service_date` DATE NOT NULL,
  `label` VARCHAR(120) NOT NULL,
  `service_type` VARCHAR(80) NOT NULL,
  `qr_token` VARCHAR(80) NOT NULL,
  PRIMARY KEY (`service_date`),
  KEY `idx_sunday_token` (`qr_token`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `sunday_attendance` (
  `service_date` DATE NOT NULL,
  `member_id` VARCHAR(64) NOT NULL,
  `checked_in_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`service_date`, `member_id`),
  KEY `idx_sunday_att_member` (`member_id`),
  CONSTRAINT `fk_sunday_att_service`
    FOREIGN KEY (`service_date`) REFERENCES `sunday_services` (`service_date`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_sunday_att_member`
    FOREIGN KEY (`member_id`) REFERENCES `members` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. Church Groups & Ministries
-- ----------------------------------------------------------------------------
CREATE TABLE `church_groups` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `category` ENUM('Care & Cell Group', 'Ministry Team', 'Fellowship') NOT NULL,
  `leader_id` VARCHAR(64) DEFAULT NULL,
  `leader_name` VARCHAR(140) NOT NULL,
  `meeting_schedule` VARCHAR(120) NOT NULL,
  `location` VARCHAR(160) NOT NULL,
  `description` TEXT NOT NULL,
  `created_at` DATE NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_group_leader` (`leader_id`),
  CONSTRAINT `fk_group_leader`
    FOREIGN KEY (`leader_id`) REFERENCES `members` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `group_members` (
  `group_id` VARCHAR(64) NOT NULL,
  `member_id` VARCHAR(64) NOT NULL,
  `enrolled_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`group_id`, `member_id`),
  KEY `idx_group_member_id` (`member_id`),
  CONSTRAINT `fk_gm_group`
    FOREIGN KEY (`group_id`) REFERENCES `church_groups` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_gm_member`
    FOREIGN KEY (`member_id`) REFERENCES `members` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. Church Events, Attendance, Finance & Preparation Tasks
-- ----------------------------------------------------------------------------
CREATE TABLE `church_events` (
  `id` VARCHAR(64) NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `category` VARCHAR(80) NOT NULL,
  `event_date` DATE NOT NULL,
  `event_time` VARCHAR(40) NOT NULL,
  `location` VARCHAR(180) NOT NULL,
  `lead_person` VARCHAR(140) NOT NULL,
  `notes` TEXT DEFAULT NULL,
  `budget_target` DECIMAL(12, 2) DEFAULT NULL,
  `status` ENUM('Upcoming', 'Completed') NOT NULL DEFAULT 'Upcoming',
  `completed_at` DATE DEFAULT NULL,
  `completion_notes` TEXT DEFAULT NULL,
  `actual_attendance` INT UNSIGNED DEFAULT NULL,
  `qr_token` VARCHAR(80) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_event_date` (`event_date`),
  KEY `idx_event_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `event_attendance` (
  `event_id` VARCHAR(64) NOT NULL,
  `member_id` VARCHAR(64) NOT NULL,
  `checked_in_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`event_id`, `member_id`),
  KEY `idx_event_att_member` (`member_id`),
  CONSTRAINT `fk_ea_event`
    FOREIGN KEY (`event_id`) REFERENCES `church_events` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_ea_member`
    FOREIGN KEY (`member_id`) REFERENCES `members` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 9. Tithes & Giving Records
-- ----------------------------------------------------------------------------
CREATE TABLE `tithe_records` (
  `id` VARCHAR(64) NOT NULL,
  `sunday_date` DATE NOT NULL,
  `member_id` VARCHAR(64) DEFAULT NULL,
  `contributor_name` VARCHAR(140) DEFAULT NULL,
  `family_name` VARCHAR(160) DEFAULT NULL,
  `category` VARCHAR(80) NOT NULL,
  `amount` DECIMAL(12, 2) NOT NULL,
  `method` ENUM('Cash', 'GCash / Bank', 'Check') NOT NULL DEFAULT 'Cash',
  `notes` TEXT DEFAULT NULL,
  `recorded_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tithe_date` (`sunday_date`),
  KEY `idx_tithe_category` (`category`),
  KEY `idx_tithe_member` (`member_id`),
  CONSTRAINT `fk_tithe_member`
    FOREIGN KEY (`member_id`) REFERENCES `members` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `event_transactions` (
  `id` VARCHAR(64) NOT NULL,
  `event_id` VARCHAR(64) NOT NULL,
  `tx_type` ENUM('Collection', 'Expense') NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `description` TEXT NOT NULL,
  `amount` DECIMAL(12, 2) NOT NULL,
  `method` ENUM('Cash', 'GCash / Bank', 'Check') NOT NULL DEFAULT 'Cash',
  `tx_date` DATE NOT NULL,
  `handled_by` VARCHAR(120) NOT NULL,
  `linked_tithe_id` VARCHAR(64) DEFAULT NULL,
  `recorded_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_evtx_event` (`event_id`),
  KEY `idx_evtx_tithe` (`linked_tithe_id`),
  CONSTRAINT `fk_evtx_event`
    FOREIGN KEY (`event_id`) REFERENCES `church_events` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_evtx_tithe`
    FOREIGN KEY (`linked_tithe_id`) REFERENCES `tithe_records` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `event_tasks` (
  `id` VARCHAR(64) NOT NULL,
  `event_id` VARCHAR(64) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `assigned_to` VARCHAR(140) NOT NULL,
  `due_date` DATE DEFAULT NULL,
  `completed` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_evtask_event` (`event_id`),
  CONSTRAINT `fk_evtask_event`
    FOREIGN KEY (`event_id`) REFERENCES `church_events` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 10. Pastoral Reminders & Alerts
-- ----------------------------------------------------------------------------
CREATE TABLE `reminders` (
  `id` VARCHAR(64) NOT NULL,
  `type` ENUM('Absence Alert', 'Birthday', 'Sunday Service', 'Custom') NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `message` TEXT NOT NULL,
  `target_date` DATE NOT NULL,
  `member_id` VARCHAR(64) DEFAULT NULL,
  `member_name` VARCHAR(140) DEFAULT NULL,
  `event_id` VARCHAR(64) DEFAULT NULL,
  `channel` VARCHAR(40) DEFAULT NULL,
  `recipient_contact` VARCHAR(160) DEFAULT NULL,
  `reminded_at` DATETIME DEFAULT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `is_sent` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_rem_date` (`target_date`),
  KEY `idx_rem_member` (`member_id`),
  KEY `idx_rem_event` (`event_id`),
  CONSTRAINT `fk_rem_member`
    FOREIGN KEY (`member_id`) REFERENCES `members` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Reporting Views (Ready to query in phpMyAdmin)
-- ============================================================================

CREATE OR REPLACE VIEW `v_member_directory` AS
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
FROM `members` m
ORDER BY m.last_name ASC, m.first_name ASC;

CREATE OR REPLACE VIEW `v_family_households` AS
SELECT
  f.family_id,
  f.family_name,
  f.address,
  COUNT(m.id) AS total_members,
  SUM(CASE WHEN m.status = 'Active' THEN 1 ELSE 0 END) AS active_members
FROM `families` f
LEFT JOIN `members` m ON m.family_id = f.family_id
GROUP BY f.family_id, f.family_name, f.address
ORDER BY f.family_name ASC;

CREATE OR REPLACE VIEW `v_sunday_attendance_summary` AS
SELECT
  s.service_date,
  s.label,
  s.service_type,
  COUNT(sa.member_id) AS present_count
FROM `sunday_services` s
LEFT JOIN `sunday_attendance` sa ON sa.service_date = s.service_date
GROUP BY s.service_date, s.label, s.service_type
ORDER BY s.service_date DESC;

CREATE OR REPLACE VIEW `v_event_finance_summary` AS
SELECT
  e.id AS event_id,
  e.title,
  e.category,
  e.event_date,
  e.status,
  COALESCE(SUM(CASE WHEN t.tx_type = 'Collection' THEN t.amount ELSE 0 END), 0) AS total_collections,
  COALESCE(SUM(CASE WHEN t.tx_type = 'Expense' THEN t.amount ELSE 0 END), 0) AS total_expenses,
  COALESCE(SUM(CASE WHEN t.tx_type = 'Collection' THEN t.amount ELSE -t.amount END), 0) AS net_balance
FROM `church_events` e
LEFT JOIN `event_transactions` t ON t.event_id = e.id
GROUP BY e.id, e.title, e.category, e.event_date, e.status
ORDER BY e.event_date DESC;

CREATE OR REPLACE VIEW `v_monthly_giving_summary` AS
SELECT
  DATE_FORMAT(t.sunday_date, '%Y-%m') AS year_month_key,
  t.category,
  t.method,
  COUNT(t.id) AS entry_count,
  SUM(t.amount) AS total_amount
FROM `tithe_records` t
GROUP BY DATE_FORMAT(t.sunday_date, '%Y-%m'), t.category, t.method
ORDER BY year_month_key DESC, total_amount DESC;

SET FOREIGN_KEY_CHECKS = 1;
