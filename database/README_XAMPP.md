# XAMPP MySQL / MariaDB Schema Reference

This folder contains the ready-to-import SQL database for **Mount Zion Christian Alliance Fellowship (MZCAF) Church Office**, built for **XAMPP (MariaDB / MySQL + phpMyAdmin)**.

## Files
- `mzcaf_schema_only.sql` — Database schema (`CREATE DATABASE`, 15 normalized InnoDB tables, foreign keys, indexes, and reporting views). It creates empty tables.

The app does **not** connect to this MySQL schema. Church records remain in the browser's local storage, while phone check-in sessions are handled by the app server's local `.data` store. You do not need to start XAMPP or import this schema to use the phone-scannable attendance QR code.

The app can still export a SQL backup from **Church Settings → 04. Database Backup & Reset → Download SQL Backup (.sql)**. That export is a file and does not connect to a MySQL server.

---

## Included Tables & Views

### Core Tables
| Table | Purpose |
|---|---|
| `church_settings` | Church profile, worship schedule, check-in defaults, alert thresholds |
| `admin_users` | Mirrored admin account hash for database administration |
| `families` | Deduplicated household records |
| `members` | Member profiles, QR codes, ministry roles, active/inactive status |
| `member_service_history` | Past service terms and leadership replacements |
| `sunday_services` | Sunday worship dates, service types, and session QR tokens |
| `sunday_attendance` | Many-to-many Sunday check-in attendance records |
| `church_groups` | Care & cell groups, ministry teams, and fellowships |
| `group_members` | Enrolled member rosters per group |
| `church_events` | Special events, budgets, completion status, and event QR tokens |
| `event_attendance` | Event attendee check-in logs |
| `event_transactions` | Event collections and expenses (with optional link to `tithe_records`) |
| `event_tasks` | Event preparation tasks and assignees |
| `tithe_records` | Tithes, offerings, mission funds, and payment methods |
| `reminders` | Absence alerts, birthday alerts, Sunday & custom pastoral reminders |

### Reporting Views
- `v_member_directory`
- `v_family_households`
- `v_sunday_attendance_summary`
- `v_event_finance_summary`
- `v_monthly_giving_summary`
