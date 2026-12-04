// ============================================================================
// 99 HECTARE — OFFICIAL INQUIRY CONTACT CONFIGURATION
// Routes Call & WhatsApp actions exclusively through the platform's
// Admin-configured official helpline number — never exposing personal agent or
// property owner phone numbers to customers.
// ============================================================================

import { useEffect, useState } from 'react';
import { adminSettingsService } from '../api/admin';

const OFFICIAL_PHONE_STORAGE_KEY = '99h_official_inquiry_phone';
const OFFICIAL_PHONE_UPDATED_EVENT = '99h:official-contact-updated';

let hasSyncedFromBackend = false;
let inflightSync: Promise<string> | null = null;

function sanitizeDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

function notifyOfficialPhoneUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OFFICIAL_PHONE_UPDATED_EVENT));
  }
}

/**
 * Returns the Admin-configured official 99 Hectare helpline number, or an
 * empty string if neither VITE_OFFICIAL_INQUIRY_PHONE nor Admin settings has
 * configured one. Never falls back to any agent/owner personal mobile number.
 */
export function getOfficialInquiryPhone(): string {
  try {
    const stored = localStorage.getItem(OFFICIAL_PHONE_STORAGE_KEY);
    if (stored && stored.trim()) {
      return stored.trim();
    }
  } catch {
    // ignore storage errors
  }

  const envPhone = (import.meta as any)?.env?.VITE_OFFICIAL_INQUIRY_PHONE;
  if (typeof envPhone === 'string' && envPhone.trim()) {
    return envPhone.trim();
  }

  return '';
}

export function setOfficialInquiryPhone(phone: string): string {
  const cleaned = phone.trim();
  try {
    if (cleaned) {
      localStorage.setItem(OFFICIAL_PHONE_STORAGE_KEY, cleaned);
    } else {
      localStorage.removeItem(OFFICIAL_PHONE_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
  hasSyncedFromBackend = true;
  notifyOfficialPhoneUpdated();
  return cleaned;
}

export async function syncOfficialInquiryPhoneFromBackend(force = false): Promise<string> {
  if (!force && hasSyncedFromBackend) {
    return getOfficialInquiryPhone();
  }
  if (!force && inflightSync) {
    return inflightSync;
  }

  inflightSync = adminSettingsService
    .getPublic()
    .then((res) => {
      const serverPhone = (res?.data?.official_inquiry_phone || '').trim();
      setOfficialInquiryPhone(serverPhone);
      return serverPhone || getOfficialInquiryPhone();
    })
    .catch(() => getOfficialInquiryPhone())
    .finally(() => {
      inflightSync = null;
    });

  return inflightSync;
}

export function getOfficialInquiryWhatsappDigits(): string {
  const phone = getOfficialInquiryPhone();
  if (!phone) return '';
  const digits = sanitizeDigits(phone);
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function hasOfficialInquiryContact(): boolean {
  return sanitizeDigits(getOfficialInquiryPhone()).length >= 7;
}

export function openOfficialCall(): boolean {
  const phone = getOfficialInquiryPhone();
  if (!phone || sanitizeDigits(phone).length < 7) return false;
  const telTarget = phone.startsWith('+') ? `+${sanitizeDigits(phone)}` : sanitizeDigits(phone);
  window.open(`tel:${telTarget}`, '_self');
  return true;
}

export function openOfficialWhatsApp(contextTitle: string, refId?: string | number): boolean {
  const digits = getOfficialInquiryWhatsappDigits();
  if (!digits || digits.length < 7) return false;
  const refTag = refId ? ` (Ref #99H-${refId})` : '';
  const msg = encodeURIComponent(
    `Hi 99 Hectare Inquiry Desk, I am interested in "${contextTitle}"${refTag}. Please share verified details and coordinate a response.`
  );
  window.open(`https://wa.me/${digits}?text=${msg}`, '_blank', 'noopener,noreferrer');
  return true;
}

/**
 * Reactive hook that syncs the official helpline from the backend and keeps
 * Call / WhatsApp buttons up to date across all browser sessions and tabs.
 */
export function useOfficialInquiryContact() {
  const [phone, setPhone] = useState<string>(() => getOfficialInquiryPhone());

  useEffect(() => {
    const refresh = () => setPhone(getOfficialInquiryPhone());
    window.addEventListener(OFFICIAL_PHONE_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);

    syncOfficialInquiryPhoneFromBackend().then(refresh);

    return () => {
      window.removeEventListener(OFFICIAL_PHONE_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const isReady = sanitizeDigits(phone).length >= 7;

  return {
    phone,
    isReady,
    openCall: openOfficialCall,
    openWhatsApp: openOfficialWhatsApp,
  };
}
