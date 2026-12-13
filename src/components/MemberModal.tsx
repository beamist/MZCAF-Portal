import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Home,
  Plus,
  Trash2,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import {
  ChurchPosition,
  ChurchSettings,
  InactiveReason,
  MaritalStatusOption,
  Member,
  MemberStatus,
  MembershipClassification,
  ServiceTerm,
  SexOption,
} from '../types/church';
import { formatServiceSpan } from '../utils/churchHelpers';
import { DEFAULT_SETTINGS, REFERENCE_TODAY } from '../data/seedData';
import { memberModalStyles as styles } from '../styles/MemberModal.styles';
import { ConfirmActionModal } from './ConfirmActionModal';

interface MemberModalProps {
  open: boolean;
  editingMember: Member | null;
  existingFamilies: Array<{ familyId: string; familyName: string; address: string }>;
  churchSettings?: ChurchSettings;
  onClose: () => void;
  onSave: (data: Omit<Member, 'id' | 'qrCode'>, existingId?: string) => void;
}

type ModalTab = 'personal' | 'family' | 'role';

const MODAL_TABS: {
  id: ModalTab;
  label: string;
  optional?: boolean;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'personal', label: '1. Personal & Contact', icon: User },
  { id: 'family', label: '2. Family & Church', icon: Home },
  { id: 'role', label: '3. Role & Status', optional: true, icon: Award },
];

const POSITIONS: ChurchPosition[] = [
  'Congregation Member',
  'Senior Pastor',
  'Associate Pastor',
  'Elder',
  'Deacon',
  'Deaconess',
  'Worship Leader',
  'Choir Member',
  'Sunday School Teacher',
  'Youth Leader',
  'Usher',
  'Media & Tech',
];

const MEMBERSHIP_STATUSES: MembershipClassification[] = [
  'Baptized Member',
  'Regular Attendee',
  'Youth / Young Adult',
  'Sunday School',
  'Newcomer',
];

const MARITAL_STATUSES: MaritalStatusOption[] = [
  'Single',
  'Married',
  'Widowed',
  'Separated',
];

const MINISTRY_INTEREST_PRESETS = [
  'Worship & Music',
  'Sunday School',
  'Youth Ministry',
  'Ushering & Hospitality',
  'Media & Tech',
  'Care Group / Visitation',
  'Missions & Outreach',
];

export const MemberModal: React.FC<MemberModalProps> = ({
  open,
  editingMember,
  existingFamilies,
  churchSettings,
  onClose,
  onSave,
}) => {
  const [activeTab, setActiveTab] = useState<ModalTab>('personal');
  const [formError, setFormError] = useState<string | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [preferredName, setPreferredName] = useState('');
  const [birthday, setBirthday] = useState('1992-01-15');
  const [sex, setSex] = useState<SexOption | ''>('');
  const [maritalStatus, setMaritalStatus] =
    useState<MaritalStatusOption>('Single');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [joinedDate, setJoinedDate] = useState(REFERENCE_TODAY);
  const [baptismDate, setBaptismDate] = useState('');
  const [ministryInterests, setMinistryInterests] = useState('');

  // Family & Church Classification fields
  const [familyMode, setFamilyMode] = useState<'existing' | 'new'>('new');
  const [selectedFamilyId, setSelectedFamilyId] = useState('');
  const [newFamilyName, setNewFamilyName] = useState('');
  const [householdRole, setHouseholdRole] =
    useState<Member['householdRole']>('Head');
  const [membershipStatus, setMembershipStatus] =
    useState<MembershipClassification>('Baptized Member');
  const [position, setPosition] = useState<ChurchPosition>('Congregation Member');
  const [serviceStartDate, setServiceStartDate] = useState(REFERENCE_TODAY);
  const [isTermEnded, setIsTermEnded] = useState(false);
  const [serviceEndDate, setServiceEndDate] = useState(REFERENCE_TODAY);
  const [replacedBy, setReplacedBy] = useState('');
  const [serviceHistory, setServiceHistory] = useState<ServiceTerm[]>([]);
  const [showAddTerm, setShowAddTerm] = useState(false);
  const [histPosition, setHistPosition] =
    useState<ChurchPosition>('Associate Pastor');
  const [histStart, setHistStart] = useState('2015-01-01');
  const [histEnd, setHistEnd] = useState('2020-01-01');
  const [histReplacedBy, setHistReplacedBy] = useState('');
  const [histNotes, setHistNotes] = useState('');

  const [status, setStatus] = useState<MemberStatus>('Active');
  const [inactiveReason, setInactiveReason] =
    useState<InactiveReason>('Transferred');
  const [inactiveDate, setInactiveDate] = useState(REFERENCE_TODAY);
  const [inactiveNotes, setInactiveNotes] = useState('');
  const [pendingRemoveTerm, setPendingRemoveTerm] =
    useState<ServiceTerm | null>(null);

  useEffect(() => {
    if (!open) return;
    setActiveTab('personal');
    setFormError(null);
    setShowAddTerm(false);
    setPendingRemoveTerm(null);

    if (editingMember) {
      setFirstName(editingMember.firstName);
      setLastName(editingMember.lastName);
      setPreferredName(editingMember.preferredName || '');
      setBirthday(editingMember.birthday);
      setSex(editingMember.sex || '');
      setMaritalStatus(editingMember.maritalStatus || 'Single');
      setAddress(editingMember.address);
      setPhone(editingMember.phone);
      setEmail(editingMember.email || '');
      setEmergencyContact(editingMember.emergencyContact || '');
      setJoinedDate(editingMember.joinedDate || REFERENCE_TODAY);
      setBaptismDate(editingMember.baptismDate || '');
      setMinistryInterests(editingMember.ministryInterests || '');

      setFamilyMode('existing');
      setSelectedFamilyId(editingMember.familyId);
      setNewFamilyName(editingMember.familyName);
      setHouseholdRole(editingMember.householdRole);
      setMembershipStatus(editingMember.membershipStatus);
      setPosition(editingMember.position);
      setServiceStartDate(editingMember.serviceStartDate);
      setIsTermEnded(Boolean(editingMember.serviceEndDate));
      setServiceEndDate(editingMember.serviceEndDate || REFERENCE_TODAY);
      setReplacedBy(editingMember.replacedBy || '');
      setServiceHistory(editingMember.serviceHistory || []);
      setStatus(editingMember.status);
      setInactiveReason(editingMember.inactiveReason || 'Transferred');
      setInactiveDate(editingMember.inactiveDate || REFERENCE_TODAY);
      setInactiveNotes(editingMember.inactiveNotes || '');
    } else {
      setFirstName('');
      setLastName('');
      setPreferredName('');
      setBirthday('1992-01-15');
      setSex('');
      setMaritalStatus('Single');
      setAddress('BLISS Site, Lenienza, Pagadian City, 7016 Zamboanga del Sur');
      setPhone('0917-000-0000');
      setEmail('');
      setEmergencyContact('');
      setJoinedDate(REFERENCE_TODAY);
      setBaptismDate('');
      setMinistryInterests('');

      setFamilyMode('new');
      setSelectedFamilyId('');
      setNewFamilyName('');
      setHouseholdRole('Head');
      setMembershipStatus('Newcomer');
      setPosition('Congregation Member');
      setServiceStartDate(REFERENCE_TODAY);
      setIsTermEnded(false);
      setServiceEndDate(REFERENCE_TODAY);
      setReplacedBy('');
      setServiceHistory([]);
      setStatus('Active');
      setInactiveReason('Transferred');
      setInactiveDate(REFERENCE_TODAY);
      setInactiveNotes('');
    }
  }, [open, editingMember, existingFamilies]);

  useEffect(() => {
    if (!open || pendingRemoveTerm) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, pendingRemoveTerm, onClose]);

  const computedSpan = useMemo(
    () =>
      formatServiceSpan(
        serviceStartDate,
        isTermEnded ? serviceEndDate : undefined,
        REFERENCE_TODAY
      ),
    [serviceStartDate, isTermEnded, serviceEndDate]
  );

  if (!open) return null;

  const activeSettings = churchSettings || DEFAULT_SETTINGS;

  const toggleInterestTag = (tag: string) => {
    const current = ministryInterests
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = current.some(
      (item) => item.toLowerCase() === tag.toLowerCase()
    );
    const next = exists
      ? current.filter((item) => item.toLowerCase() !== tag.toLowerCase())
      : [...current, tag];
    setMinistryInterests(next.join(', '));
  };

  const handleAddHistoryTerm = () => {
    if (!histStart) return;
    setServiceHistory((prev) => [
      ...prev,
      {
        id: `TERM-${Date.now()}`,
        position: histPosition,
        startDate: histStart,
        endDate: histEnd || undefined,
        replacedBy: histReplacedBy.trim() || undefined,
        notes: histNotes.trim() || undefined,
      },
    ]);
    setHistReplacedBy('');
    setHistNotes('');
    setShowAddTerm(false);
  };

  const isStep1Complete = Boolean(
    firstName.trim() && lastName.trim() && birthday && address.trim()
  );
  const isFamilyFilled =
    familyMode === 'existing'
      ? Boolean(selectedFamilyId)
      : Boolean(newFamilyName.trim());
  const isStep2Complete = Boolean(
    isFamilyFilled && householdRole && membershipStatus && joinedDate
  );
  const canSubmit = isStep1Complete && isStep2Complete;

  const missingStepsHint = !isStep1Complete && !isStep2Complete
    ? 'Fill out Steps 1 & 2 first'
    : !isStep1Complete
      ? 'Complete Step 1 first'
      : !isStep2Complete
        ? 'Complete Step 2 first'
        : '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStep1Complete) {
      setActiveTab('personal');
      setFormError(
        'Please complete First Name, Last Name, Date of Birth, and Home Address in Step 1 first.'
      );
      return;
    }

    if (!isStep2Complete) {
      setActiveTab('family');
      setFormError(
        familyMode === 'existing'
          ? 'Please select an Existing Family and complete Step 2 (Family & Church) before registering.'
          : 'Please enter a Family Household Name and complete Step 2 (Family & Church) before registering.'
      );
      return;
    }

    setFormError(null);

    let finalFamilyId = selectedFamilyId;
    let finalFamilyName = newFamilyName.trim() || `${lastName.trim()} Family`;

    if (familyMode === 'existing') {
      const fam = existingFamilies.find((f) => f.familyId === selectedFamilyId);
      if (fam) {
        finalFamilyId = fam.familyId;
        finalFamilyName = fam.familyName;
      }
    } else {
      finalFamilyId = `FAM-${Date.now().toString().slice(-5)}`;
    }

    onSave(
      {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        preferredName: preferredName.trim() || undefined,
        sex: sex || undefined,
        maritalStatus,
        familyId: finalFamilyId,
        familyName: finalFamilyName,
        householdRole,
        birthday,
        address: address.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        emergencyContact: emergencyContact.trim() || undefined,
        baptismDate: baptismDate || undefined,
        ministryInterests: ministryInterests.trim() || undefined,
        status,
        inactiveReason: status === 'Inactive' ? inactiveReason : undefined,
        inactiveDate: status === 'Inactive' ? inactiveDate : undefined,
        inactiveNotes:
          status === 'Inactive' ? inactiveNotes.trim() || undefined : undefined,
        membershipStatus,
        position,
        serviceStartDate,
        serviceEndDate: isTermEnded ? serviceEndDate : undefined,
        replacedBy: isTermEnded ? replacedBy.trim() || undefined : undefined,
        serviceHistory:
          serviceHistory.length > 0 ? serviceHistory : undefined,
        joinedDate: joinedDate || serviceStartDate,
      },
      editingMember?.id
    );
    onClose();
  };

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-modal-title"
      onClick={onClose}
    >
      <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
        {/* Clean Compact Modal Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIconBox}>
              <UserPlus className={styles.headerIcon} />
            </div>
            <div className={styles.headerTitleWrap}>
              <div className={styles.headerTitleRow}>
                <h2 id="member-modal-title" className={styles.headerTitle}>
                  {editingMember ? 'Edit Member Record' : 'Register New Member'}
                </h2>
                {editingMember && (
                  <span className={styles.editingBadge}>
                    {editingMember.qrCode}
                  </span>
                )}
              </div>
              <p className={styles.headerSub}>
                {activeSettings.churchName} · Church Membership Data Form
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={styles.closeBtn}
            aria-label="Close registration modal"
          >
            <X className={styles.closeIcon} />
          </button>
        </div>

        {/* 3 Organized Navigation Tabs */}
        <div className={styles.tabsBar}>
          <div className={styles.tabsTrack}>
            {MODAL_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const isComplete =
                (tab.id === 'personal' && isStep1Complete) ||
                (tab.id === 'family' && isStep2Complete);
              const DisplayIcon = isComplete ? CheckCircle2 : Icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (formError) setFormError(null);
                  }}
                  className={styles.tabBtn(isActive)}
                >
                  <DisplayIcon className={styles.tabIcon(isActive, isComplete)} />
                  <span>{tab.label}</span>
                  {!tab.optional && !isComplete && (
                    <span className={styles.tabRequiredDot} aria-hidden="true">
                      *
                    </span>
                  )}
                  {tab.optional && (
                    <span className={styles.tabOptionalTag}>Optional</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className={styles.formWrap} noValidate>
          <div className={styles.formBody}>
            {formError && (
              <div role="alert" className={styles.errorBanner}>
                {formError}
              </div>
            )}

            {/* TAB 1: PERSONAL & CONTACT */}
            {activeTab === 'personal' && (
              <>
                <section className={styles.sectionCard}>
                  <div className={styles.sectionHeader}>
                    <h3 className={styles.sectionTitle}>Basic Identity</h3>
                    <span className={styles.sectionHint}>
                      Required fields marked *
                    </span>
                  </div>

                  <div className={styles.gridTwo}>
                    <div>
                      <label htmlFor="mem-first-name" className={styles.fieldLabel}>
                        First Name *
                      </label>
                      <input
                        id="mem-first-name"
                        type="text"
                        value={firstName}
                        onChange={(e) => {
                          setFirstName(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        placeholder="e.g. Gabriel"
                        className={styles.inputBase}
                      />
                    </div>

                    <div>
                      <label htmlFor="mem-last-name" className={styles.fieldLabel}>
                        Last Name *
                      </label>
                      <input
                        id="mem-last-name"
                        type="text"
                        value={lastName}
                        onChange={(e) => {
                          setLastName(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        placeholder="e.g. Pangilinan"
                        className={styles.inputBase}
                      />
                    </div>

                    <div>
                      <label htmlFor="mem-pref-name" className={styles.fieldLabel}>
                        Preferred Name
                      </label>
                      <input
                        id="mem-pref-name"
                        type="text"
                        value={preferredName}
                        onChange={(e) => setPreferredName(e.target.value)}
                        placeholder="Nickname (optional)"
                        className={styles.inputBase}
                      />
                    </div>

                    <div>
                      <label htmlFor="mem-birthday" className={styles.fieldLabel}>
                        Date of Birth *
                      </label>
                      <input
                        id="mem-birthday"
                        type="date"
                        value={birthday}
                        onChange={(e) => setBirthday(e.target.value)}
                        className={styles.inputMono}
                      />
                    </div>

                    <div>
                      <span className={styles.fieldLabel}>Sex</span>
                      <div className={styles.segmentSwitch}>
                        {(['Male', 'Female'] as const).map((option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() =>
                              setSex((prev) => (prev === option ? '' : option))
                            }
                            className={styles.segmentBtnNavy(sex === option)}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="mem-marital" className={styles.fieldLabel}>
                        Marital Status
                      </label>
                      <select
                        id="mem-marital"
                        value={maritalStatus}
                        onChange={(e) =>
                          setMaritalStatus(e.target.value as MaritalStatusOption)
                        }
                        className={styles.inputBase}
                      >
                        {MARITAL_STATUSES.map((ms) => (
                          <option key={ms} value={ms}>
                            {ms}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </section>

                <section className={styles.sectionCard}>
                  <div className={styles.sectionHeader}>
                    <h3 className={styles.sectionTitle}>Contact &amp; Address</h3>
                    <span className={styles.sectionHint}>
                      Household location &amp; emergency details
                    </span>
                  </div>

                  <div>
                    <label htmlFor="mem-address" className={styles.fieldLabel}>
                      Home Address *
                    </label>
                    <input
                      id="mem-address"
                      type="text"
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="Street, Barangay, Pagadian City"
                      className={styles.inputBase}
                    />
                  </div>

                  <div className={styles.gridTwo}>
                    <div>
                      <label htmlFor="mem-phone" className={styles.fieldLabel}>
                        Phone Number
                      </label>
                      <input
                        id="mem-phone"
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0917-123-4567"
                        className={styles.inputMono}
                      />
                    </div>
                    <div>
                      <label htmlFor="mem-email" className={styles.fieldLabel}>
                        Email Address
                      </label>
                      <input
                        id="mem-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="member@email.com (optional)"
                        className={styles.inputBase}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="mem-emergency" className={styles.fieldLabel}>
                      Emergency Contact &amp; Phone
                    </label>
                    <input
                      id="mem-emergency"
                      type="text"
                      value={emergencyContact}
                      onChange={(e) => setEmergencyContact(e.target.value)}
                      placeholder="Name & number (e.g. Maria Dela Cruz · 0917-555-0143)"
                      className={styles.inputBase}
                    />
                  </div>
                </section>
              </>
            )}

            {/* TAB 2: FAMILY & CHURCH */}
            {activeTab === 'family' && (
              <>
                <section className={styles.sectionCard}>
                  <div className={styles.sectionHeader}>
                    <h3 className={styles.sectionTitle}>Family Household</h3>
                    <div className={styles.segmentSwitchInline}>
                      <button
                        type="button"
                        onClick={() => {
                          setFamilyMode('new');
                          if (formError) setFormError(null);
                        }}
                        className={styles.segmentBtnNavy(familyMode === 'new')}
                      >
                        New Family
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFamilyMode('existing');
                          if (formError) setFormError(null);
                        }}
                        className={styles.segmentBtnNavy(
                          familyMode === 'existing'
                        )}
                      >
                        Existing Family
                      </button>
                    </div>
                  </div>

                  <div className={styles.gridTwo}>
                    <div>
                      <div className={styles.fieldLabelRow}>
                        <label
                          htmlFor="mem-family-input"
                          className={styles.fieldLabelInline}
                        >
                          {familyMode === 'existing'
                            ? 'Select Family Household *'
                            : 'Family Household Name *'}
                        </label>
                        {familyMode === 'new' &&
                          !newFamilyName.trim() &&
                          lastName.trim() && (
                            <button
                              type="button"
                              onClick={() => {
                                setNewFamilyName(`${lastName.trim()} Family`);
                                if (formError) setFormError(null);
                              }}
                              className={styles.fieldQuickFillBtn}
                            >
                              Use &ldquo;{lastName.trim()} Family&rdquo;
                            </button>
                          )}
                      </div>
                      {familyMode === 'existing' ? (
                        <select
                          id="mem-family-input"
                          value={selectedFamilyId}
                          onChange={(e) => {
                            setSelectedFamilyId(e.target.value);
                            if (formError) setFormError(null);
                            const fam = existingFamilies.find(
                              (f) => f.familyId === e.target.value
                            );
                            if (fam && !editingMember) setAddress(fam.address);
                          }}
                          className={styles.inputBase}
                        >
                          <option value="">-- Choose existing family --</option>
                          {existingFamilies.map((f) => (
                            <option key={f.familyId} value={f.familyId}>
                              {f.familyName}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id="mem-family-input"
                          type="text"
                          value={newFamilyName}
                          onChange={(e) => {
                            setNewFamilyName(e.target.value);
                            if (formError) setFormError(null);
                          }}
                          placeholder={
                            lastName
                              ? `e.g. ${lastName} Family`
                              : 'e.g. Dela Cruz Family'
                          }
                          className={styles.inputBase}
                        />
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="mem-household-role"
                        className={styles.fieldLabel}
                      >
                        Household Role *
                      </label>
                      <select
                        id="mem-household-role"
                        value={householdRole}
                        onChange={(e) =>
                          setHouseholdRole(
                            e.target.value as Member['householdRole']
                          )
                        }
                        className={styles.inputBase}
                      >
                        <option value="Head">Head of Family</option>
                        <option value="Spouse">Spouse</option>
                        <option value="Child">Child</option>
                        <option value="Relative">Relative</option>
                        <option value="Individual">Individual</option>
                      </select>
                    </div>
                  </div>
                </section>

                <section className={styles.sectionCard}>
                  <div className={styles.sectionHeader}>
                    <h3 className={styles.sectionTitle}>
                      Membership &amp; Ministry
                    </h3>
                    <span className={styles.sectionHint}>
                      Required fields marked *
                    </span>
                  </div>

                  <div className={styles.gridThree}>
                    <div>
                      <label
                        htmlFor="mem-classification"
                        className={styles.fieldLabel}
                      >
                        Classification *
                      </label>
                      <select
                        id="mem-classification"
                        value={membershipStatus}
                        onChange={(e) =>
                          setMembershipStatus(
                            e.target.value as MembershipClassification
                          )
                        }
                        className={styles.inputBase}
                      >
                        {MEMBERSHIP_STATUSES.map((ms) => (
                          <option key={ms} value={ms}>
                            {ms}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="mem-joined" className={styles.fieldLabel}>
                        Date Joined *
                      </label>
                      <input
                        id="mem-joined"
                        type="date"
                        value={joinedDate}
                        onChange={(e) => {
                          setJoinedDate(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        className={styles.inputMono}
                      />
                    </div>

                    <div>
                      <label htmlFor="mem-baptism" className={styles.fieldLabel}>
                        Baptism Date (optional)
                      </label>
                      <input
                        id="mem-baptism"
                        type="date"
                        value={baptismDate}
                        onChange={(e) => setBaptismDate(e.target.value)}
                        className={styles.inputMono}
                      />
                    </div>
                  </div>

                  <div className={styles.interestsSection}>
                    <label htmlFor="mem-interests" className={styles.fieldLabel}>
                      Ministry / Service Interests
                    </label>
                    <input
                      id="mem-interests"
                      type="text"
                      value={ministryInterests}
                      onChange={(e) => setMinistryInterests(e.target.value)}
                      placeholder="Select below or type interests..."
                      className={styles.inputBase}
                    />
                    <div className={styles.interestsTagRow}>
                      {MINISTRY_INTEREST_PRESETS.map((tag) => {
                        const selected = ministryInterests
                          .toLowerCase()
                          .includes(tag.toLowerCase());
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => toggleInterestTag(tag)}
                            className={styles.interestTagBtn(selected)}
                          >
                            {selected ? `✓ ${tag}` : `+ ${tag}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* TAB 3: ROLE & STATUS (OPTIONAL) */}
            {activeTab === 'role' && (
              <>
                <div className={styles.optionalNotice}>
                  <div>
                    <span className={styles.optionalNoticeTitle}>
                      Step 3 is optional
                    </span>{' '}
                    — Skip this tab if the member is an active Congregation
                    Member with no prior role history to record.
                  </div>
                </div>
                <section className={styles.sectionCard}>
                  <div className={styles.sectionHeader}>
                    <div>
                      <h3 className={styles.sectionTitle}>
                        Church Position &amp; Tenure
                      </h3>
                      <p className={styles.computedTenure}>
                        Duration: {computedSpan}
                      </p>
                    </div>

                    <div className={styles.segmentSwitchInline}>
                      <button
                        type="button"
                        onClick={() => setIsTermEnded(false)}
                        className={styles.segmentBtnNavy(!isTermEnded)}
                      >
                        Currently Serving
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsTermEnded(true)}
                        className={styles.segmentBtnGold(isTermEnded)}
                      >
                        Ended / Replaced
                      </button>
                    </div>
                  </div>

                  <div className={styles.gridTwo}>
                    <div>
                      <label htmlFor="mem-position" className={styles.fieldLabel}>
                        Church Position
                      </label>
                      <select
                        id="mem-position"
                        value={position}
                        onChange={(e) =>
                          setPosition(e.target.value as ChurchPosition)
                        }
                        className={styles.inputBase}
                      >
                        {POSITIONS.map((pos) => (
                          <option key={pos} value={pos}>
                            {pos}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="mem-start-date" className={styles.fieldLabel}>
                        Service Start Date
                      </label>
                      <input
                        id="mem-start-date"
                        type="date"
                        value={serviceStartDate}
                        onChange={(e) => setServiceStartDate(e.target.value)}
                        className={styles.inputMono}
                      />
                    </div>

                    {isTermEnded && (
                      <>
                        <div>
                          <label htmlFor="mem-end-date" className={styles.fieldLabel}>
                            Service End Date
                          </label>
                          <input
                            id="mem-end-date"
                            type="date"
                            value={serviceEndDate}
                            onChange={(e) => setServiceEndDate(e.target.value)}
                            className={styles.inputMono}
                          />
                        </div>
                        <div>
                          <label htmlFor="mem-replaced-by" className={styles.fieldLabel}>
                            Replaced By (Successor)
                          </label>
                          <input
                            id="mem-replaced-by"
                            type="text"
                            value={replacedBy}
                            onChange={(e) => setReplacedBy(e.target.value)}
                            placeholder="e.g. Pastor Ricardo Pangilinan"
                            className={styles.inputBase}
                          />
                        </div>
                      </>
                    )}
                  </div>

                  {/* Prior Service History */}
                  <div className={styles.historySection}>
                    <div className={styles.historyHeader}>
                      <span className={styles.historyTitle}>
                        Prior Service History ({serviceHistory.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowAddTerm((v) => !v)}
                        className={styles.addTermBtn}
                      >
                        <Plus className={styles.addTermIcon} />
                        <span>Add Past Term</span>
                      </button>
                    </div>

                    {showAddTerm && (
                      <div className={styles.addTermForm}>
                        <div className={styles.addTermGridThree}>
                          <select
                            aria-label="Past term position"
                            value={histPosition}
                            onChange={(e) =>
                              setHistPosition(e.target.value as ChurchPosition)
                            }
                            className={styles.addTermInput}
                          >
                            {POSITIONS.map((p) => (
                              <option key={p} value={p}>
                                {p}
                              </option>
                            ))}
                          </select>
                          <input
                            aria-label="Past term start date"
                            type="date"
                            value={histStart}
                            onChange={(e) => setHistStart(e.target.value)}
                            className={styles.addTermInputMono}
                          />
                          <input
                            aria-label="Past term end date"
                            type="date"
                            value={histEnd}
                            onChange={(e) => setHistEnd(e.target.value)}
                            className={styles.addTermInputMono}
                          />
                        </div>
                        <div className={styles.addTermGridTwo}>
                          <input
                            type="text"
                            value={histReplacedBy}
                            onChange={(e) => setHistReplacedBy(e.target.value)}
                            placeholder="Replaced by (optional)"
                            className={styles.addTermInput}
                          />
                          <input
                            type="text"
                            value={histNotes}
                            onChange={(e) => setHistNotes(e.target.value)}
                            placeholder="Notes (optional)"
                            className={styles.addTermInput}
                          />
                        </div>
                        <div className={styles.addTermActions}>
                          <button
                            type="button"
                            onClick={() => setShowAddTerm(false)}
                            className={styles.addTermCancelBtn}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleAddHistoryTerm}
                            className={styles.addTermSaveBtn}
                          >
                            Add Term
                          </button>
                        </div>
                      </div>
                    )}

                    {serviceHistory.length > 0 && (
                      <div className={styles.historyList}>
                        {serviceHistory.map((term) => (
                          <div key={term.id} className={styles.historyItem}>
                            <div>
                              <span className={styles.historyPos}>
                                {term.position}
                              </span>{' '}
                              ·{' '}
                              <span className={styles.historySpan}>
                                {formatServiceSpan(
                                  term.startDate,
                                  term.endDate,
                                  REFERENCE_TODAY
                                )}
                              </span>
                              {term.replacedBy && (
                                <span className={styles.historyReplaced}>
                                  · Replaced by {term.replacedBy}
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => setPendingRemoveTerm(term)}
                              className={styles.historyRemoveBtn}
                              aria-label="Remove term"
                            >
                              <Trash2 className={styles.addTermIcon} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>

                {/* Member Activity Status */}
                <section className={styles.statusCard}>
                  <div className={styles.statusHeader}>
                    <div>
                      <h3 className={styles.sectionTitle}>
                        Member Activity Status
                      </h3>
                      <p className={styles.sectionHint}>
                        Set whether the member is currently active in the fellowship
                      </p>
                    </div>
                    <div className={styles.segmentSwitchInline}>
                      <button
                        type="button"
                        onClick={() => setStatus('Active')}
                        className={styles.statusBtnActive(status === 'Active')}
                      >
                        Active
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatus('Inactive')}
                        className={styles.statusBtnInactive(status === 'Inactive')}
                      >
                        Inactive
                      </button>
                    </div>
                  </div>

                  {status === 'Inactive' && (
                    <div className={styles.inactiveGrid}>
                      <div>
                        <label htmlFor="mem-inactive-reason" className={styles.fieldLabel}>
                          Inactive Reason
                        </label>
                        <select
                          id="mem-inactive-reason"
                          value={inactiveReason}
                          onChange={(e) =>
                            setInactiveReason(e.target.value as InactiveReason)
                          }
                          className={styles.inputBase}
                        >
                          <option value="Deceased">Deceased (Patay)</option>
                          <option value="Transferred">
                            Transferred (Ning Transfer)
                          </option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="mem-inactive-date" className={styles.fieldLabel}>
                          Effective Date
                        </label>
                        <input
                          id="mem-inactive-date"
                          type="date"
                          value={inactiveDate}
                          onChange={(e) => setInactiveDate(e.target.value)}
                          className={styles.inputMono}
                        />
                      </div>
                      <div className={styles.inactiveNotesCol}>
                        <label htmlFor="mem-inactive-notes" className={styles.fieldLabel}>
                          Pastoral Notes
                        </label>
                        <input
                          id="mem-inactive-notes"
                          type="text"
                          value={inactiveNotes}
                          onChange={(e) => setInactiveNotes(e.target.value)}
                          placeholder="Optional notes (e.g. transferred church name)..."
                          className={styles.inputBase}
                        />
                      </div>
                    </div>
                  )}
                </section>
              </>
            )}
          </div>

          {/* Pinned Modal Footer */}
          <div className={styles.footerBar}>
            <div className={styles.footerNavGroup}>
              {activeTab !== 'personal' && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveTab(activeTab === 'role' ? 'family' : 'personal')
                  }
                  className={styles.stepNavBtn}
                >
                  <ChevronLeft className={styles.stepNavIcon} />
                  <span>Back</span>
                </button>
              )}
              {activeTab !== 'role' && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveTab(activeTab === 'personal' ? 'family' : 'role')
                  }
                  className={styles.stepNavBtn}
                >
                  <span>
                    {activeTab === 'personal'
                      ? 'Next: Family & Church'
                      : 'Next: Role & Status (Optional)'}
                  </span>
                  <ChevronRight className={styles.stepNavIcon} />
                </button>
              )}
            </div>

            <div className={styles.footerPrimaryGroup}>
              {!canSubmit && (
                <span className={styles.footerRequirementHint}>
                  {missingStepsHint}
                </span>
              )}
              <button
                type="button"
                onClick={onClose}
                className={styles.cancelBtn}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className={styles.submitBtn(canSubmit)}
              >
                {editingMember ? 'Save Changes' : 'Register Member'}
              </button>
            </div>
          </div>
        </form>
      </div>

      <ConfirmActionModal
        open={pendingRemoveTerm !== null}
        title="Remove Past Service Term?"
        message="Are you sure you want to remove this ministry term from the member's prior service history?"
        itemLabel={
          pendingRemoveTerm
            ? `${pendingRemoveTerm.position} · ${formatServiceSpan(
                pendingRemoveTerm.startDate,
                pendingRemoveTerm.endDate,
                REFERENCE_TODAY
              )}`
            : undefined
        }
        detailNote="Click Save Changes afterward to save this removal to the member record."
        confirmLabel="Yes, Remove Term"
        tone="danger"
        onCancel={() => setPendingRemoveTerm(null)}
        onConfirm={() => {
          if (!pendingRemoveTerm) return;
          setServiceHistory((prev) =>
            prev.filter((t) => t.id !== pendingRemoveTerm.id)
          );
          setPendingRemoveTerm(null);
        }}
      />
    </div>
  );
};
