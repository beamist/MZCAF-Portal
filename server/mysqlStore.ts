import mysql, {
  type Pool,
  type PoolConnection,
  type ResultSetHeader,
  type RowDataPacket,
} from 'mysql2/promise';
import type {
  ChurchEvent,
  ChurchGroup,
  ChurchSettings,
  EventTask,
  EventTransaction,
  Member,
  ReminderItem,
  ServiceTerm,
  SundayService,
  TitheRecord,
} from '../src/types/church';
import type { ChurchDatabaseSnapshot } from '../src/utils/sqlExport';

interface AdminCredentialRecord {
  username: string;
  adminName: string;
  passwordHash: string;
  salt: string;
}

interface DatabaseLoadResult {
  hasData: boolean;
  snapshot?: Partial<ChurchDatabaseSnapshot>;
}

type DbRow = RowDataPacket & Record<string, unknown>;
type SqlValue = string | number | boolean | Date | null;

const DEFAULT_DATABASE = 'mzcaf_church_office';
let pool: Pool | null = null;
let schemaReady: Promise<void> | null = null;

function getPool(): Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST?.trim() || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER?.trim() || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME?.trim() || DEFAULT_DATABASE,
      waitForConnections: true,
      connectionLimit: 5,
      dateStrings: true,
      decimalNumbers: true,
      charset: 'utf8mb4',
    });
  }
  return pool;
}

async function ensureSchemaCompatibility(): Promise<void> {
  if (schemaReady) return schemaReady;
  schemaReady = (async () => {
    let connection: PoolConnection | undefined;
    try {
      connection = await getPool().getConnection();
      const [rows] = await connection.query<DbRow[]>(
        `SELECT COLUMN_NAME FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'reminders'`
      );
      const columns = new Set(rows.map((row) => String(row.COLUMN_NAME)));
      const migrations = [
        ['channel', 'VARCHAR(40) DEFAULT NULL'],
        ['recipient_contact', 'VARCHAR(160) DEFAULT NULL'],
        ['reminded_at', 'DATETIME DEFAULT NULL'],
        ['event_id', 'VARCHAR(64) DEFAULT NULL'],
      ] as const;

      for (const [column, definition] of migrations) {
        if (!columns.has(column)) {
          await connection.query(
            `ALTER TABLE reminders ADD COLUMN \`${column}\` ${definition}`
          );
        }
      }
    } catch (error) {
      schemaReady = null;
      throw error;
    } finally {
      connection?.release();
    }
  })();
  return schemaReady;
}

export async function testDatabaseConnection(): Promise<void> {
  await ensureSchemaCompatibility();
  await getPool().query('SELECT 1');
}

export async function closeMysqlPool(): Promise<void> {
  if (!pool) return;
  const activePool = pool;
  pool = null;
  schemaReady = null;
  await activePool.end();
}

function stringValue(value: unknown, fallback = ''): string {
  return value === null || value === undefined ? fallback : String(value);
}

function optionalString(value: unknown): string | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  return String(value);
}

function dateValue(value: unknown): string {
  if (!value) return '';
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function dateTimeValue(value: unknown): string {
  if (!value) return '';
  if (value instanceof Date) return value.toISOString();
  return String(value).replace(' ', 'T');
}

function sqlDate(value: string | undefined): string | null {
  if (!value) return null;
  const match = value.trim().match(/^\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : null;
}

function requiredSqlDate(value: string | undefined): string {
  const date = sqlDate(value);
  if (!date) throw new Error(`Missing or invalid required date: ${value || ''}`);
  return date;
}

function sqlDateTime(value: string | undefined): string {
  if (!value) return new Date().toISOString().slice(0, 19).replace('T', ' ');
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString().slice(0, 19).replace('T', ' ');
  }
  return parsed.toISOString().slice(0, 19).replace('T', ' ');
}

async function upsertRows(
  connection: PoolConnection,
  table: string,
  columns: string[],
  primaryKeys: string[],
  rows: SqlValue[][]
): Promise<void> {
  if (rows.length === 0) return;
  const columnSql = columns.map((column) => `\`${column}\``).join(', ');
  const placeholders = `(${columns.map(() => '?').join(', ')})`;
  const updates = columns
    .filter((column) => !primaryKeys.includes(column))
    .map((column) => `\`${column}\` = VALUES(\`${column}\`)`)
    .join(', ');

  for (let offset = 0; offset < rows.length; offset += 100) {
    const batch = rows.slice(offset, offset + 100);
    const valuesSql = batch.map(() => placeholders).join(', ');
    await connection.execute(
      `INSERT INTO \`${table}\` (${columnSql}) VALUES ${valuesSql}
       ON DUPLICATE KEY UPDATE ${updates}`,
      batch.flat()
    );
  }
}

async function insertRowsIgnore(
  connection: PoolConnection,
  table: string,
  columns: string[],
  rows: SqlValue[][]
): Promise<void> {
  if (rows.length === 0) return;
  const columnSql = columns.map((column) => `\`${column}\``).join(', ');
  const placeholders = `(${columns.map(() => '?').join(', ')})`;
  for (let offset = 0; offset < rows.length; offset += 250) {
    const batch = rows.slice(offset, offset + 250);
    await connection.execute(
      `INSERT IGNORE INTO \`${table}\` (${columnSql}) VALUES
       ${batch.map(() => placeholders).join(', ')}`,
      batch.flat()
    );
  }
}

async function pruneMissingIds(
  connection: PoolConnection,
  table: string,
  column: string,
  retainedIds: string[]
): Promise<void> {
  const [rows] = await connection.query<DbRow[]>(
    `SELECT \`${column}\` FROM \`${table}\``
  );
  const retained = new Set(retainedIds);
  const obsolete = Array.from(
    new Set(
      rows
        .map((row) => String(row[column]))
        .filter((id) => !retained.has(id))
    )
  );
  for (let offset = 0; offset < obsolete.length; offset += 500) {
    const batch = obsolete.slice(offset, offset + 500);
    await connection.execute(
      `DELETE FROM \`${table}\` WHERE \`${column}\` IN (${batch
        .map(() => '?')
        .join(', ')})`,
      batch
    );
  }
}

function pairKey(first: string, second: string): string {
  return `${first}\u0000${second}`;
}

async function syncPairs(
  connection: PoolConnection,
  table: string,
  firstColumn: string,
  secondColumn: string,
  pairs: Array<[string, string]>,
  removeMissing = true
): Promise<void> {
  const uniquePairs = Array.from(
    new Map(pairs.map((pair) => [pairKey(pair[0], pair[1]), pair])).values()
  );
  const [existingRows] = await connection.query<DbRow[]>(
    `SELECT \`${firstColumn}\`, \`${secondColumn}\` FROM \`${table}\``
  );
  const retained = new Set(uniquePairs.map(([a, b]) => pairKey(a, b)));
  const obsolete = removeMissing
    ? existingRows
        .map(
          (row) =>
            [String(row[firstColumn]), String(row[secondColumn])] as [
              string,
              string,
            ]
        )
        .filter(([a, b]) => !retained.has(pairKey(a, b)))
    : [];

  for (let offset = 0; offset < obsolete.length; offset += 200) {
    const batch = obsolete.slice(offset, offset + 200);
    const tupleSql = batch.map(() => '(?, ?)').join(', ');
    await connection.execute(
      `DELETE FROM \`${table}\`
       WHERE (\`${firstColumn}\`, \`${secondColumn}\`) IN (${tupleSql})`,
      batch.flat()
    );
  }

  const existing = new Set(
    existingRows.map((row) =>
      pairKey(String(row[firstColumn]), String(row[secondColumn]))
    )
  );
  await insertRowsIgnore(
    connection,
    table,
    [firstColumn, secondColumn],
    uniquePairs.filter(([a, b]) => !existing.has(pairKey(a, b)))
  );
}

function getFamilies(members: Member[]) {
  const families = new Map<
    string,
    { familyId: string; familyName: string; address: string }
  >();
  for (const member of members) {
    families.set(member.familyId, {
      familyId: member.familyId,
      familyName: member.familyName,
      address: member.address || '',
    });
  }
  return Array.from(families.values());
}

function getMemberHistory(members: Member[]) {
  return members.flatMap((member) =>
    (member.serviceHistory || []).map((term: ServiceTerm) => ({
      ...term,
      memberId: member.id,
    }))
  );
}

function getEventRows<T extends EventTask | EventTransaction>(
  events: ChurchEvent[],
  field: 'tasks' | 'transactions'
): Array<T & { eventId: string }> {
  return events.flatMap((event) =>
    ((event[field] || []) as T[]).map((item) => ({
      ...item,
      eventId: event.id,
    }))
  );
}

async function saveSnapshotWithConnection(
  connection: PoolConnection,
  snapshot: ChurchDatabaseSnapshot,
  adminCredential?: AdminCredentialRecord | null
): Promise<void> {
  const { members, services, tithes, reminders, groups, events, settings } =
    snapshot;
  const memberIds = new Set(members.map((member) => member.id));
  const serviceIds = new Set(services.map((service) => service.date));
  const eventIds = new Set(events.map((event) => event.id));
  const groupIds = new Set(groups.map((group) => group.id));
  const titheIds = new Set(tithes.map((tithe) => tithe.id));

  await upsertRows(
    connection,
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
    ['id'],
    [
      [
        1,
        settings.churchName,
        settings.denomination || null,
        settings.facebookPage || null,
        settings.adminLabel,
        settings.leadPastor,
        settings.churchAddress,
        settings.contactPhone,
        settings.contactEmail,
        settings.sundayServiceTime,
        settings.kioskOpenTime,
        settings.defaultCheckInMode,
        settings.absenceAlertThreshold,
        settings.birthdayAlertsEnabled ? 1 : 0,
        settings.defaultReportYear,
      ],
    ]
  );

  const families = getFamilies(members);
  await upsertRows(
    connection,
    'families',
    ['family_id', 'family_name', 'address'],
    ['family_id'],
    families.map((family) => [
      family.familyId,
      family.familyName,
      family.address,
    ])
  );

  const memberColumns = [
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
  ];
  await upsertRows(
    connection,
    'members',
    memberColumns,
    ['id'],
    members.map((member) => [
      member.id,
      member.qrCode,
      member.firstName,
      member.lastName,
      member.preferredName || null,
      member.sex || null,
      member.maritalStatus || null,
      member.familyId,
      member.familyName,
      member.householdRole || 'Head',
      requiredSqlDate(member.birthday),
      member.address,
      member.phone,
      member.email || null,
      member.emergencyContact || null,
      sqlDate(member.baptismDate),
      member.ministryInterests || null,
      member.status,
      member.inactiveReason || null,
      sqlDate(member.inactiveDate),
      member.inactiveNotes || null,
      member.membershipStatus,
      member.position,
      requiredSqlDate(member.serviceStartDate),
      sqlDate(member.serviceEndDate),
      member.replacedBy || null,
      requiredSqlDate(member.joinedDate),
    ])
  );

  const history = getMemberHistory(members);
  await upsertRows(
    connection,
    'member_service_history',
    ['id', 'member_id', 'position', 'start_date', 'end_date', 'replaced_by', 'notes'],
    ['id'],
    history.map((term) => [
      term.id,
      term.memberId,
      term.position,
      requiredSqlDate(term.startDate),
      sqlDate(term.endDate),
      term.replacedBy || null,
      term.notes || null,
    ])
  );

  await upsertRows(
    connection,
    'sunday_services',
    ['service_date', 'label', 'service_type', 'qr_token'],
    ['service_date'],
    services.map((service: SundayService) => [
      requiredSqlDate(service.date),
      service.label,
      service.serviceType,
      service.qrToken,
    ])
  );
  const sundayAttendance = services.flatMap((service) =>
    (service.presentMemberIds || [])
      .filter((memberId) => memberIds.has(memberId))
      .map((memberId) => [service.date, memberId] as [string, string])
  );
  await syncPairs(
    connection,
    'sunday_attendance',
    'service_date',
    'member_id',
    sundayAttendance,
    false
  );

  await upsertRows(
    connection,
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
    ['id'],
    groups.map((group: ChurchGroup) => [
      group.id,
      group.name,
      group.category,
      group.leaderId && memberIds.has(group.leaderId) ? group.leaderId : null,
      group.leaderName,
      group.meetingSchedule,
      group.location,
      group.description,
      requiredSqlDate(group.createdAt),
    ])
  );
  const groupMembers = groups.flatMap((group) =>
    (group.memberIds || [])
      .filter((memberId) => memberIds.has(memberId))
      .map((memberId) => [group.id, memberId] as [string, string])
  );
  await syncPairs(
    connection,
    'group_members',
    'group_id',
    'member_id',
    groupMembers
  );

  await upsertRows(
    connection,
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
    ['id'],
    events.map((event: ChurchEvent) => [
      event.id,
      event.title,
      event.category,
      requiredSqlDate(event.date),
      event.time || '9:00 AM',
      event.location,
      event.leadPerson,
      event.notes || null,
      event.budgetTarget ?? null,
      event.status || 'Upcoming',
      sqlDate(event.completedAt),
      event.completionNotes || null,
      event.actualAttendance ?? null,
      event.qrToken || null,
    ])
  );

  await upsertRows(
    connection,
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
    ['id'],
    tithes.map((tithe: TitheRecord) => [
      tithe.id,
      requiredSqlDate(tithe.sundayDate),
      tithe.memberId && memberIds.has(tithe.memberId) ? tithe.memberId : null,
      tithe.contributorName || null,
      tithe.familyName || null,
      tithe.category,
      tithe.amount,
      tithe.method,
      tithe.notes || null,
      sqlDateTime(tithe.recordedAt),
    ])
  );

  const eventTransactions = getEventRows<EventTransaction>(events, 'transactions');
  await upsertRows(
    connection,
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
    ['id'],
    eventTransactions.map((transaction) => [
      transaction.id,
      transaction.eventId,
      transaction.type,
      transaction.category,
      transaction.description,
      transaction.amount,
      transaction.method,
      requiredSqlDate(transaction.date),
      transaction.handledBy,
      transaction.linkedTitheId && titheIds.has(transaction.linkedTitheId)
        ? transaction.linkedTitheId
        : null,
      sqlDateTime(transaction.recordedAt),
    ])
  );

  const eventTasks = getEventRows<EventTask>(events, 'tasks');
  await upsertRows(
    connection,
    'event_tasks',
    ['id', 'event_id', 'title', 'assigned_to', 'due_date', 'completed'],
    ['id'],
    eventTasks.map((task) => [
      task.id,
      task.eventId,
      task.title,
      task.assignedTo,
      sqlDate(task.dueDate),
      task.completed ? 1 : 0,
    ])
  );

  await upsertRows(
    connection,
    'reminders',
    [
      'id',
      'type',
      'title',
      'message',
      'target_date',
      'member_id',
      'member_name',
      'is_read',
      'is_sent',
      'created_at',
      'channel',
      'recipient_contact',
      'reminded_at',
      'event_id',
    ],
    ['id'],
    reminders.map((reminder: ReminderItem) => [
      reminder.id,
      reminder.type,
      reminder.title,
      reminder.message,
      requiredSqlDate(reminder.targetDate),
      reminder.memberId && memberIds.has(reminder.memberId)
        ? reminder.memberId
        : null,
      reminder.memberName || null,
      reminder.read ? 1 : 0,
      reminder.sent ? 1 : 0,
      sqlDateTime(reminder.createdAt),
      reminder.channel || null,
      reminder.recipientContact || null,
      reminder.remindedAt ? sqlDateTime(reminder.remindedAt) : null,
      reminder.eventId && eventIds.has(reminder.eventId) ? reminder.eventId : null,
    ])
  );

  await syncPairs(
    connection,
    'event_attendance',
    'event_id',
    'member_id',
    events.flatMap((event) =>
      (event.presentMemberIds || [])
        .filter((memberId) => memberIds.has(memberId))
        .map((memberId) => [event.id, memberId] as [string, string])
    ),
    false
  );

  await pruneMissingIds(
    connection,
    'member_service_history',
    'id',
    history.map((term) => term.id)
  );
  await pruneMissingIds(
    connection,
    'event_transactions',
    'id',
    eventTransactions.map((transaction) => transaction.id)
  );
  await pruneMissingIds(
    connection,
    'event_tasks',
    'id',
    eventTasks.map((task) => task.id)
  );
  await pruneMissingIds(
    connection,
    'reminders',
    'id',
    reminders.map((reminder) => reminder.id)
  );
  await pruneMissingIds(
    connection,
    'tithe_records',
    'id',
    tithes.map((tithe) => tithe.id)
  );
  await pruneMissingIds(
    connection,
    'church_events',
    'id',
    Array.from(eventIds)
  );
  await pruneMissingIds(
    connection,
    'sunday_services',
    'service_date',
    Array.from(serviceIds)
  );
  await pruneMissingIds(
    connection,
    'church_groups',
    'id',
    Array.from(groupIds)
  );
  await pruneMissingIds(
    connection,
    'members',
    'id',
    Array.from(memberIds)
  );
  await pruneMissingIds(
    connection,
    'families',
    'family_id',
    families.map((family) => family.familyId)
  );

  if (adminCredential) {
    await upsertRows(
      connection,
      'admin_users',
      ['username', 'admin_name', 'password_hash', 'salt', 'is_active'],
      ['username'],
      [[
        adminCredential.username,
        adminCredential.adminName,
        adminCredential.passwordHash,
        adminCredential.salt,
        1,
      ]]
    );
  }
}

export async function loadChurchDatabase(): Promise<DatabaseLoadResult> {
  await ensureSchemaCompatibility();
  const connection = await getPool().getConnection();
  try {
    const [counts] = await connection.query<DbRow[]>(
      `SELECT
        (SELECT COUNT(*) FROM church_settings) +
        (SELECT COUNT(*) FROM families) +
        (SELECT COUNT(*) FROM members) +
        (SELECT COUNT(*) FROM member_service_history) +
        (SELECT COUNT(*) FROM sunday_services) +
        (SELECT COUNT(*) FROM sunday_attendance) +
        (SELECT COUNT(*) FROM church_groups) +
        (SELECT COUNT(*) FROM group_members) +
        (SELECT COUNT(*) FROM church_events) +
        (SELECT COUNT(*) FROM event_attendance) +
        (SELECT COUNT(*) FROM tithe_records) +
        (SELECT COUNT(*) FROM event_transactions) +
        (SELECT COUNT(*) FROM event_tasks) +
        (SELECT COUNT(*) FROM reminders) AS row_count`
    );
    const hasData = Number(counts[0]?.row_count || 0) > 0;
    if (!hasData) return { hasData: false };

    const [settingsRows] = await connection.query<DbRow[]>(
      'SELECT * FROM church_settings WHERE id = 1 LIMIT 1'
    );
    const [memberRows] = await connection.query<DbRow[]>(
      'SELECT * FROM members ORDER BY last_name, first_name'
    );
    const [historyRows] = await connection.query<DbRow[]>(
      'SELECT * FROM member_service_history ORDER BY start_date'
    );
    const [serviceRows] = await connection.query<DbRow[]>(
      'SELECT * FROM sunday_services ORDER BY service_date DESC'
    );
    const [sundayAttendanceRows] = await connection.query<DbRow[]>(
      'SELECT service_date, member_id FROM sunday_attendance'
    );
    const [groupRows] = await connection.query<DbRow[]>(
      'SELECT * FROM church_groups ORDER BY name'
    );
    const [groupMemberRows] = await connection.query<DbRow[]>(
      'SELECT group_id, member_id FROM group_members'
    );
    const [eventRows] = await connection.query<DbRow[]>(
      'SELECT * FROM church_events ORDER BY event_date DESC'
    );
    const [eventAttendanceRows] = await connection.query<DbRow[]>(
      'SELECT event_id, member_id FROM event_attendance'
    );
    const [titheRows] = await connection.query<DbRow[]>(
      'SELECT * FROM tithe_records ORDER BY sunday_date DESC, recorded_at DESC'
    );
    const [transactionRows] = await connection.query<DbRow[]>(
      'SELECT * FROM event_transactions ORDER BY tx_date DESC'
    );
    const [taskRows] = await connection.query<DbRow[]>(
      'SELECT * FROM event_tasks'
    );
    const [reminderRows] = await connection.query<DbRow[]>(
      'SELECT * FROM reminders ORDER BY target_date DESC, created_at DESC'
    );

    const historyByMember = new Map<string, ServiceTerm[]>();
    for (const row of historyRows) {
      const memberId = stringValue(row.member_id);
      const history = historyByMember.get(memberId) || [];
      history.push({
        id: stringValue(row.id),
        position: stringValue(row.position) as ServiceTerm['position'],
        startDate: dateValue(row.start_date),
        endDate: optionalString(row.end_date)
          ? dateValue(row.end_date)
          : undefined,
        replacedBy: optionalString(row.replaced_by),
        notes: optionalString(row.notes),
      });
      historyByMember.set(memberId, history);
    }

    const members: Member[] = memberRows.map((row) => ({
      id: stringValue(row.id),
      qrCode: stringValue(row.qr_code),
      firstName: stringValue(row.first_name),
      lastName: stringValue(row.last_name),
      preferredName: optionalString(row.preferred_name),
      sex: optionalString(row.sex) as Member['sex'],
      maritalStatus: optionalString(row.marital_status) as Member['maritalStatus'],
      familyId: stringValue(row.family_id),
      familyName: stringValue(row.family_name),
      householdRole: stringValue(row.household_role, 'Head') as Member['householdRole'],
      birthday: dateValue(row.birthday),
      address: stringValue(row.address),
      phone: stringValue(row.phone),
      email: optionalString(row.email),
      emergencyContact: optionalString(row.emergency_contact),
      baptismDate: optionalString(row.baptism_date)
        ? dateValue(row.baptism_date)
        : undefined,
      ministryInterests: optionalString(row.ministry_interests),
      status: stringValue(row.status, 'Active') as Member['status'],
      inactiveReason: optionalString(row.inactive_reason) as Member['inactiveReason'],
      inactiveDate: optionalString(row.inactive_date)
        ? dateValue(row.inactive_date)
        : undefined,
      inactiveNotes: optionalString(row.inactive_notes),
      membershipStatus: stringValue(
        row.membership_status,
        'Baptized Member'
      ) as Member['membershipStatus'],
      position: stringValue(
        row.position,
        'Congregation Member'
      ) as Member['position'],
      serviceStartDate: dateValue(row.service_start_date),
      serviceEndDate: optionalString(row.service_end_date)
        ? dateValue(row.service_end_date)
        : undefined,
      replacedBy: optionalString(row.replaced_by),
      joinedDate: dateValue(row.joined_date),
      serviceHistory: historyByMember.get(stringValue(row.id)) || [],
    }));

    const sundayAttendance = new Map<string, string[]>();
    for (const row of sundayAttendanceRows) {
      const date = dateValue(row.service_date);
      const ids = sundayAttendance.get(date) || [];
      ids.push(stringValue(row.member_id));
      sundayAttendance.set(date, ids);
    }
    const services: SundayService[] = serviceRows.map((row) => {
      const date = dateValue(row.service_date);
      return {
        date,
        label: stringValue(row.label),
        serviceType: stringValue(
          row.service_type
        ) as SundayService['serviceType'],
        qrToken: stringValue(row.qr_token),
        presentMemberIds: sundayAttendance.get(date) || [],
      };
    });

    const groupMembers = new Map<string, string[]>();
    for (const row of groupMemberRows) {
      const id = stringValue(row.group_id);
      const ids = groupMembers.get(id) || [];
      ids.push(stringValue(row.member_id));
      groupMembers.set(id, ids);
    }
    const groups: ChurchGroup[] = groupRows.map((row) => ({
      id: stringValue(row.id),
      name: stringValue(row.name),
      category: stringValue(row.category) as ChurchGroup['category'],
      leaderId: optionalString(row.leader_id),
      leaderName: stringValue(row.leader_name),
      meetingSchedule: stringValue(row.meeting_schedule),
      location: stringValue(row.location),
      description: stringValue(row.description),
      memberIds: groupMembers.get(stringValue(row.id)) || [],
      createdAt: dateValue(row.created_at),
    }));

    const eventAttendance = new Map<string, string[]>();
    for (const row of eventAttendanceRows) {
      const id = stringValue(row.event_id);
      const ids = eventAttendance.get(id) || [];
      ids.push(stringValue(row.member_id));
      eventAttendance.set(id, ids);
    }
    const transactionsByEvent = new Map<string, EventTransaction[]>();
    for (const row of transactionRows) {
      const eventId = stringValue(row.event_id);
      const transactions = transactionsByEvent.get(eventId) || [];
      transactions.push({
        id: stringValue(row.id),
        type: stringValue(row.tx_type) as EventTransaction['type'],
        category: stringValue(row.category),
        description: stringValue(row.description),
        amount: Number(row.amount || 0),
        method: stringValue(row.method) as EventTransaction['method'],
        date: dateValue(row.tx_date),
        handledBy: stringValue(row.handled_by),
        linkedTitheId: optionalString(row.linked_tithe_id),
        recordedAt: dateTimeValue(row.recorded_at),
      });
      transactionsByEvent.set(eventId, transactions);
    }
    const tasksByEvent = new Map<string, EventTask[]>();
    for (const row of taskRows) {
      const eventId = stringValue(row.event_id);
      const tasks = tasksByEvent.get(eventId) || [];
      tasks.push({
        id: stringValue(row.id),
        title: stringValue(row.title),
        assignedTo: stringValue(row.assigned_to),
        dueDate: optionalString(row.due_date)
          ? dateValue(row.due_date)
          : undefined,
        completed: Boolean(row.completed),
      });
      tasksByEvent.set(eventId, tasks);
    }
    const events: ChurchEvent[] = eventRows.map((row) => {
      const id = stringValue(row.id);
      return {
        id,
        title: stringValue(row.title),
        category: stringValue(row.category) as ChurchEvent['category'],
        date: dateValue(row.event_date),
        time: stringValue(row.event_time),
        location: stringValue(row.location),
        leadPerson: stringValue(row.lead_person),
        notes: optionalString(row.notes),
        budgetTarget:
          row.budget_target === null || row.budget_target === undefined
            ? undefined
            : Number(row.budget_target),
        status: stringValue(row.status, 'Upcoming') as ChurchEvent['status'],
        completedAt: optionalString(row.completed_at)
          ? dateValue(row.completed_at)
          : undefined,
        completionNotes: optionalString(row.completion_notes),
        actualAttendance:
          row.actual_attendance === null || row.actual_attendance === undefined
            ? undefined
            : Number(row.actual_attendance),
        qrToken: optionalString(row.qr_token),
        presentMemberIds: eventAttendance.get(id) || [],
        transactions: transactionsByEvent.get(id) || [],
        tasks: tasksByEvent.get(id) || [],
      };
    });

    const tithes: TitheRecord[] = titheRows.map((row) => ({
      id: stringValue(row.id),
      sundayDate: dateValue(row.sunday_date),
      memberId: optionalString(row.member_id),
      contributorName: optionalString(row.contributor_name),
      familyName: optionalString(row.family_name),
      category: stringValue(row.category),
      amount: Number(row.amount || 0),
      method: stringValue(row.method) as TitheRecord['method'],
      notes: optionalString(row.notes),
      recordedAt: dateTimeValue(row.recorded_at),
    }));

    const reminders: ReminderItem[] = reminderRows.map((row) => ({
      id: stringValue(row.id),
      type: stringValue(row.type) as ReminderItem['type'],
      title: stringValue(row.title),
      message: stringValue(row.message),
      targetDate: dateValue(row.target_date),
      memberId: optionalString(row.member_id),
      memberName: optionalString(row.member_name),
      eventId: optionalString(row.event_id),
      channel: optionalString(row.channel) as ReminderItem['channel'],
      recipientContact: optionalString(row.recipient_contact),
      remindedAt: optionalString(row.reminded_at)
        ? dateTimeValue(row.reminded_at)
        : undefined,
      read: Boolean(row.is_read),
      sent: Boolean(row.is_sent),
      createdAt: dateTimeValue(row.created_at),
    }));

    let settings: ChurchSettings | undefined;
    const setting = settingsRows[0];
    if (setting) {
      settings = {
        churchName: stringValue(setting.church_name),
        denomination: optionalString(setting.denomination),
        facebookPage: optionalString(setting.facebook_page),
        adminLabel: stringValue(setting.admin_label),
        leadPastor: stringValue(setting.lead_pastor),
        churchAddress: stringValue(setting.church_address),
        contactPhone: stringValue(setting.contact_phone),
        contactEmail: stringValue(setting.contact_email),
        sundayServiceTime: stringValue(setting.sunday_service_time),
        kioskOpenTime: stringValue(setting.kiosk_open_time),
        defaultCheckInMode: stringValue(
          setting.default_check_in_mode,
          'qr'
        ) as ChurchSettings['defaultCheckInMode'],
        absenceAlertThreshold: Number(setting.absence_alert_threshold || 2),
        birthdayAlertsEnabled: Boolean(setting.birthday_alerts_enabled),
        defaultReportYear: Number(setting.default_report_year || 2026),
      };
    }

    return {
      hasData: true,
      snapshot: {
        members,
        services,
        tithes,
        reminders,
        groups,
        events,
        ...(settings ? { settings } : {}),
      },
    };
  } finally {
    connection.release();
  }
}

export async function saveChurchDatabase(
  snapshot: ChurchDatabaseSnapshot,
  adminCredential?: AdminCredentialRecord | null
): Promise<void> {
  await ensureSchemaCompatibility();
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    await saveSnapshotWithConnection(connection, snapshot, adminCredential);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function updateCheckInAttendance(
  kind: 'sunday' | 'event',
  sessionKey: string,
  memberIds: string[],
  markPresent: boolean
): Promise<void> {
  if (memberIds.length === 0) return;
  await ensureSchemaCompatibility();
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const table = kind === 'sunday' ? 'sunday_attendance' : 'event_attendance';
    const sessionColumn = kind === 'sunday' ? 'service_date' : 'event_id';
    if (markPresent) {
      const rows = memberIds.map((memberId) => [sessionKey, memberId]);
      await insertRowsIgnore(connection, table, [sessionColumn, 'member_id'], rows);
    } else {
      for (let offset = 0; offset < memberIds.length; offset += 500) {
        const batch = memberIds.slice(offset, offset + 500);
        await connection.execute(
          `DELETE FROM \`${table}\`
           WHERE \`${sessionColumn}\` = ?
             AND member_id IN (${batch.map(() => '?').join(', ')})`,
          [sessionKey, ...batch]
        );
      }
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function updateSessionQrToken(
  kind: 'sunday' | 'event',
  sessionKey: string,
  token: string
): Promise<boolean> {
  await ensureSchemaCompatibility();
  const [result] = await getPool().execute<ResultSetHeader>(
    kind === 'sunday'
      ? 'UPDATE sunday_services SET qr_token = ? WHERE service_date = ?'
      : 'UPDATE church_events SET qr_token = ? WHERE id = ?',
    [token, sessionKey]
  );
  if (result.affectedRows > 0 || result.changedRows > 0) return true;
  const [rows] = await getPool().query<DbRow[]>(
    kind === 'sunday'
      ? 'SELECT service_date FROM sunday_services WHERE service_date = ? LIMIT 1'
      : 'SELECT id FROM church_events WHERE id = ? LIMIT 1',
    [sessionKey]
  );
  return rows.length > 0;
}
