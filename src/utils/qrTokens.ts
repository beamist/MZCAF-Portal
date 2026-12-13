import { ChurchEvent, Member, SundayService } from '../types/church';

export type QrSessionTarget =
  | {
      kind: 'sunday';
      date: string;
      label: string;
      token: string;
    }
  | {
      kind: 'event';
      eventId: string;
      title: string;
      date: string;
      token: string;
    };

const TOKEN_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomTokenSuffix(length = 4): string {
  let out = '';
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < length; i++) {
      out += TOKEN_ALPHABET[bytes[i] % TOKEN_ALPHABET.length];
    }
    return out;
  }
  for (let i = 0; i < length; i++) {
    out += TOKEN_ALPHABET[Math.floor(Math.random() * TOKEN_ALPHABET.length)];
  }
  return out;
}

export function deterministicTokenSuffix(seedKey: string, length = 4): string {
  let hash = 2166136261;
  for (let i = 0; i < seedKey.length; i++) {
    hash ^= seedKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let val = hash >>> 0;
  let out = '';
  for (let i = 0; i < length; i++) {
    out += TOKEN_ALPHABET[val % TOKEN_ALPHABET.length];
    val = Math.floor(val / TOKEN_ALPHABET.length) + i * 7 + 13;
  }
  return out;
}

export function generateSessionQrToken(
  kind: 'sunday' | 'event',
  dateOrId: string
): string {
  const compact = dateOrId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8).toUpperCase();
  const prefix = kind === 'sunday' ? 'SUN' : 'EVT';
  return `MZCAF-${prefix}-${compact}-${randomTokenSuffix(4)}`;
}

export function getSundayQrToken(service: Pick<SundayService, 'date' | 'qrToken'>): string {
  if (service.qrToken && service.qrToken.startsWith('MZCAF-SUN-')) {
    return service.qrToken;
  }
  const compact = service.date.replace(/-/g, '');
  return `MZCAF-SUN-${compact}-${deterministicTokenSuffix(service.date)}`;
}

export function getEventQrToken(event: Pick<ChurchEvent, 'id' | 'date' | 'qrToken'>): string {
  if (event.qrToken && event.qrToken.trim()) {
    return event.qrToken;
  }
  const compact = event.date.replace(/-/g, '');
  return `MZCAF-EVT-${compact}-${deterministicTokenSuffix(`${event.id}-${event.date}`)}`;
}

export function buildMemberSessionQrPayload(
  member: Pick<Member, 'qrCode'>,
  target: QrSessionTarget
): string {
  if (target.kind === 'sunday') {
    return `MZCAF-PASS|SUN|${target.date}|${target.token}|${member.qrCode}`;
  }
  return `MZCAF-PASS|EVT|${target.eventId}|${target.token}|${member.qrCode}`;
}

export function buildSessionCheckInUrl(
  origin: string,
  target: QrSessionTarget
): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const sessionKey = target.kind === 'sunday' ? target.date : target.eventId;
  const params = new URLSearchParams({
    checkin: '1',
    kind: target.kind,
    session: sessionKey,
    token: target.token,
  });
  return `${cleanOrigin}/?${params.toString()}`;
}

export type ParsedQrScan =
  | {
      type: 'session-pass';
      kind: 'sunday' | 'event';
      sessionKey: string; // sunday date or eventId
      token: string;
      memberQrCode: string;
    }
  | {
      type: 'manual-lookup';
      query: string;
    };

export function parseScannedQrInput(raw: string): ParsedQrScan {
  const trimmed = raw.trim();
  if (trimmed.startsWith('MZCAF-PASS|')) {
    const parts = trimmed.split('|');
    if (parts.length >= 5) {
      const tag = parts[1];
      const sessionKey = parts[2];
      const token = parts[3];
      const memberQrCode = parts.slice(4).join('|');
      if ((tag === 'SUN' || tag === 'EVT') && sessionKey && token && memberQrCode) {
        return {
          type: 'session-pass',
          kind: tag === 'SUN' ? 'sunday' : 'event',
          sessionKey,
          token,
          memberQrCode,
        };
      }
    }
  }
  return {
    type: 'manual-lookup',
    query: trimmed,
  };
}
