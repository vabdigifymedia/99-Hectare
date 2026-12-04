import React, { useState, useEffect, useRef } from 'react';
import {
  Save,
  CheckCircle2,
  Building2,
  BadgeCheck,
  MapPin,
  FileText,
  Upload,
  Send,
  ShieldCheck,
  AlertCircle,
  Loader2,
  User,
  Phone,
  Mail,
  Globe,
  ArrowRight,
  Camera,
  X,
} from 'lucide-react';
import {
  agentsService,
  authService,
  usersService,
  tokenStorage,
  AgentResponse,
  UserResponse,
  ApiError,
} from '../../api';
import {
  AgentVerificationMeta,
  getAgentVerificationMeta,
  saveAgentVerificationMeta,
  appendAgentVerificationHistory,
  getAgentProfileCompletionPct,
  resolveVerificationStage,
} from '../../utils/agentVerification';

interface AgentProfileViewProps {
  onNavigateRoute?: (route: string) => void;
  onAgentUpdated?: (agent: AgentResponse) => void;
}

export const AgentProfileView: React.FC<AgentProfileViewProps> = ({
  onNavigateRoute,
  onAgentUpdated,
}) => {
  const [meUser, setMeUser] = useState<UserResponse | null>(null);
  const [agent, setAgent] = useState<AgentResponse | null>(null);
  const [hasAgentProfile, setHasAgentProfile] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [reraNumber, setReraNumber] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [website, setWebsite] = useState('');
  const [officeAddress, setOfficeAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [bio, setBio] = useState('');

  const [reraDocumentName, setReraDocumentName] = useState('');
  const [idDocumentName, setIdDocumentName] = useState('');
  const [verificationDocumentUrl, setVerificationDocumentUrl] = useState('');

  const [metaState, setMetaState] = useState<AgentVerificationMeta>({});
  const [loading, setLoading] = useState(true);
  const [savingMode, setSavingMode] = useState<'draft' | 'submit' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [draftNotice, setDraftNotice] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const reraDocInputRef = useRef<HTMLInputElement>(null);
  const idDocInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!tokenStorage.getAccess()) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [meRes, agRes] = await Promise.allSettled([
          authService.me(),
          agentsService.getMe(),
        ]);

        if (cancelled) return;

        let loadedUser: UserResponse | null = null;
        if (meRes.status === 'fulfilled' && meRes.value.data) {
          loadedUser = meRes.value.data;
          setMeUser(loadedUser);
          setFullName(loadedUser.full_name || '');
          setPhone(loadedUser.phone || '');
          setEmail(loadedUser.email || '');
        }

        if (agRes.status === 'fulfilled' && agRes.value.data) {
          const ag = agRes.value.data;
          setAgent(ag);
          setHasAgentProfile(true);
          setCompanyName(ag.agency_name || ag.company_name || '');
          setReraNumber(ag.rera_registration_number || '');
          setLicenseNumber(ag.license_number || '');
          setExperienceYears(
            ag.experience_years != null ? String(ag.experience_years) : ''
          );
          setWebsite(ag.website || '');
          setBio(ag.description || '');
          if (ag.phone) setPhone(ag.phone);
          if (ag.email) setEmail(ag.email);
          if (ag.profile_image) setProfileImage(ag.profile_image);

          const meta = getAgentVerificationMeta(ag.id);
          setMetaState(meta);
          setOfficeAddress(meta.officeAddress || '');
          setCity(meta.city || '');
          setStateName(meta.state || '');
          setReraDocumentName(meta.reraDocumentName || '');
          setIdDocumentName(meta.idDocumentName || '');
          setVerificationDocumentUrl(ag.verification_document || '');
        } else if (loadedUser?.id) {
          const fallbackMeta = getAgentVerificationMeta(loadedUser.id);
          setMetaState(fallbackMeta);
          setOfficeAddress(fallbackMeta.officeAddress || '');
          setCity(fallbackMeta.city || '');
          setStateName(fallbackMeta.state || '');
          setReraDocumentName(fallbackMeta.reraDocumentName || '');
          setIdDocumentName(fallbackMeta.idDocumentName || '');
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : 'Failed to load your Agent profile.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError('Profile photo must be smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfileImage(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDocSelect = (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'rera' | 'id'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Verification document must be smaller than 5 MB.');
      return;
    }
    const label = `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
    if (kind === 'rera') {
      setReraDocumentName(label);
    } else {
      setIdDocumentName(label);
    }
    setError(null);
  };

  const persistProfile = async (mode: 'draft' | 'submit') => {
    setError(null);
    setDraftNotice(null);
    setSubmittedNotice(false);

    if (mode === 'submit') {
      const missing: string[] = [];
      if (!fullName.trim()) missing.push('Full Legal Name');
      if (!phone.trim() || phone.trim().length < 7) missing.push('Mobile Number');
      if (!email.trim() || !email.includes('@')) missing.push('Email Address');
      if (!companyName.trim()) missing.push('Agency / Company Name');
      if (!officeAddress.trim()) missing.push('Business Address');
      if (!city.trim()) missing.push('City');
      if (!reraNumber.trim()) missing.push('RERA Registration Number');
      if (!bio.trim()) missing.push('Professional Bio');
      if (!reraDocumentName.trim() && !idDocumentName.trim() && !verificationDocumentUrl.trim()) {
        missing.push('RERA or Identity Verification Document');
      }
      if (missing.length > 0) {
        setError(
          `Please complete all required verification details before submitting: ${missing.join(', ')}.`
        );
        return;
      }
    }

    setSavingMode(mode);
    try {
      // 1. Update core user account details (Full Name & Mobile Number)
      try {
        const userPayload: { full_name?: string; phone?: string } = {};
        if (fullName.trim()) userPayload.full_name = fullName.trim();
        if (phone.trim()) userPayload.phone = phone.trim();
        if (Object.keys(userPayload).length > 0) {
          const updatedUser = await usersService.updateMe(userPayload);
          if (updatedUser.data) setMeUser(updatedUser.data);
        }
      } catch {
        // Continue saving agent profile even if user endpoint ignores optional patch
      }

      // 2. Create or update Agent profile on backend
      const parsedExp = experienceYears.trim() ? Number(experienceYears) : undefined;
      const agentPayload = {
        agency_name: companyName.trim() || undefined,
        description: bio.trim() || undefined,
        license_number: licenseNumber.trim() || undefined,
        experience_years:
          parsedExp !== undefined && !Number.isNaN(parsedExp) ? parsedExp : undefined,
        rera_registration_number: reraNumber.trim() || undefined,
        phone: phone.trim() || undefined,
        email: email.trim().toLowerCase() || undefined,
        website: website.trim() || undefined,
        profile_image: profileImage.trim() || undefined,
      };

      let savedAgent: AgentResponse | undefined;
      if (hasAgentProfile) {
        const res = await agentsService.updateMe(agentPayload);
        savedAgent = res.data;
      } else {
        try {
          const res = await agentsService.createProfile(agentPayload);
          savedAgent = res.data;
          setHasAgentProfile(true);
        } catch (createErr) {
          if (createErr instanceof ApiError && createErr.status === 400) {
            const res = await agentsService.updateMe(agentPayload);
            savedAgent = res.data;
            setHasAgentProfile(true);
          } else {
            throw createErr;
          }
        }
      }

      if (savedAgent) {
        setAgent(savedAgent);
        if (onAgentUpdated) onAgentUpdated(savedAgent);
      }

      const targetMetaId = savedAgent?.id || agent?.id || meUser?.id;
      const previousStatus = (savedAgent?.verification_status || agent?.verification_status || 'PENDING').toUpperCase();
      const wasRejected = previousStatus === 'REJECTED' || previousStatus === 'SUSPENDED';

      const nextMeta = saveAgentVerificationMeta(targetMetaId, {
        officeAddress: officeAddress.trim(),
        city: city.trim(),
        state: stateName.trim(),
        reraDocumentName: reraDocumentName.trim(),
        idDocumentName: idDocumentName.trim(),
        ...(mode === 'submit'
          ? {
              submittedAt: metaState.submittedAt || new Date().toISOString(),
              resubmitted: wasRejected || metaState.resubmitted,
              rejectionReason: wasRejected ? undefined : metaState.rejectionReason,
              requiredCorrections: wasRejected ? undefined : metaState.requiredCorrections,
            }
          : {}),
      });
      setMetaState(nextMeta);

      if (mode === 'submit') {
        appendAgentVerificationHistory(
          targetMetaId,
          wasRejected ? 'Resubmitted for Verification' : 'Submitted for Verification',
          'Agent completed profile details & verification documents and submitted for Admin review.'
        );
        setSubmittedNotice(true);
      } else {
        setDraftNotice('Draft saved successfully. Complete remaining required fields and submit for verification when ready.');
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to save your Agent profile. Please try again.'
      );
    } finally {
      setSavingMode(null);
    }
  };

  const liveAgentSnapshot: AgentResponse | null = agent
    ? {
        ...agent,
        agency_name: companyName || agent.agency_name,
        rera_registration_number: reraNumber || agent.rera_registration_number,
        license_number: licenseNumber || agent.license_number,
        description: bio || agent.description,
        phone: phone || agent.phone,
        email: email || agent.email,
        verification_document:
          verificationDocumentUrl || agent.verification_document,
      }
    : null;

  const liveMetaSnapshot: AgentVerificationMeta = {
    ...metaState,
    officeAddress,
    city,
    state: stateName,
    reraDocumentName,
    idDocumentName,
  };

  const completionPct = getAgentProfileCompletionPct(
    liveAgentSnapshot,
    meUser
      ? { ...meUser, full_name: fullName || meUser.full_name, phone: phone || meUser.phone }
      : null,
    liveMetaSnapshot
  );
  const currentStage = resolveVerificationStage(agent, meUser, metaState);
  const isVerified = (agent?.verification_status || '').toUpperCase() === 'VERIFIED';

  if (loading) {
    return (
      <div className="p-12 text-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#1A73E8] mx-auto mb-3" />
        <p className="text-sm text-[#5F6368]">Loading your Agent profile...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#E8EAED] p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-bold text-[#202124]">My Agent Profile</h1>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                isVerified
                  ? 'bg-[#E6F4EA] text-[#1E8E3E] border-[#CEEAD6]'
                  : currentStage === 'Rejected' || currentStage === 'Resubmission Required'
                  ? 'bg-[#FCE8E6] text-[#C5221F] border-[#FAD2CF]'
                  : 'bg-[#FEF7E0] text-[#B06000] border-[#FEEFC3]'
              }`}
            >
              {currentStage}
            </span>
          </div>
          <p className="text-sm text-[#5F6368] mt-1">
            Complete your personal details, brokerage credentials, and verification documents for Admin review.
          </p>
        </div>
        <div className="min-w-[180px]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5F6368] mb-1">
            <span>Profile Completion</span>
            <span className="text-[#1A73E8]">{completionPct}%</span>
          </div>
          <div className="h-2 rounded-full bg-[#E8EAED] overflow-hidden">
            <div
              className="h-full bg-[#1A73E8] rounded-full transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Confirmation Banner after Submission */}
      {submittedNotice && (
        <div className="bg-[#E6F4EA] border border-[#CEEAD6] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-[#1E8E3E] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-[#137333]">
                Profile Submitted for Verification
              </h3>
              <p className="text-sm text-[#1E4620] mt-1">
                Your profile has been submitted successfully. Our team will review your details and documents. You will receive access to the Agent Portal once your account is verified.
              </p>
            </div>
          </div>
          {onNavigateRoute && (
            <button
              type="button"
              onClick={() => onNavigateRoute('/agent/verification')}
              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1E8E3E] hover:bg-[#137333] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Verification Status
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Admin Rejection / Correction Prompt */}
      {!isVerified && (metaState.rejectionReason || metaState.requiredCorrections) && (
        <div className="bg-[#FCE8E6] border border-[#FAD2CF] rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#C5221F] shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-bold text-[#A50E0E]">Action Required from Admin Review</p>
            {metaState.rejectionReason && (
              <p className="text-[#C5221F] mt-0.5">Reason: {metaState.rejectionReason}</p>
            )}
            {metaState.requiredCorrections && (
              <p className="text-[#5F6368] mt-1">
                Corrections requested: {metaState.requiredCorrections}
              </p>
            )}
          </div>
        </div>
      )}

      {draftNotice && (
        <div className="bg-[#E8F0FE] border border-[#D2E3FC] text-[#1967D2] px-4 py-3 rounded-lg text-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{draftNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setDraftNotice(null)}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="bg-[#FCE8E6] border border-[#FAD2CF] text-[#C5221F] px-4 py-3 rounded-lg text-sm flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white rounded-xl border border-[#E8EAED] shadow-sm overflow-hidden">
        <div className="p-6 space-y-8">
          {/* 1. Personal & Contact Details + Photo */}
          <div>
            <h2 className="text-sm font-bold text-[#202124] uppercase tracking-wider mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-[#1A73E8]" />
              Personal & Contact Information
            </h2>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6 p-4 rounded-xl bg-[#F8F9FA] border border-[#E8EAED]">
              <div className="w-16 h-16 rounded-full bg-[#1A73E8] text-white font-bold text-xl flex items-center justify-center overflow-hidden shrink-0">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt={fullName || 'Agent Photo'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (fullName || companyName || 'AG').slice(0, 2).toUpperCase()
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#202124]">Profile Photo</p>
                <p className="text-xs text-[#5F6368] mt-0.5">
                  Upload a professional headshot or agency logo (JPG/PNG, max 2 MB).
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoSelect}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DADCE0] bg-white hover:bg-[#F1F3F4] text-xs font-semibold text-[#202124] cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#1A73E8]" />
                    Upload Photo
                  </button>
                  {profileImage && (
                    <button
                      type="button"
                      onClick={() => setProfileImage('')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#D93025] hover:bg-[#FCE8E6] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#5F6368] mb-1">
                  Full Legal Name <span className="text-[#D93025]">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#5F6368] absolute left-3 top-3" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Rajesh Kumar Sharma"
                    className="w-full pl-9 pr-3 py-2.5 border border-[#DADCE0] rounded-lg text-sm outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5F6368] mb-1">
                  Mobile Number <span className="text-[#D93025]">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#5F6368] absolute left-3 top-3" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +91 9876543210"
                    className="w-full pl-9 pr-3 py-2.5 border border-[#DADCE0] rounded-lg text-sm outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5F6368] mb-1">
                  Business Email Address <span className="text-[#D93025]">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#5F6368] absolute left-3 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="agent@company.com"
                    className="w-full pl-9 pr-3 py-2.5 border border-[#DADCE0] rounded-lg text-sm outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5F6368] mb-1">
                  Website (Optional)
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-[#5F6368] absolute left-3 top-3" />
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://youragency.com"
                    className="w-full pl-9 pr-3 py-2.5 border border-[#DADCE0] rounded-lg text-sm outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>
            </div>
          </div>

          <hr className="border-[#E8EAED]" />

          {/* 2. Agency & Regulatory Details */}
          <div>
            <h2 className="text-sm font-bold text-[#202124] uppercase tracking-wider mb-4 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#1A73E8]" />
              Agency, Location & RERA Credentials
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#5F6368] mb-1">
                  Agency / Company Name <span className="text-[#D93025]">*</span>
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Skyline Realty Partners"
                  className="w-full p-2.5 border border-[#DADCE0] rounded-lg text-sm outline-none focus:border-[#1A73E8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5F6368] mb-1">
                  RERA Registration Number <span className="text-[#D93025]">*</span>
                </label>
                <div className="relative">
                  <BadgeCheck className="w-4 h-4 text-[#5F6368] absolute left-3 top-3" />
                  <input
                    type="text"
                    value={reraNumber}
                    onChange={(e) => setReraNumber(e.target.value)}
                    placeholder="e.g. UPRERAAGT10992"
                    className="w-full pl-9 pr-3 py-2.5 border border-[#DADCE0] rounded-lg text-sm font-mono outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5F6368] mb-1">
                  Trade / Brokerage License Number
                </label>
                <input
                  type="text"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  placeholder="e.g. LIC-MH-44210"
                  className="w-full p-2.5 border border-[#DADCE0] rounded-lg text-sm font-mono outline-none focus:border-[#1A73E8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5F6368] mb-1">
                  Years of Real Estate Experience
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  placeholder="e.g. 8"
                  className="w-full p-2.5 border border-[#DADCE0] rounded-lg text-sm outline-none focus:border-[#1A73E8]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#5F6368] mb-1">
                  Business / Office Address <span className="text-[#D93025]">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#5F6368] absolute left-3 top-3" />
                  <input
                    type="text"
                    value={officeAddress}
                    onChange={(e) => setOfficeAddress(e.target.value)}
                    placeholder="Suite 402, Corporate Tower, Sector 62"
                    className="w-full pl-9 pr-3 py-2.5 border border-[#DADCE0] rounded-lg text-sm outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5F6368] mb-1">
                  Operating City <span className="text-[#D93025]">*</span>
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Noida / Gurugram"
                  className="w-full p-2.5 border border-[#DADCE0] rounded-lg text-sm outline-none focus:border-[#1A73E8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5F6368] mb-1">
                  State
                </label>
                <input
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="e.g. Uttar Pradesh"
                  className="w-full p-2.5 border border-[#DADCE0] rounded-lg text-sm outline-none focus:border-[#1A73E8]"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-[#5F6368] mb-1">
                Professional Bio & Market Specialization <span className="text-[#D93025]">*</span>
              </label>
              <div className="relative">
                <FileText className="w-4 h-4 text-[#5F6368] absolute left-3 top-3" />
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Describe your active localities, property segments (luxury apartments, commercial plots), and advisory experience..."
                  className="w-full pl-9 pr-3 py-2.5 border border-[#DADCE0] rounded-lg text-sm outline-none focus:border-[#1A73E8]"
                />
              </div>
            </div>
          </div>

          <hr className="border-[#E8EAED]" />

          {/* 3. Verification Documents */}
          <div>
            <h2 className="text-sm font-bold text-[#202124] uppercase tracking-wider mb-1 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#1A73E8]" />
              Verification Documents <span className="text-[#D93025]">*</span>
            </h2>
            <p className="text-xs text-[#5F6368] mb-4">
              Attach your RERA certificate and government-issued ID proof (PDF, JPG, PNG) so our compliance team can verify your brokerage account.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-dashed border-[#DADCE0] rounded-xl p-4 bg-[#F8F9FA]">
                <p className="text-xs font-bold text-[#202124]">
                  RERA Certificate / Agency License
                </p>
                <p className="text-[11px] text-[#5F6368] mt-0.5 truncate">
                  {reraDocumentName || 'No file selected'}
                </p>
                <input
                  ref={reraDocInputRef}
                  type="file"
                  accept=".pdf,image/*"
                  onChange={(e) => handleDocSelect(e, 'rera')}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => reraDocInputRef.current?.click()}
                  className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#DADCE0] hover:bg-[#F1F3F4] text-xs font-semibold text-[#1A73E8] cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {reraDocumentName ? 'Replace RERA Document' : 'Upload RERA Certificate'}
                </button>
              </div>

              <div className="border border-dashed border-[#DADCE0] rounded-xl p-4 bg-[#F8F9FA]">
                <p className="text-xs font-bold text-[#202124]">
                  Government Identity Proof (PAN / Aadhaar / Passport)
                </p>
                <p className="text-[11px] text-[#5F6368] mt-0.5 truncate">
                  {idDocumentName || 'No file selected'}
                </p>
                <input
                  ref={idDocInputRef}
                  type="file"
                  accept=".pdf,image/*"
                  onChange={(e) => handleDocSelect(e, 'id')}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => idDocInputRef.current?.click()}
                  className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#DADCE0] hover:bg-[#F1F3F4] text-xs font-semibold text-[#1A73E8] cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {idDocumentName ? 'Replace ID Document' : 'Upload Identity Document'}
                </button>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-[#E8EAED] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => persistProfile('draft')}
              disabled={savingMode !== null}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-[#DADCE0] bg-white hover:bg-[#F8F9FA] text-[#202124] text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
            >
              {savingMode === 'draft' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4 text-[#5F6368]" />
              )}
              Save Draft
            </button>

            <button
              type="button"
              onClick={() => persistProfile('submit')}
              disabled={savingMode !== null}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
            >
              {savingMode === 'submit' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              {isVerified ? 'Update Verified Profile' : 'Submit for Verification'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
