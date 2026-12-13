import {
  ChurchEvent,
  ChurchGroup,
  ChurchPosition,
  ChurchSettings,
  GroupCategory,
  InactiveReason,
  Member,
  MembershipClassification,
  ReminderItem,
  ServiceTerm,
  SundayService,
  TitheCategory,
  TitheRecord,
} from '../types/church';
import { getAllSundaysBetween, getMembersWithConsecutiveAbsences } from '../utils/churchHelpers';
import { getEventQrToken, getSundayQrToken } from '../utils/qrTokens';

export const REFERENCE_TODAY = '2026-12-11';
export const LATEST_COMPLETED_SUNDAY = '2026-12-06';

export const DEFAULT_SETTINGS: ChurchSettings = {
  churchName: 'Mount Zion Christian Alliance Fellowship',
  denomination: 'Christian and Missionary Alliance Churches of the Philippines',
  facebookPage: 'facebook.com/MZCAF',
  adminLabel: 'MZCAF Church Office',
  leadPastor: 'Pastor Ricardo Pangilinan',
  churchAddress: 'BLISS Site, Lenienza, Pagadian City, 7016 Zamboanga del Sur',
  contactPhone: '0917-555-0192',
  contactEmail: 'mt.zioncaf@gmail.com',
  sundayServiceTime: '9:00 AM',
  kioskOpenTime: '8:30 AM',
  defaultCheckInMode: 'qr',
  absenceAlertThreshold: 2,
  birthdayAlertsEnabled: true,
  defaultReportYear: 2026,
};

function createRng(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST_NAMES_MALE = [
  'Mateo', 'Gabriel', 'Juan', 'Rafael', 'Miguel', 'Jose', 'Carlo', 'Angelo',
  'Daniel', 'Joshua', 'Mark', 'Christian', 'John Paul', 'Francis', 'Emmanuel',
  'David', 'Samuel', 'Nathaniel', 'Jericho', 'Paolo', 'Lorenzo', 'Ramon',
  'Eduardo', 'Roberto', 'Ernesto', 'Benjamin', 'Timothy', 'Caleb', 'Noah',
  'Elijah', 'Isaiah', 'Aaron', 'Adrian', 'Patrick', 'Kevin', 'Vincent',
];

const FIRST_NAMES_FEMALE = [
  'Maria', 'Grace', 'Hannah', 'Sophia', 'Esther', 'Ruth', 'Sarah', 'Rebecca',
  'Abigail', 'Joy', 'Faith', 'Hope', 'Charity', 'Angela', 'Camille', 'Beatrice',
  'Clarissa', 'Patricia', 'Lourdes', 'Teresita', 'Rosario', 'Marisol', 'Elena',
  'Kristine', 'Jasmine', 'Bianca', 'Nicole', 'Andrea', 'Miriam', 'Naomi',
  'Lydia', 'Priscilla', 'Phoebe', 'Rachel', 'Leah', 'Victoria',
];

const LAST_NAMES = [
  'Dela Cruz', 'Santos', 'Reyes', 'Mendoza', 'Bautista', 'Pangilinan', 'Dizon',
  'Macapagal', 'Navarro', 'Morales', 'Gonzales', 'Villanueva', 'Aquino',
  'Pineda', 'David', 'Laxamana', 'Guevarra', 'Manalo', 'Tolentino', 'Serrano',
  'Castillo', 'Mercado', 'Ocampo', 'Garcia', 'Flores', 'Rivera', 'Ramos',
  'Castro', 'Santiago', 'Salazar', 'Soriano', 'Torres', 'Valdez', 'Alvarez',
  'Fernandez', 'Francisco', 'De Leon', 'Magno', 'Cunanan', 'Mallari',
  'Balingit', 'Quiambao', 'Yabut', 'Manalang', 'Sicat', 'Bondoc', 'Layson',
  'Capati', 'Tuazon', 'Manabat', 'Paras', 'Nucum', 'Timbol', 'Lising',
  'Calma', 'Guiao', 'Cayanan', 'Simpao', 'Dabu', 'Gamboa',
];

const BARANGAYS = [
  'BLISS Site, Lenienza, Pagadian City',
  'Brgy. Lenienza, Pagadian City',
  'Brgy. Santiago, Pagadian City',
  'Brgy. San Jose, Pagadian City',
  'Brgy. Sta. Lucia, Pagadian City',
  'Brgy. Kawit, Pagadian City',
  'Brgy. Balangasan, Pagadian City',
  'Brgy. Tuburan, Pagadian City',
  'Brgy. Tiguma, Pagadian City',
  'Brgy. Dao, Pagadian City',
  'Brgy. Dumagoc, Pagadian City',
  'Brgy. Gatas, Pagadian City',
  'Brgy. San Pedro, Pagadian City',
  'Brgy. Napolan, Pagadian City',
];

const STREETS = [
  'Rizal Ave', 'Mabini St', 'F.S. Pajares Ave', 'J.P. Rizal St', 'Bonifacio St',
  'Acacia Rd', 'Roxas St', 'Quezon Ave', 'Sampaguita St', 'Narra St',
  'San Isidro St', 'Sta. Lucia Rd', 'Molave St', 'Jamisola St',
];

export interface InitialDatabase {
  members: Member[];
  services: SundayService[];
  tithes: TitheRecord[];
  reminders: ReminderItem[];
  groups: ChurchGroup[];
  events: ChurchEvent[];
  settings: ChurchSettings;
}

export function buildSeedDatabase(): InitialDatabase {
  const rng = createRng(20261201);
  const members: Member[] = [];

  // Leadership roster first (realistic Pastors, Elders, Deacons, Ministry Heads with full tenure & replacements)
  const leadershipProfiles: Array<{
    firstName: string;
    lastName: string;
    position: ChurchPosition;
    startDate: string;
    endDate?: string;
    replacedBy?: string;
    history?: ServiceTerm[];
    birthday: string;
    familyName: string;
  }> = [
    {
      firstName: 'Pastor Ricardo',
      lastName: 'Pangilinan',
      position: 'Senior Pastor',
      startDate: '2016-04-10',
      history: [
        {
          id: 'TERM-P1-A',
          position: 'Associate Pastor',
          startDate: '2012-01-08',
          endDate: '2016-04-09',
          replacedBy: 'Pastor Nathaniel Dizon',
          notes: 'Installed as Senior Pastor upon Ptr. Navarro retirement',
        },
        {
          id: 'TERM-P1-B',
          position: 'Senior Pastor',
          startDate: '2016-04-10',
          notes: 'Current Senior Pastor',
        },
      ],
      birthday: '1972-11-18',
      familyName: 'Pangilinan Family',
    },
    {
      firstName: 'Pastor Mateo',
      lastName: 'Navarro',
      position: 'Senior Pastor',
      startDate: '2008-03-01',
      endDate: '2016-04-09',
      replacedBy: 'Pastor Ricardo Pangilinan',
      history: [
        {
          id: 'TERM-P0-A',
          position: 'Senior Pastor',
          startDate: '2008-03-01',
          endDate: '2016-04-09',
          replacedBy: 'Pastor Ricardo Pangilinan',
          notes: 'Completed 8-year pastoral tenure; transitioned to Elder Emeritus',
        },
      ],
      birthday: '1954-06-12',
      familyName: 'Navarro Family',
    },
    {
      firstName: 'Pastor Nathaniel',
      lastName: 'Dizon',
      position: 'Associate Pastor',
      startDate: '2020-01-12',
      history: [
        {
          id: 'TERM-P2-A',
          position: 'Youth Leader',
          startDate: '2016-06-05',
          endDate: '2019-12-29',
          replacedBy: 'Joshua Bautista',
        },
        {
          id: 'TERM-P2-B',
          position: 'Associate Pastor',
          startDate: '2020-01-12',
        },
      ],
      birthday: '1985-11-20',
      familyName: 'Dizon Family',
    },
    {
      firstName: 'Pastor Emmanuel',
      lastName: 'Santos',
      position: 'Associate Pastor',
      startDate: '2022-06-05',
      birthday: '1988-03-14',
      familyName: 'Santos Family',
    },
    {
      firstName: 'Ramon',
      lastName: 'Laxamana',
      position: 'Elder',
      startDate: '2018-02-01',
      birthday: '1965-11-16',
      familyName: 'Laxamana Family',
    },
    {
      firstName: 'Ernesto',
      lastName: 'Macapagal',
      position: 'Elder',
      startDate: '2015-05-03',
      endDate: '2024-08-18',
      replacedBy: 'Deacon Roberto Aquino',
      history: [
        {
          id: 'TERM-E2-A',
          position: 'Elder',
          startDate: '2015-05-03',
          endDate: '2024-08-18',
          replacedBy: 'Deacon Roberto Aquino',
          notes: 'Served full 9-year council term',
        },
      ],
      birthday: '1968-07-22',
      familyName: 'Macapagal Family',
    },
    {
      firstName: 'Grace',
      lastName: 'Dela Cruz',
      position: 'Worship Leader',
      startDate: '2021-03-07',
      birthday: '1994-11-19',
      familyName: 'Dela Cruz Family',
    },
    {
      firstName: 'Clarissa',
      lastName: 'Mendoza',
      position: 'Sunday School Teacher',
      startDate: '2019-11-10',
      birthday: '1990-12-04',
      familyName: 'Mendoza Family',
    },
    {
      firstName: 'Joshua',
      lastName: 'Bautista',
      position: 'Youth Leader',
      startDate: '2023-01-15',
      birthday: '1999-11-21',
      familyName: 'Bautista Family',
    },
  ];

  let memberCounter = 1;
  let familyCounter = 1;

  const makeMemberId = (idx: number) => `MEM-${String(idx).padStart(4, '0')}`;
  const makeQrCode = (idx: number) => `SL-${String(idx).padStart(4, '0')}`;
  const makePhone = () =>
    `09${Math.floor(17 + rng() * 82)}-${String(Math.floor(100 + rng() * 899))}-${String(
      Math.floor(1000 + rng() * 8999)
    )}`;

  // Create ~185 families to reach 724 members total
  const targetTotalMembers = 724;

  // Build seed families around leadership + general congregation
  while (members.length < targetTotalMembers) {
    const famIdx = familyCounter++;
    const leaderPreset =
      famIdx <= leadershipProfiles.length ? leadershipProfiles[famIdx - 1] : null;

    const baseLastName = leaderPreset
      ? leaderPreset.lastName
      : LAST_NAMES[(famIdx - 1) % LAST_NAMES.length];

    // Add suffix tag if same surname repeats across distinct households
    const surnameRepeats = Math.floor((famIdx - 1) / LAST_NAMES.length);
    const householdLabel =
      surnameRepeats === 0
        ? `${baseLastName} Family`
        : `${baseLastName} Family (${String.fromCharCode(65 + surnameRepeats)})`;

    const familyId = `FAM-${String(famIdx).padStart(3, '0')}`;
    const address = `${Math.floor(12 + rng() * 480)} ${
      STREETS[Math.floor(rng() * STREETS.length)]
    }, ${BARANGAYS[Math.floor(rng() * BARANGAYS.length)]}`;

    const remaining = targetTotalMembers - members.length;
    const rawFamSize = famIdx <= 140 ? Math.floor(2 + rng() * 4.2) : Math.floor(1 + rng() * 3);
    const famSize = Math.min(remaining, Math.max(1, rawFamSize));

    for (let k = 0; k < famSize; k++) {
      const idNum = memberCounter++;
      const isHead = k === 0;
      const isFemale = isHead && leaderPreset
        ? ['Grace', 'Clarissa'].includes(leaderPreset.firstName)
        : k === 1
        ? true
        : rng() > 0.48;

      const firstName =
        isHead && leaderPreset
          ? leaderPreset.firstName
          : isFemale
          ? FIRST_NAMES_FEMALE[Math.floor(rng() * FIRST_NAMES_FEMALE.length)]
          : FIRST_NAMES_MALE[Math.floor(rng() * FIRST_NAMES_MALE.length)];

      const role: Member['householdRole'] =
        famSize === 1
          ? 'Individual'
          : k === 0
          ? 'Head'
          : k === 1
          ? 'Spouse'
          : k <= 4
          ? 'Child'
          : 'Relative';

      // Birthday distribution (include some Nov/Dec birthdays & current week birthdays)
      const birthYear =
        role === 'Child'
          ? Math.floor(2005 + rng() * 16)
          : role === 'Relative'
          ? Math.floor(1948 + rng() * 35)
          : Math.floor(1962 + rng() * 38);

      let bMonth = Math.floor(1 + rng() * 12);
      let bDay = Math.floor(1 + rng() * 28);
      if (idNum % 28 === 0) {
        // Ensure a healthy batch of December birthdays including current week (Dec 6-12)
        bMonth = 12;
        bDay = 6 + (idNum % 7);
      } else if (idNum % 23 === 0) {
        bMonth = 11;
        bDay = 1 + (idNum % 28);
      }

      const birthday =
        isHead && leaderPreset
          ? leaderPreset.birthday
          : `${birthYear}-${String(bMonth).padStart(2, '0')}-${String(bDay).padStart(2, '0')}`;

      // Active vs Inactive (~32 inactive members split between Deceased/Patay and Transferred/Ning Transfer)
      let status: Member['status'] = 'Active';
      let inactiveReason: InactiveReason | undefined;
      let inactiveDate: string | undefined;
      let inactiveNotes: string | undefined;

      if (!leaderPreset && idNum > 20 && idNum % 22 === 0) {
        status = 'Inactive';
        if (idNum % 44 === 0) {
          inactiveReason = 'Deceased';
          inactiveDate = `2026-${String(Math.floor(1 + rng() * 10)).padStart(2, '0')}-${String(
            Math.floor(1 + rng() * 25)
          ).padStart(2, '0')}`;
          inactiveNotes = 'Deceased (Patay) — Memorial service held at sanctuary.';
        } else {
          inactiveReason = 'Transferred';
          inactiveDate = `2026-${String(Math.floor(1 + rng() * 10)).padStart(2, '0')}-${String(
            Math.floor(1 + rng() * 25)
          ).padStart(2, '0')}`;
          inactiveNotes = 'Transferred (Ning Transfer) — Relocated to another fellowship.';
        }
      }

      // Membership status
      let membershipStatus: MembershipClassification = 'Baptized Member';
      if (role === 'Child' && birthYear >= 2013) {
        membershipStatus = 'Sunday School';
      } else if (role === 'Child' || birthYear >= 2001) {
        membershipStatus = 'Youth / Young Adult';
      } else if (rng() > 0.88) {
        membershipStatus = 'Newcomer';
      } else if (rng() > 0.72) {
        membershipStatus = 'Regular Attendee';
      }

      // Position & duration (including end date / replacedBy when term ended)
      let position: ChurchPosition = 'Congregation Member';
      let serviceStartDate = `${Math.floor(2017 + rng() * 8)}-${String(
        Math.floor(1 + rng() * 12)
      ).padStart(2, '0')}-01`;
      let serviceEndDate: string | undefined;
      let replacedBy: string | undefined;
      let serviceHistory: ServiceTerm[] | undefined;

      if (isHead && leaderPreset) {
        position = leaderPreset.position;
        serviceStartDate = leaderPreset.startDate;
        serviceEndDate = leaderPreset.endDate;
        replacedBy = leaderPreset.replacedBy;
        serviceHistory = leaderPreset.history;
      } else if (status === 'Active' && idNum % 19 === 0) {
        position = 'Deacon';
      } else if (status === 'Active' && idNum % 23 === 0) {
        position = 'Deaconess';
      } else if (status === 'Active' && idNum % 17 === 0) {
        position = 'Choir Member';
      } else if (status === 'Active' && idNum % 21 === 0) {
        position = 'Usher';
      } else if (status === 'Active' && idNum % 29 === 0) {
        position = 'Media & Tech';
      } else if (status === 'Active' && idNum % 31 === 0) {
        position = 'Sunday School Teacher';
      }

      const joinedYear = Math.min(2025, Math.max(2008, Number(serviceStartDate.slice(0, 4))));
      let joinedDate = `${joinedYear}-${serviceStartDate.slice(5)}`;
      if (!leaderPreset && status === 'Active' && idNum >= 705) {
        const recentDay = 1 + ((idNum - 705) % 9);
        const recentMonth = idNum >= 714 ? '12' : '11';
        joinedDate = `2026-${recentMonth}-${String(recentDay).padStart(2, '0')}`;
      }

      const sex: Member['sex'] = isFemale ? 'Female' : 'Male';
      const maritalStatus: Member['maritalStatus'] =
        role === 'Head' || role === 'Spouse'
          ? famSize >= 2
            ? 'Married'
            : 'Single'
          : role === 'Relative' && birthYear < 1965
          ? 'Widowed'
          : 'Single';

      const ministryInterests =
        position === 'Worship Leader' || position === 'Choir Member'
          ? 'Worship & Music Ministry'
          : position === 'Sunday School Teacher'
          ? 'Children & Sunday School'
          : position === 'Youth Leader'
          ? 'Youth & Campus Outreach'
          : position === 'Usher'
          ? 'Ushering & Hospitality'
          : position === 'Media & Tech'
          ? 'Media & Tech Production'
          : position === 'Deacon' || position === 'Deaconess'
          ? 'Care Group & Visitation'
          : membershipStatus === 'Newcomer'
          ? 'Membership & Discipleship Class'
          : undefined;

      const baptismDate =
        membershipStatus === 'Baptized Member'
          ? joinedDate
          : undefined;

      members.push({
        id: makeMemberId(idNum),
        qrCode: makeQrCode(idNum),
        firstName,
        lastName: baseLastName,
        sex,
        maritalStatus,
        familyId,
        familyName: householdLabel,
        householdRole: role,
        birthday,
        address,
        phone: makePhone(),
        email:
          k === 0
            ? `${firstName.toLowerCase().replace(/[^a-z]/g, '')}.${baseLastName
                .toLowerCase()
                .replace(/[^a-z]/g, '')}@example.org`
            : undefined,
        emergencyContact:
          k === 0
            ? `${householdLabel} Contact · ${makePhone()}`
            : undefined,
        baptismDate,
        ministryInterests,
        status,
        inactiveReason,
        inactiveDate,
        inactiveNotes,
        membershipStatus,
        position,
        serviceStartDate,
        serviceEndDate,
        replacedBy,
        serviceHistory,
        joinedDate,
      });
    }
  }

  // Generate all Sundays across 2025 and 2026
  const allSundays = getAllSundaysBetween(2025, 2026);
  const services: SundayService[] = [];
  const tithes: TitheRecord[] = [];
  let titheCounter = 1;

  // Deterministic set of members who will have 2, 3, or 4 consecutive absences ending Dec 6, 2026
  const activeMembers = members.filter((m) => m.status === 'Active');
  const absentStreakTargets = new Map<string, number>();
  activeMembers.forEach((m, idx) => {
    // Skip pastors/elders so leadership is steady, pick ~22 regular/youth members
    if (idx > 12 && idx % 31 === 0) {
      const streak = idx % 93 === 0 ? 4 : idx % 62 === 0 ? 3 : 2;
      absentStreakTargets.set(m.id, streak);
    }
  });

  const completedSundays = allSundays.filter((d) => d <= LATEST_COMPLETED_SUNDAY);
  const totalCompleted = completedSundays.length;

  allSundays.forEach((date) => {
    const isCompleted = date <= LATEST_COMPLETED_SUNDAY;
    const completedIdx = completedSundays.indexOf(date);
    const sundaysFromLatest = isCompleted ? totalCompleted - 1 - completedIdx : -1;

    const monthNum = Number(date.slice(5, 7));
    const dayNum = Number(date.slice(8, 10));
    const serviceType: SundayService['serviceType'] =
      dayNum <= 7
        ? 'Communion Sunday'
        : monthNum === 11 && dayNum >= 22
        ? 'Thanksgiving Sunday'
        : 'Main Sunday Worship';

    const presentMemberIds: string[] = [];

    if (isCompleted) {
      // Base attendance rate ~78% to 88% with slight seasonal variation
      const seasonalBoost = monthNum === 12 || monthNum === 4 ? 0.06 : 0;
      const baseRate = 0.8 + seasonalBoost + (rng() - 0.5) * 0.05;

      for (const member of members) {
        if (member.status === 'Inactive' && member.inactiveDate && date >= member.inactiveDate) {
          continue;
        }
        if (member.joinedDate > date) continue;

        const targetStreak = absentStreakTargets.get(member.id);
        if (targetStreak !== undefined && sundaysFromLatest >= 0) {
          if (sundaysFromLatest < targetStreak) {
            // Absent on these recent consecutive Sundays
            continue;
          }
          if (sundaysFromLatest === targetStreak) {
            // Present right before the streak started
            presentMemberIds.push(member.id);
            continue;
          }
        }

        const isLeader = member.position !== 'Congregation Member';
        const threshold = isLeader ? 0.94 : baseRate;
        if (rng() < threshold) {
          presentMemberIds.push(member.id);
        }
      }

      // Generate whole-congregation weekly giving records by giving type (no individual contributors)
      const givingPresets: Array<{
        category: TitheCategory;
        min: number;
        max: number;
        note: string;
        optional?: boolean;
      }> = [
        {
          category: 'Tithes',
          min: 18000,
          max: 36000,
          note: 'Consolidated Sunday tithes count',
        },
        {
          category: 'Love Offering',
          min: 4500,
          max: 11000,
          note: 'General Sunday love offering',
        },
        {
          category: 'Mission Offering',
          min: 3000,
          max: 8500,
          note: 'Local & outreach missions collection',
        },
        {
          category: 'Building Fund',
          min: 5000,
          max: 15000,
          note: 'Sanctuary & facility stewardship fund',
        },
        {
          category: 'Thanksgiving',
          min: 2000,
          max: 7500,
          note: 'Congregation thanksgiving offering',
          optional: true,
        },
      ];
      const methods: TitheRecord['method'][] = ['Cash', 'GCash / Bank', 'Check'];

      givingPresets.forEach((preset, pIdx) => {
        if (preset.optional && rng() < 0.35 && monthNum !== 11) return;
        const rawAmount =
          preset.min + rng() * (preset.max - preset.min);
        const roundedAmount = Math.round(rawAmount / 100) * 100;
        const method =
          pIdx === 0 && rng() > 0.4
            ? 'Cash'
            : methods[Math.floor(rng() * methods.length)];

        tithes.push({
          id: `GIV-${String(titheCounter++).padStart(5, '0')}`,
          sundayDate: date,
          category: preset.category,
          amount: roundedAmount,
          method,
          notes: preset.note,
          recordedAt: `${date}T12:15:00`,
        });
      });
    }

    services.push({
      date,
      label: `Sunday Worship · ${date}`,
      serviceType,
      qrToken: getSundayQrToken({ date, qrToken: '' }),
      presentMemberIds,
    });
  });

  // Build smart reminders & notifications based on real consecutive absences & birthdays
  const absenceAlerts = getMembersWithConsecutiveAbsences(
    members,
    services,
    REFERENCE_TODAY,
    2
  );

  const reminders: ReminderItem[] = [
    {
      id: 'REM-SUN-01',
      type: 'Sunday Service',
      title: 'Upcoming Sunday Service & QR Station Ready',
      message:
        'Sunday Worship check-in QR token for December 13, 2026 is generated. Remind usher team to open the check-in kiosk by 8:30 AM.',
      targetDate: '2026-12-13',
      read: false,
      sent: false,
      createdAt: '2026-12-11T08:00:00',
    },
    ...absenceAlerts.slice(0, 6).map((alert, i) => ({
      id: `REM-ABS-${i + 1}`,
      type: 'Absence Alert' as const,
      title: `${alert.member.firstName} ${alert.member.lastName} · ${alert.consecutiveSundays} Sundays Absent`,
      message: `Part of ${alert.member.familyName}. Missed ${alert.consecutiveSundays} consecutive Sundays (last attended ${
        alert.lastAttendedDate ?? 'earlier this year'
      }). Pastoral check-in recommended.`,
      targetDate: LATEST_COMPLETED_SUNDAY,
      memberId: alert.member.id,
      memberName: `${alert.member.firstName} ${alert.member.lastName}`,
      read: false,
      sent: false,
      createdAt: '2026-12-07T09:00:00',
    })),
    {
      id: 'REM-BDAY-01',
      type: 'Birthday',
      title: 'Weekly Birthday Fellowship Blessing',
      message:
        'Recognize this week’s December birthday celebrants during Sunday morning announcements and send greeting cards.',
      targetDate: '2026-12-13',
      read: false,
      sent: true,
      createdAt: '2026-12-10T10:30:00',
    },
  ];

  // Build realistic Church Groups (Care/Cell Groups, Ministry Teams, Fellowships)
  const groupPresets: Array<{
    id: string;
    name: string;
    category: GroupCategory;
    schedule: string;
    location: string;
    description: string;
    matchFn: (m: Member, idx: number) => boolean;
    cap: number;
  }> = [
    {
      id: 'GRP-001',
      name: 'Lenienza & BLISS Site Care Group',
      category: 'Care & Cell Group',
      schedule: 'Wednesdays · 7:00 PM',
      location: 'MZCAF Main Fellowship Hall',
      description: 'Weekly neighborhood Bible study, prayer circle, and family visitation for Lenienza & BLISS Site families.',
      matchFn: (m) => m.address.includes('Lenienza') && m.status === 'Active',
      cap: 42,
    },
    {
      id: 'GRP-002',
      name: 'Santiago & San Jose Cell Fellowship',
      category: 'Care & Cell Group',
      schedule: 'Thursdays · 7:00 PM',
      location: 'Santiago District Home Sanctuary',
      description: 'Midweek Scripture reflection and household care for members residing in Santiago and San Jose.',
      matchFn: (m) =>
        (m.address.includes('Santiago') || m.address.includes('San Jose')) &&
        m.status === 'Active',
      cap: 38,
    },
    {
      id: 'GRP-003',
      name: 'Balangasan & Sta. Lucia Care Group',
      category: 'Care & Cell Group',
      schedule: 'Fridays · 6:30 PM',
      location: 'Sta. Lucia Mission House, Pagadian',
      description: 'District prayer fellowship and community care covering Balangasan, Sta. Lucia, and neighboring barangays.',
      matchFn: (m) =>
        (m.address.includes('Balangasan') || m.address.includes('Sta. Lucia')) &&
        m.status === 'Active',
      cap: 28,
    },
    {
      id: 'GRP-004',
      name: 'Sanctuary Worship & Choir Ministry',
      category: 'Ministry Team',
      schedule: 'Saturdays · 4:00 PM',
      location: 'Main Sanctuary Platform',
      description: 'Vocalists, choir members, and instrumentalists preparing weekly Sunday praise & worship.',
      matchFn: (m) =>
        m.status === 'Active' &&
        (m.position === 'Worship Leader' || m.position === 'Choir Member'),
      cap: 45,
    },
    {
      id: 'GRP-005',
      name: 'Ushering & Hospitality Team',
      category: 'Ministry Team',
      schedule: 'Sundays · 8:00 AM',
      location: 'Sanctuary Lobby & Welcome Desk',
      description: 'Welcome stewards managing Sunday guest reception, seating, and QR check-in assistance.',
      matchFn: (m) =>
        m.status === 'Active' &&
        (m.position === 'Usher' || m.position === 'Deacon' || m.position === 'Deaconess'),
      cap: 48,
    },
    {
      id: 'GRP-006',
      name: 'Media, Audio & Livestream Team',
      category: 'Ministry Team',
      schedule: 'Saturdays · 2:00 PM',
      location: 'Sanctuary Sound Booth',
      description: 'Sound engineering, projection lyrics, photography, and Sunday service recording volunteers.',
      matchFn: (m) => m.status === 'Active' && m.position === 'Media & Tech',
      cap: 30,
    },
    {
      id: 'GRP-007',
      name: 'Sunday School & Kids Ministry',
      category: 'Ministry Team',
      schedule: 'Sundays · 9:00 AM',
      location: 'Education Wing Rooms 1–3',
      description: 'Teachers and helpers discipling children through age-appropriate Bible lessons and crafts.',
      matchFn: (m) =>
        m.status === 'Active' &&
        (m.position === 'Sunday School Teacher' || m.membershipStatus === 'Sunday School'),
      cap: 40,
    },
    {
      id: 'GRP-008',
      name: 'Youth & Young Adults Fellowship',
      category: 'Fellowship',
      schedule: 'Saturdays · 5:30 PM',
      location: 'Upper Room Youth Hall',
      description: 'Discipleship, mentoring, and campus outreach for high school, college, and young professionals.',
      matchFn: (m) =>
        m.status === 'Active' &&
        (m.position === 'Youth Leader' || m.membershipStatus === 'Youth / Young Adult'),
      cap: 52,
    },
    {
      id: 'GRP-009',
      name: 'Women of Grace Fellowship',
      category: 'Fellowship',
      schedule: '1st Saturday · 9:30 AM',
      location: 'Fellowship Annex A',
      description: 'Monthly women’s devotional breakfast, intercessory prayer, and family support ministry.',
      matchFn: (m, idx) =>
        m.status === 'Active' &&
        (m.householdRole === 'Spouse' || m.position === 'Deaconess') &&
        idx % 3 === 0,
      cap: 44,
    },
    {
      id: 'GRP-010',
      name: 'Men of Faith Brotherhood',
      category: 'Fellowship',
      schedule: '2nd Saturday · 7:30 AM',
      location: 'Sanctuary Courtyard',
      description: 'Men’s morning fellowship, Scripture study, and church facility stewardship.',
      matchFn: (m, idx) =>
        m.status === 'Active' &&
        m.householdRole === 'Head' &&
        idx % 3 === 0,
      cap: 40,
    },
  ];

  const groups: ChurchGroup[] = groupPresets.map((preset, index) => {
    const matched = members.filter((m, idx) => preset.matchFn(m, idx)).slice(0, preset.cap);
    const leader =
      matched.find((m) => m.position !== 'Congregation Member') ||
      matched[0] ||
      activeMembers[index];
    return {
      id: preset.id,
      name: preset.name,
      category: preset.category,
      leaderId: leader?.id,
      leaderName: leader ? `${leader.firstName} ${leader.lastName}` : 'Pastor Ricardo Pangilinan',
      meetingSchedule: preset.schedule,
      location: preset.location,
      description: preset.description,
      memberIds: matched.map((m) => m.id),
      createdAt: '2025-01-12',
    };
  });

  const rawEvents: ChurchEvent[] = [
    {
      id: 'EVT-007',
      title: 'Pagadian Community Mission & Gift-Giving',
      category: 'Ministry & Outreach',
      date: '2026-12-12',
      time: '8:00 AM',
      location: 'Brgy. Lenienza Covered Court',
      leadPerson: 'Missions & Care Group Teams',
      notes: 'Medical check-up volunteers, children’s ministry, and family food packs.',
      budgetTarget: 18000,
      status: 'Upcoming',
      presentMemberIds: activeMembers.slice(0, 14).map((m) => m.id),
      transactions: [
        {
          id: 'EVTX-701',
          type: 'Collection',
          category: 'Mission Outreach Fund',
          description: 'Care group pledges for 60 family food packs',
          amount: 14500,
          method: 'GCash / Bank',
          date: '2026-12-08',
          handledBy: 'Missions Coordinator',
          recordedAt: '2026-12-08T16:40:00.000Z',
        },
        {
          id: 'EVTX-702',
          type: 'Expense',
          category: 'Relief Food Packs',
          description: 'Initial rice sacks & canned goods purchase',
          amount: 7800,
          method: 'Cash',
          date: '2026-12-09',
          handledBy: 'Missions Team',
          recordedAt: '2026-12-09T17:00:00.000Z',
        },
      ],
      tasks: [
        {
          id: 'EVTSK-701',
          title: 'Coordinate barangay covered court permit',
          assignedTo: 'Care Group Coordinators',
          dueDate: '2026-12-07',
          completed: true,
        },
        {
          id: 'EVTSK-702',
          title: 'Pack 60 family grocery bags at Fellowship Hall',
          assignedTo: 'Youth & Outreach Volunteers',
          dueDate: '2026-12-11',
          completed: false,
        },
      ],
    },
    {
      id: 'EVT-001',
      title: '3rd Sunday of Advent · Joy Worship Service',
      category: 'Worship Service',
      date: '2026-12-13',
      time: '9:00 AM',
      location: 'MZCAF Main Sanctuary, BLISS Site',
      leadPerson: 'Pastor Ricardo Pangilinan',
      notes: 'Advent candle lighting, choir anthem, and recognition of December birthday celebrants.',
      budgetTarget: 4500,
      status: 'Upcoming',
      transactions: [
        {
          id: 'EVTX-101',
          type: 'Collection',
          category: 'Advent Love Offering',
          description: 'Early household Advent & fellowship pledges',
          amount: 5200,
          method: 'Cash',
          date: '2026-12-09',
          handledBy: 'Church Treasurer',
          recordedAt: '2026-12-09T10:30:00.000Z',
        },
      ],
      tasks: [
        {
          id: 'EVTSK-101',
          title: 'Confirm acoustic worship setlist & soundcheck',
          assignedTo: 'Worship Team',
          dueDate: '2026-12-12',
          completed: true,
        },
      ],
    },
    {
      id: 'EVT-003',
      title: 'Midweek Advent Prayer & Caroling Briefing',
      category: 'Prayer Meeting',
      date: '2026-12-16',
      time: '6:30 PM',
      location: 'Sanctuary Fellowship Hall',
      leadPerson: 'Elders & Intercessory Team',
      notes: 'Corporate prayer for Pagadian City households and barangay Christmas caroling routes.',
      budgetTarget: 1500,
      status: 'Upcoming',
      tasks: [
        {
          id: 'EVTSK-301',
          title: 'Prepare printed prayer guide & caroling song sheets',
          assignedTo: 'Intercessory Team',
          dueDate: '2026-12-15',
          completed: false,
        },
      ],
    },
    {
      id: 'EVT-004',
      title: 'Youth & Young Adults Christmas Fellowship',
      category: 'Fellowship',
      date: '2026-12-19',
      time: '5:30 PM',
      location: 'Upper Room Youth Hall',
      leadPerson: 'Joshua Bautista',
      notes: 'Acoustic Christmas praise, gift exchange, and year-end youth testimonies.',
      budgetTarget: 5500,
      status: 'Upcoming',
      transactions: [
        {
          id: 'EVTX-401',
          type: 'Collection',
          category: 'Youth Fellowship Share',
          description: 'Youth meal & fellowship contributions',
          amount: 3400,
          method: 'Cash',
          date: '2026-12-10',
          handledBy: 'Youth Treasurer',
          recordedAt: '2026-12-10T14:15:00.000Z',
        },
      ],
    },
    {
      id: 'EVT-008',
      title: 'Christmas Cantata & Congregation Love Feast',
      category: 'Celebration',
      date: '2026-12-20',
      time: '9:00 AM',
      location: 'MZCAF Main Sanctuary, BLISS Site',
      leadPerson: 'Choir & Worship Ministry',
      notes: 'Special Christmas choir presentation followed by congregation fellowship lunch.',
      budgetTarget: 15000,
      status: 'Upcoming',
      transactions: [
        {
          id: 'EVTX-801',
          type: 'Collection',
          category: 'Christmas Love Feast Pledges',
          description: 'Household pledges for congregation Christmas meal',
          amount: 11500,
          method: 'GCash / Bank',
          date: '2026-12-10',
          handledBy: 'Church Treasurer',
          recordedAt: '2026-12-10T09:00:00.000Z',
        },
        {
          id: 'EVTX-802',
          type: 'Expense',
          category: 'Love Feast Catering',
          description: 'Catering trays & sanctuary decorations deposit',
          amount: 6000,
          method: 'Cash',
          date: '2026-12-11',
          handledBy: 'Deaconesses Committee',
          recordedAt: '2026-12-11T11:20:00.000Z',
        },
      ],
    },
    {
      id: 'EVT-005',
      title: 'Christmas Eve Candlelight & Carols Service',
      category: 'Worship Service',
      date: '2026-12-24',
      time: '7:00 PM',
      location: 'MZCAF Main Sanctuary, BLISS Site',
      leadPerson: 'Pastor Ricardo Pangilinan',
      notes: 'Candlelight Scripture readings, Christmas carols, and family prayer blessing.',
      budgetTarget: 4000,
      status: 'Upcoming',
    },
    {
      id: 'EVT-002',
      title: 'Year-End Watchnight & Thanksgiving Service',
      category: 'Celebration',
      date: '2026-12-31',
      time: '9:30 PM',
      location: 'MZCAF Main Sanctuary, BLISS Site',
      leadPerson: 'Pastor Ricardo Pangilinan',
      notes: 'Year-end thanksgiving testimonies, Holy Communion, and New Year midnight prayer.',
      budgetTarget: 10000,
      status: 'Upcoming',
    },
    {
      id: 'EVT-006',
      title: 'Women of Grace Christmas Breakfast',
      category: 'Fellowship',
      date: '2026-12-05',
      time: '8:30 AM',
      location: 'Fellowship Annex A',
      leadPerson: 'Deaconess & Women’s Fellowship',
      notes: 'Devotional reflection and gift-packing for barangay outreach families.',
      budgetTarget: 6000,
      status: 'Completed',
      completedAt: '2026-12-05',
      actualAttendance: 46,
      completionNotes: '46 attended; packed 60 outreach gift bundles for Lenienza families.',
      presentMemberIds: activeMembers.slice(0, 46).map((m) => m.id),
      transactions: [
        {
          id: 'EVTX-601',
          type: 'Collection',
          category: 'Registration & Fellowship Share',
          description: 'Breakfast & outreach pack contributions',
          amount: 5400,
          method: 'Cash',
          date: '2026-12-05',
          handledBy: 'Women’s Fellowship Coordinator',
          recordedAt: '2026-12-05T10:00:00.000Z',
        },
        {
          id: 'EVTX-602',
          type: 'Expense',
          category: 'Breakfast & Gift Wraps',
          description: 'Fellowship breakfast and outreach packaging supplies',
          amount: 3200,
          method: 'Cash',
          date: '2026-12-05',
          handledBy: 'Women’s Fellowship Coordinator',
          recordedAt: '2026-12-05T11:30:00.000Z',
        },
      ],
    },
    {
      id: 'EVT-009',
      title: 'November First-Sunday Communion & Renewal',
      category: 'Worship Service',
      date: '2026-11-01',
      time: '9:00 AM',
      location: 'MZCAF Main Sanctuary, BLISS Site',
      leadPerson: 'Pastor Ricardo Pangilinan',
      notes: 'Monthly Holy Communion and welcoming of newcomers.',
      budgetTarget: 3000,
      status: 'Completed',
      completedAt: '2026-11-01',
      actualAttendance: 184,
      completionNotes: '184 attended; 6 newcomers welcomed into care groups.',
      presentMemberIds: activeMembers.slice(0, 184).map((m) => m.id),
      transactions: [
        {
          id: 'EVTX-901',
          type: 'Collection',
          category: 'Communion Love Offering',
          description: 'Benevolence & communion Sunday offering',
          amount: 6400,
          method: 'Cash',
          date: '2026-11-01',
          handledBy: 'Church Treasurer',
          recordedAt: '2026-11-01T12:00:00.000Z',
        },
        {
          id: 'EVTX-902',
          type: 'Expense',
          category: 'Communion Supplies',
          description: 'Unleavened bread, grape juice, and cups',
          amount: 1250,
          method: 'Cash',
          date: '2026-10-31',
          handledBy: 'Deaconesses Committee',
          recordedAt: '2026-10-31T15:00:00.000Z',
        },
      ],
    },
    {
      id: 'EVT-010',
      title: 'Barangay BLISS Care Group Leaders Fellowship',
      category: 'Leadership Meeting',
      date: '2026-11-14',
      time: '2:00 PM',
      location: 'Church Office Conference Room',
      leadPerson: 'Elders & Cell Group Coordinators',
      notes: 'Monthly prayer and pastoral visitation alignment.',
      budgetTarget: 1500,
      status: 'Completed',
      completedAt: '2026-11-14',
      actualAttendance: 28,
      completionNotes: 'Assigned follow-up visits for 12 absent households.',
      presentMemberIds: activeMembers.slice(0, 28).map((m) => m.id),
      transactions: [
        {
          id: 'EVTX-1001',
          type: 'Expense',
          category: 'Merienda & Printed Handouts',
          description: 'Coffee, snacks, and cell group visitation sheets',
          amount: 1180,
          method: 'Cash',
          date: '2026-11-14',
          handledBy: 'Church Office',
          recordedAt: '2026-11-14T16:30:00.000Z',
        },
      ],
    },
  ];

  const events: ChurchEvent[] = rawEvents.map((ev) => ({
    ...ev,
    qrToken: getEventQrToken(ev),
    presentMemberIds: ev.presentMemberIds ?? [],
    transactions: ev.transactions ?? [],
    tasks: ev.tasks ?? [],
  }));

  return {
    members,
    services,
    tithes,
    reminders,
    groups,
    events,
    settings: DEFAULT_SETTINGS,
  };
}
