import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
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
import { ChurchMasthead } from './ChurchMasthead';
import { memberModalStyles as styles } from '../styles/MemberModal.styles';

interface MemberModalProps {
  open: boolean;
  editingMember: Member | null;
  existingFamilies: Array<{ familyId: string; familyName: string; address: string }>;
  churchSettings?: ChurchSettings;
  onClose: () => void;
  onSave: (data: Omit<Member, 'id' | 'qrCode'>, existingId?: string) => void;
}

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

  // Church Office Use fields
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

  useEffect(() => {
    if (!open) return;
    setShowAddTerm(false);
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
      setSelectedFamilyId(existingFamilies[0]?.familyId || '');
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) return;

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
    <div className={styles.backdrop}>
      <div className={styles.dialog}>
        {/* Official Church Membership Data Form Masthead */}
        <div className={styles.mastheadWrap}>
          <button
            type="button"
            onClick={onClose}
            className={styles.closeBtn}
            aria-label="Close registration modal"
          >
            <X className={styles.closeIcon} />
          </button>

          <div className={styles.mastheadInner}>
            <ChurchMasthead settings={activeSettings} variant="form" />
          </div>

          <div className={styles.formTitleRow}>
            <span className={styles.formTitleText}>
              CHURCH MEMBERSHIP DATA FORM
            </span>
            {editingMember && (
              <span className={styles.editingBadge}>
                · Editing {editingMember.qrCode}
              </span>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className={styles.formBody}>
          {/* Full Name & Preferred Name */}
          <div className={styles.gridThree}>
            <div>
              <label className={styles.fieldLabel}>
                First Name *
              </label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="e.g. Gabriel"
                className={styles.inputBase}
              />
            </div>
            <div>
              <label className={styles.fieldLabel}>
                Last Name *
              </label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="e.g. Pangilinan"
                className={styles.inputBase}
              />
            </div>
            <div>
              <label className={styles.fieldLabel}>
                Preferred Name
              </label>
              <input
                type="text"
                value={preferredName}
                onChange={(e) => setPreferredName(e.target.value)}
                placeholder="Nickname / preferred name"
                className={styles.inputBase}
              />
            </div>
          </div>

          {/* Date of Birth, Sex, Marital Status */}
          <div className={styles.gridThree}>
            <div>
              <label className={styles.fieldLabel}>
                Date of Birth *
              </label>
              <input
                type="date"
                required
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                className={styles.inputMono}
              />
            </div>

            <div>
              <span className={styles.fieldLabel}>
                Sex
              </span>
              <div className={styles.sexGroupBox}>
                {(['Male', 'Female'] as const).map((option) => (
                  <label
                    key={option}
                    className={styles.sexOptionLabel}
                  >
                    <input
                      type="checkbox"
                      checked={sex === option}
                      onChange={() =>
                        setSex((prev) => (prev === option ? '' : option))
                      }
                      className={styles.sexCheckbox}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className={styles.fieldLabel}>
                Marital Status
              </label>
              <select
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

          {/* Address */}
          <div>
            <label className={styles.fieldLabel}>
              Address *
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street, Barangay, Pagadian City"
              className={styles.inputBase}
            />
          </div>

          {/* Phone & Email */}
          <div className={styles.gridTwo}>
            <div>
              <label className={styles.fieldLabel}>
                Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0917-123-4567"
                className={styles.inputMono}
              />
            </div>
            <div>
              <label className={styles.fieldLabel}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="member@email.com"
                className={styles.inputBase}
              />
            </div>
          </div>

          {/* Emergency Contact and Phone */}
          <div>
            <label className={styles.fieldLabel}>
              Emergency Contact and Phone
            </label>
            <input
              type="text"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              placeholder="Name & contact number (e.g. Maria Dela Cruz · 0917-555-0143)"
              className={styles.inputBase}
            />
          </div>

          {/* Date Joined & Baptism Date */}
          <div className={styles.gridTwo}>
            <div>
              <label className={styles.fieldLabel}>
                Date Joined
              </label>
              <input
                type="date"
                value={joinedDate}
                onChange={(e) => setJoinedDate(e.target.value)}
                className={styles.inputMono}
              />
            </div>
            <div>
              <label className={styles.fieldLabel}>
                Baptism Date
              </label>
              <input
                type="date"
                value={baptismDate}
                onChange={(e) => setBaptismDate(e.target.value)}
                className={styles.inputMono}
              />
            </div>
          </div>

          {/* Ministry / Service Interests */}
          <div className={styles.interestsSection}>
            <label className={styles.fieldLabelCompact}>
              Ministry / Service Interests
            </label>
            <input
              type="text"
              value={ministryInterests}
              onChange={(e) => setMinistryInterests(e.target.value)}
              placeholder="e.g. Worship & Music, Sunday School, Youth Ministry..."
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

          {/* FOR CHURCH OFFICE USE */}
          <div className={styles.officeSection}>
            <div className={styles.officeBadgeRow}>
              <span className={styles.officeBadge}>
                For Church Office Use
              </span>
            </div>

            {/* Family Household & Membership Status */}
            <div className={styles.officeSubCard}>
              <div className={styles.officeSubHeader}>
                <span className={styles.officeSubTitle}>
                  Family Household & Classification
                </span>
                <div className={styles.segmentSwitch}>
                  <button
                    type="button"
                    onClick={() => setFamilyMode('new')}
                    className={styles.segmentBtnNavy(familyMode === 'new')}
                  >
                    New Family
                  </button>
                  <button
                    type="button"
                    onClick={() => setFamilyMode('existing')}
                    className={styles.segmentBtnNavy(familyMode === 'existing')}
                  >
                    Existing Family
                  </button>
                </div>
              </div>

              <div className={styles.officeGridThree}>
                <div>
                  {familyMode === 'existing' ? (
                    <select
                      aria-label="Select existing family"
                      value={selectedFamilyId}
                      onChange={(e) => {
                        setSelectedFamilyId(e.target.value);
                        const fam = existingFamilies.find(
                          (f) => f.familyId === e.target.value
                        );
                        if (fam && !editingMember) setAddress(fam.address);
                      }}
                      className={styles.officeInput}
                    >
                      {existingFamilies.map((f) => (
                        <option key={f.familyId} value={f.familyId}>
                          {f.familyName}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={newFamilyName}
                      onChange={(e) => setNewFamilyName(e.target.value)}
                      placeholder={
                        lastName
                          ? `${lastName} Family`
                          : 'Family name (e.g. Dela Cruz Family)'
                      }
                      className={styles.officeInput}
                    />
                  )}
                </div>

                <div>
                  <select
                    aria-label="Household role"
                    value={householdRole}
                    onChange={(e) =>
                      setHouseholdRole(
                        e.target.value as Member['householdRole']
                      )
                    }
                    className={styles.officeInput}
                  >
                    <option value="Head">Head of Family</option>
                    <option value="Spouse">Spouse</option>
                    <option value="Child">Child</option>
                    <option value="Relative">Relative</option>
                    <option value="Individual">Individual</option>
                  </select>
                </div>

                <div>
                  <select
                    aria-label="Membership status"
                    value={membershipStatus}
                    onChange={(e) =>
                      setMembershipStatus(
                        e.target.value as MembershipClassification
                      )
                    }
                    className={styles.officeInput}
                  >
                    {MEMBERSHIP_STATUSES.map((ms) => (
                      <option key={ms} value={ms}>
                        {ms}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Pastor / Position & Whole Service Duration until Replaced */}
            <div className={styles.officeSubCardLg}>
              <div className={styles.officeSubHeader}>
                <div>
                  <span className={styles.officeTenureTitle}>
                    Pastor / Position & Full Duration of Service
                  </span>
                  <p className={styles.computedTenure}>
                    Computed Tenure: {computedSpan}
                  </p>
                </div>
                <div className={styles.segmentSwitch}>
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

              <div className={styles.officeGridTwo}>
                <div>
                  <label className={styles.fieldLabel}>
                    Pastor / Position
                  </label>
                  <select
                    value={position}
                    onChange={(e) =>
                      setPosition(e.target.value as ChurchPosition)
                    }
                    className={styles.officeInput}
                  >
                    {POSITIONS.map((pos) => (
                      <option key={pos} value={pos}>
                        {pos}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={styles.fieldLabel}>
                    Service Start Date
                  </label>
                  <input
                    type="date"
                    value={serviceStartDate}
                    onChange={(e) => setServiceStartDate(e.target.value)}
                    className={styles.officeInputMono}
                  />
                </div>

                {isTermEnded && (
                  <>
                    <div>
                      <label className={styles.fieldLabel}>
                        Service End Date (Replaced Date)
                      </label>
                      <input
                        type="date"
                        value={serviceEndDate}
                        onChange={(e) => setServiceEndDate(e.target.value)}
                        className={styles.officeInputMono}
                      />
                    </div>
                    <div>
                      <label className={styles.fieldLabel}>
                        Replaced By (Successor Name)
                      </label>
                      <input
                        type="text"
                        value={replacedBy}
                        onChange={(e) => setReplacedBy(e.target.value)}
                        placeholder="e.g. Pastor Ricardo Pangilinan"
                        className={styles.officeInput}
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Past / Multi-Term Service History Log */}
              <div className={styles.historySection}>
                <div className={styles.historyHeader}>
                  <span className={styles.historyTitle}>
                    Prior / Full Service History ({serviceHistory.length} term
                    {serviceHistory.length === 1 ? '' : 's'})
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
                        type="date"
                        value={histStart}
                        onChange={(e) => setHistStart(e.target.value)}
                        className={styles.addTermInputMono}
                      />
                      <input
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
                        placeholder="Notes (e.g. transition details)"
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
                          onClick={() =>
                            setServiceHistory((prev) =>
                              prev.filter((t) => t.id !== term.id)
                            )
                          }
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
            </div>

            {/* Active / Inactive Menu */}
            <div className={styles.statusCard}>
              <div className={styles.statusHeader}>
                <span className={styles.officeSubTitle}>
                  Member Activity Status
                </span>
                <div className={styles.statusSegmentSwitch}>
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
                    <label className={styles.fieldLabel}>
                      Inactive Reason
                    </label>
                    <select
                      value={inactiveReason}
                      onChange={(e) =>
                        setInactiveReason(e.target.value as InactiveReason)
                      }
                      className={styles.inactiveSelect}
                    >
                      <option value="Deceased">Deceased (Patay)</option>
                      <option value="Transferred">
                        Transferred (Ning Transfer)
                      </option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className={styles.fieldLabel}>
                      Effective Date
                    </label>
                    <input
                      type="date"
                      value={inactiveDate}
                      onChange={(e) => setInactiveDate(e.target.value)}
                      className={styles.inactiveInputMono}
                    />
                  </div>
                  <div className={styles.inactiveNotesCol}>
                    <input
                      type="text"
                      value={inactiveNotes}
                      onChange={(e) => setInactiveNotes(e.target.value)}
                      placeholder="Optional pastoral notes (e.g. transferred church name)..."
                      className={styles.inactiveNotesInput}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className={styles.footerRow}>
            <button
              type="button"
              onClick={onClose}
              className={styles.cancelBtn}
            >
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn}>
              {editingMember ? 'Save Changes' : 'Register Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
