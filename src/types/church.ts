export type MemberStatus = 'Active' | 'Inactive';

export type InactiveReason = 'Deceased' | 'Transferred' | 'Other';

export type MembershipClassification =
  | 'Baptized Member'
  | 'Regular Attendee'
  | 'Youth / Young Adult'
  | 'Sunday School'
  | 'Newcomer';

export type ChurchPosition =
  | 'Senior Pastor'
  | 'Associate Pastor'
  | 'Elder'
  | 'Deacon'
  | 'Deaconess'
  | 'Worship Leader'
  | 'Choir Member'
  | 'Usher'
  | 'Sunday School Teacher'
  | 'Youth Leader'
  | 'Media & Tech'
  | 'Congregation Member';

export interface ServiceTerm {
  id: string;
  position: ChurchPosition;
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD (undefined if currently serving)
  replacedBy?: string; // Name of successor when replaced
  notes?: string;
}

export type SexOption = 'Male' | 'Female';

export type MaritalStatusOption =
  | 'Single'
  | 'Married'
  | 'Widowed'
  | 'Separated';

export interface Member {
  id: string;
  qrCode: string;
  firstName: string;
  lastName: string;
  preferredName?: string;
  sex?: SexOption;
  maritalStatus?: MaritalStatusOption;
  familyId: string;
  familyName: string;
  householdRole: 'Head' | 'Spouse' | 'Child' | 'Relative' | 'Individual';
  birthday: string; // YYYY-MM-DD
  address: string;
  phone: string;
  email?: string;
  emergencyContact?: string;
  baptismDate?: string; // YYYY-MM-DD
  ministryInterests?: string;
  status: MemberStatus;
  inactiveReason?: InactiveReason;
  inactiveDate?: string; // YYYY-MM-DD
  inactiveNotes?: string;
  membershipStatus: MembershipClassification;
  position: ChurchPosition;
  serviceStartDate: string; // YYYY-MM-DD
  serviceEndDate?: string; // YYYY-MM-DD (set when term ended / replaced)
  replacedBy?: string; // Successor who replaced this person in the position
  serviceHistory?: ServiceTerm[];
  joinedDate: string; // YYYY-MM-DD
}

export interface SundayService {
  date: string; // YYYY-MM-DD (every Sunday)
  label: string;
  serviceType: 'Main Sunday Worship' | 'Thanksgiving Sunday' | 'Communion Sunday';
  qrToken: string;
  presentMemberIds: string[];
}

export type TitheCategory =
  | 'Tithes'
  | 'Love Offering'
  | 'Mission Offering'
  | 'Building Fund'
  | 'Thanksgiving'
  | 'Special Offering'
  | (string & {});

export const STANDARD_GIVING_TYPES: string[] = [
  'Tithes',
  'Love Offering',
  'Mission Offering',
  'Building Fund',
  'Thanksgiving',
  'Special Offering',
];

export type PaymentMethod = 'Cash' | 'GCash / Bank' | 'Check';

export interface TitheRecord {
  id: string;
  sundayDate: string; // YYYY-MM-DD
  memberId?: string;
  contributorName?: string;
  familyName?: string;
  category: TitheCategory;
  amount: number;
  method: PaymentMethod;
  notes?: string;
  recordedAt: string;
}

export type ReminderType =
  | 'Absence Alert'
  | 'Birthday'
  | 'Sunday Service'
  | 'Custom';

export type ReminderChannel =
  | 'Email'
  | 'Messenger / Copy'
  | 'Office Log';

export interface ReminderItem {
  id: string;
  type: ReminderType;
  title: string;
  message: string;
  targetDate: string;
  memberId?: string;
  memberName?: string;
  eventId?: string;
  channel?: ReminderChannel;
  recipientContact?: string;
  remindedAt?: string;
  read: boolean;
  sent: boolean;
  createdAt: string;
}

export type GroupCategory =
  | 'Care & Cell Group'
  | 'Ministry Team'
  | 'Fellowship';

export interface ChurchGroup {
  id: string;
  name: string;
  category: GroupCategory;
  leaderId?: string;
  leaderName: string;
  meetingSchedule: string;
  location: string;
  description: string;
  memberIds: string[];
  createdAt: string;
}

export interface ChurchSettings {
  churchName: string;
  denomination?: string;
  facebookPage?: string;
  adminLabel: string;
  leadPastor: string;
  churchAddress: string;
  contactPhone: string;
  contactEmail: string;
  sundayServiceTime: string;
  kioskOpenTime: string;
  defaultCheckInMode: 'qr' | 'checklist';
  absenceAlertThreshold: number;
  birthdayAlertsEnabled: boolean;
  defaultReportYear: number;
}

export type EventCategory =
  | 'Worship Service'
  | 'Fellowship'
  | 'Prayer Meeting'
  | 'Ministry & Outreach'
  | 'Leadership Meeting'
  | 'Celebration';

export type EventStatus = 'Upcoming' | 'Completed';

export type EventTransactionType = 'Collection' | 'Expense';

export interface EventTransaction {
  id: string;
  type: EventTransactionType;
  category: string;
  description: string;
  amount: number;
  method: PaymentMethod;
  date: string; // YYYY-MM-DD
  handledBy: string;
  linkedTitheId?: string;
  recordedAt: string;
}

export interface EventTask {
  id: string;
  title: string;
  assignedTo: string;
  dueDate?: string;
  completed: boolean;
}

export interface ChurchEvent {
  id: string;
  title: string;
  category: EventCategory;
  date: string; // YYYY-MM-DD
  time: string;
  location: string;
  leadPerson: string;
  notes?: string;
  budgetTarget?: number;
  status?: EventStatus;
  completedAt?: string;
  completionNotes?: string;
  actualAttendance?: number;
  qrToken?: string;
  presentMemberIds?: string[];
  transactions?: EventTransaction[];
  tasks?: EventTask[];
}

export type AppSection =
  | 'dashboard'
  | 'events'
  | 'attendance'
  | 'members'
  | 'families'
  | 'birthdays'
  | 'tenures'
  | 'groups'
  | 'tithes'
  | 'reports'
  | 'settings';
