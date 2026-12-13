import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import nodemailer from 'nodemailer';

const PORT = 3000;
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, '.data');
const AUTH_STORE_FILE = path.resolve(DATA_DIR, 'admin-auth.json');
const CHECKIN_STORE_FILE = path.resolve(DATA_DIR, 'checkin-store.json');
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');

// Enforce strict directory confinement for server-side stores
if (
  !AUTH_STORE_FILE.startsWith(DATA_DIR + path.sep) ||
  !CHECKIN_STORE_FILE.startsWith(DATA_DIR + path.sep)
) {
  throw new Error('Invalid server store path configuration');
}

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const MAX_LOGIN_ATTEMPTS = 8;
const LOCKOUT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_PUBLIC_CHECKIN_REQUESTS = 90;
const PUBLIC_RATE_WINDOW_MS = 60 * 1000; // 1 minute

// Signing secret read from env with ephemeral CSPRNG fallback in memory
const SESSION_SIGNING_SECRET =
  process.env.ADMIN_SESSION_SECRET?.trim() ||
  crypto.randomBytes(32).toString('hex');

function getPrivateIpv4Address(): string | null {
  const interfaces = Object.entries(os.networkInterfaces()).flatMap(
    ([name, addresses]) =>
      (addresses || [])
        .filter(
          (address) =>
            address.family === 'IPv4' &&
            !address.internal &&
            /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(
              address.address
            )
        )
        .map((address) => ({ name, address: address.address }))
  );
  const preferred = interfaces.find((item) =>
    /wi[- ]?fi|wireless/i.test(item.name)
  );
  return (preferred || interfaces[0])?.address || null;
}

function isLoopbackHostname(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  return (
    normalized === 'localhost' ||
    normalized === '127.0.0.1' ||
    normalized === '[::1]'
  );
}

function getCheckInOrigin(req: Request): string | null {
  const configuredUrl = process.env.APP_URL?.trim();
  if (configuredUrl) {
    try {
      const configured = new URL(configuredUrl);
      if (
        (configured.protocol === 'http:' || configured.protocol === 'https:') &&
        !isLoopbackHostname(configured.hostname)
      ) {
        return configured.origin;
      }
    } catch {
      // Fall back to the request host when APP_URL is not a valid URL.
    }
  }

  const host = req.get('host');
  if (!host) return null;
  let requestUrl: URL;
  try {
    requestUrl = new URL(`${req.protocol}://${host}`);
  } catch {
    return null;
  }
  if (isLoopbackHostname(requestUrl.hostname)) {
    const lanAddress = getPrivateIpv4Address();
    if (!lanAddress) return null;
    return `${requestUrl.protocol}//${lanAddress}:${requestUrl.port || PORT}`;
  }
  return requestUrl.origin;
}

interface StoredAdminCredential {
  username: string;
  adminName: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

interface SessionRecord {
  jti: string;
  username: string;
  adminName: string;
  expiresAt: number;
}

interface RateLimitEntry {
  failures: number;
  resetAt: number;
}

const activeSessions = new Map<string, SessionRecord>();
const loginAttempts = new Map<string, RateLimitEntry>();
const publicCheckInLimits = new Map<string, RateLimitEntry>();

interface CheckInMemberRef {
  id: string;
  fullName: string;
  familyId: string;
  familyName: string;
  qrCode: string;
  status: 'Active' | 'Inactive';
}

interface CheckInSundayRef {
  date: string;
  serviceType: string;
  qrToken: string;
  presentMemberIds: string[];
}

interface CheckInEventRef {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  qrToken: string;
  presentMemberIds: string[];
}

interface CheckInStore {
  churchName: string;
  sundayServiceTime: string;
  members: CheckInMemberRef[];
  sundays: Record<string, CheckInSundayRef>;
  events: Record<string, CheckInEventRef>;
  updatedAt: string;
}

function readCheckInStore(): CheckInStore {
  const empty: CheckInStore = {
    churchName: 'Mount Zion Christian Alliance Fellowship',
    sundayServiceTime: '9:00 AM',
    members: [],
    sundays: {},
    events: {},
    updatedAt: '',
  };
  try {
    if (!fs.existsSync(CHECKIN_STORE_FILE)) return empty;
    const raw = fs.readFileSync(CHECKIN_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CheckInStore>;
    return {
      churchName:
        typeof parsed.churchName === 'string' && parsed.churchName
          ? parsed.churchName
          : empty.churchName,
      sundayServiceTime:
        typeof parsed.sundayServiceTime === 'string' && parsed.sundayServiceTime
          ? parsed.sundayServiceTime
          : empty.sundayServiceTime,
      members: Array.isArray(parsed.members) ? parsed.members : [],
      sundays:
        parsed.sundays && typeof parsed.sundays === 'object'
          ? parsed.sundays
          : {},
      events:
        parsed.events && typeof parsed.events === 'object' ? parsed.events : {},
      updatedAt:
        typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return empty;
  }
}

function writeCheckInStore(store: CheckInStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
  fs.writeFileSync(CHECKIN_STORE_FILE, JSON.stringify(store), {
    encoding: 'utf8',
    mode: 0o600,
  });
}

let checkInStore: CheckInStore = readCheckInStore();

function checkPublicRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = publicCheckInLimits.get(ip);
  if (!entry || now >= entry.resetAt) {
    publicCheckInLimits.set(ip, {
      failures: 1,
      resetAt: now + PUBLIC_RATE_WINDOW_MS,
    });
    return true;
  }
  if (entry.failures >= MAX_PUBLIC_CHECKIN_REQUESTS) {
    return false;
  }
  entry.failures += 1;
  return true;
}

function resolveSessionRecord(
  kind: unknown,
  sessionKey: unknown,
  token: unknown
):
  | {
      ok: true;
      kind: 'sunday' | 'event';
      sessionKey: string;
      title: string;
      date: string;
      time: string;
      location: string;
      presentMemberIds: string[];
    }
  | { ok: false; outdated: boolean; error: string } {
  if (
    (kind !== 'sunday' && kind !== 'event') ||
    typeof sessionKey !== 'string' ||
    !sessionKey.trim() ||
    typeof token !== 'string' ||
    !token.trim()
  ) {
    return {
      ok: false,
      outdated: false,
      error: 'Invalid QR check-in link.',
    };
  }

  const key = sessionKey.trim();
  const providedToken = token.trim();

  if (kind === 'sunday') {
    const srv = checkInStore.sundays[key];
    if (!srv) {
      return {
        ok: false,
        outdated: false,
        error: 'Sunday worship session not found.',
      };
    }
    if (!timingSafeTextEqual(providedToken, srv.qrToken)) {
      return {
        ok: false,
        outdated: true,
        error:
          'This QR code is outdated. Please scan the latest Sunday QR displayed at church.',
      };
    }
    return {
      ok: true,
      kind: 'sunday',
      sessionKey: srv.date,
      title: srv.serviceType || 'Sunday Worship Service',
      date: srv.date,
      time: checkInStore.sundayServiceTime || '9:00 AM',
      location: 'Main Sanctuary',
      presentMemberIds: srv.presentMemberIds,
    };
  }

  const ev = checkInStore.events[key];
  if (!ev) {
    return {
      ok: false,
      outdated: false,
      error: 'Church event session not found.',
    };
  }
  if (!timingSafeTextEqual(providedToken, ev.qrToken)) {
    return {
      ok: false,
      outdated: true,
      error:
        'This Event QR code is outdated. Please scan the latest QR displayed at the venue.',
    };
  }
  return {
    ok: true,
    kind: 'event',
    sessionKey: ev.id,
    title: ev.title,
    date: ev.date,
    time: ev.time || '9:00 AM',
    location: ev.location || 'MZCAF Main Sanctuary',
    presentMemberIds: ev.presentMemberIds,
  };
}

function getEnvPasscode(): string {
  return process.env.ADMIN_PASSCODE?.trim() || '';
}

function getEnvUsername(): string {
  return process.env.ADMIN_USERNAME?.trim() || 'admin';
}

function readStoredCredential(): StoredAdminCredential | null {
  try {
    if (!fs.existsSync(AUTH_STORE_FILE)) return null;
    const raw = fs.readFileSync(AUTH_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminCredential>;
    if (
      typeof parsed.username === 'string' &&
      typeof parsed.adminName === 'string' &&
      typeof parsed.salt === 'string' &&
      typeof parsed.passwordHash === 'string'
    ) {
      return parsed as StoredAdminCredential;
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredCredential(cred: StoredAdminCredential): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
  fs.writeFileSync(AUTH_STORE_FILE, JSON.stringify(cred, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  });
}

function hashPasswordScrypt(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPasswordScrypt(
  password: string,
  salt: string,
  expectedHashHex: string
): boolean {
  const actual = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function timingSafeTextEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signSessionToken(session: SessionRecord): string {
  const payload = Buffer.from(
    JSON.stringify({
      jti: session.jti,
      username: session.username,
      adminName: session.adminName,
      exp: session.expiresAt,
    }),
    'utf8'
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');

  return `${payload}.${sig}`;
}

function verifyBearerToken(authHeader: string | undefined): SessionRecord | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as Partial<SessionRecord & { exp: number }>;

    if (
      typeof parsed.jti !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }

    const active = activeSessions.get(parsed.jti);
    if (!active || active.expiresAt <= Date.now()) {
      activeSessions.delete(parsed.jti);
      return null;
    }
    return active;
  } catch {
    return null;
  }
}

function issueSession(username: string, adminName: string): {
  token: string;
  session: SessionRecord;
} {
  const jti = crypto.randomBytes(16).toString('hex');
  const session: SessionRecord = {
    jti,
    username,
    adminName,
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  activeSessions.set(jti, session);
  return { token: signSessionToken(session), session };
}

function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(ip: string): { blocked: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry) return { blocked: false, retryAfterSec: 0 };
  if (now >= entry.resetAt) {
    loginAttempts.delete(ip);
    return { blocked: false, retryAfterSec: 0 };
  }
  if (entry.failures >= MAX_LOGIN_ATTEMPTS) {
    return {
      blocked: true,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  return { blocked: false, retryAfterSec: 0 };
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now >= entry.resetAt) {
    loginAttempts.set(ip, { failures: 1, resetAt: now + LOCKOUT_WINDOW_MS });
  } else {
    entry.failures += 1;
  }
}

function clearFailedAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

interface AuthenticatedRequest extends Request {
  adminSession?: SessionRecord;
}

function requireAdminAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const session = verifyBearerToken(req.headers.authorization);
  if (!session) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  req.adminSession = session;
  next();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  const defaultJsonParser = express.json({ limit: '100kb' });
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.path === '/api/admin/checkin/sync') {
      next();
      return;
    }
    defaultJsonParser(req, res, next);
  });

  // Check current auth state & optional active token
  app.get('/api/admin/auth/status', (req: Request, res: Response) => {
    const envPasscode = getEnvPasscode();
    const stored = readStoredCredential();
    const hasConfiguredEnv = Boolean(envPasscode);
    const mode = hasConfiguredEnv || stored ? 'login' : 'setup';
    const session = verifyBearerToken(req.headers.authorization);

    res.json({
      mode,
      hasConfiguredEnv,
      authenticated: Boolean(session),
      adminName: session?.adminName || stored?.adminName || 'MZCAF Church Office',
      username: session?.username || (hasConfiguredEnv ? getEnvUsername() : stored?.username || 'admin'),
    });
  });

  // First-run admin setup/claim route (locks itself once claimed or env is configured)
  app.post('/api/admin/auth/setup', (req: Request, res: Response) => {
    const envPasscode = getEnvPasscode();
    const existing = readStoredCredential();

    if (envPasscode || existing) {
      res.status(409).json({
        error: 'Admin access has already been configured. Please sign in instead.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const rawUsername =
      typeof body?.username === 'string' ? body.username.trim() : 'admin';
    const rawAdminName =
      typeof body?.adminName === 'string'
        ? body.adminName.trim()
        : 'MZCAF Church Office';
    const password = typeof body?.password === 'string' ? body.password : '';
    const confirmPassword =
      typeof body?.confirmPassword === 'string' ? body.confirmPassword : '';

    if (!rawUsername || rawUsername.length < 3 || rawUsername.length > 40) {
      res.status(400).json({
        error: 'Username must be between 3 and 40 characters.',
      });
      return;
    }

    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        error: 'Admin password must be between 8 and 128 characters.',
      });
      return;
    }

    if (password !== confirmPassword) {
      res.status(400).json({
        error: 'Passwords do not match.',
      });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPasswordScrypt(password, salt);
    const nowIso = new Date().toISOString();

    const credential: StoredAdminCredential = {
      username: rawUsername.toLowerCase(),
      adminName: rawAdminName || 'MZCAF Church Office',
      salt,
      passwordHash,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    writeStoredCredential(credential);

    const { token, session } = issueSession(
      credential.username,
      credential.adminName
    );

    res.status(201).json({
      token,
      username: session.username,
      adminName: session.adminName,
      expiresAt: session.expiresAt,
      hasConfiguredEnv: false,
    });
  });

  // Admin Sign-In Route
  app.post('/api/admin/auth/login', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    const rateCheck = checkRateLimit(ip);
    if (rateCheck.blocked) {
      res.status(429).json({
        error: `Too many failed sign-in attempts. Please try again in ${Math.ceil(
          rateCheck.retryAfterSec / 60
        )} minute(s).`,
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const usernameInput =
      typeof body?.username === 'string' ? body.username.trim().toLowerCase() : '';
    const passwordInput =
      typeof body?.password === 'string' ? body.password : '';

    if (!usernameInput || !passwordInput) {
      res.status(400).json({
        error: 'Please enter both your admin username and password.',
      });
      return;
    }

    const envPasscode = getEnvPasscode();

    // Configured process.env passcode always overrides any claimed fallback hash
    if (envPasscode) {
      const expectedUser = getEnvUsername().toLowerCase();
      const userOk = timingSafeTextEqual(usernameInput, expectedUser);
      const passOk = timingSafeTextEqual(passwordInput, envPasscode);

      if (!userOk || !passOk) {
        recordFailedAttempt(ip);
        res.status(401).json({
          error: 'Invalid admin username or passcode.',
        });
        return;
      }

      clearFailedAttempts(ip);
      const { token, session } = issueSession(expectedUser, 'MZCAF Church Office');
      res.json({
        token,
        username: session.username,
        adminName: session.adminName,
        expiresAt: session.expiresAt,
        hasConfiguredEnv: true,
      });
      return;
    }

    const stored = readStoredCredential();
    if (!stored) {
      res.status(409).json({
        error: 'Admin account is not set up yet. Please complete initial setup.',
      });
      return;
    }

    const userOk = timingSafeTextEqual(usernameInput, stored.username.toLowerCase());
    const passOk = verifyPasswordScrypt(
      passwordInput,
      stored.salt,
      stored.passwordHash
    );

    if (!userOk || !passOk) {
      recordFailedAttempt(ip);
      res.status(401).json({
        error: 'Invalid admin username or password.',
      });
      return;
    }

    clearFailedAttempts(ip);
    const { token, session } = issueSession(stored.username, stored.adminName);
    res.json({
      token,
      username: session.username,
      adminName: session.adminName,
      expiresAt: session.expiresAt,
      hasConfiguredEnv: false,
    });
  });

  // Authenticated route: Change admin password (when using local claimed credential)
  app.post(
    '/api/admin/auth/change-password',
    requireAdminAuth,
    (req: AuthenticatedRequest, res: Response) => {
      if (getEnvPasscode()) {
        res.status(400).json({
          error:
            'Admin passcode is managed via server environment settings (ADMIN_PASSCODE) and cannot be changed in-app.',
        });
        return;
      }

      const stored = readStoredCredential();
      if (!stored) {
        res.status(404).json({ error: 'Stored admin credential not found.' });
        return;
      }

      const body = req.body as Record<string, unknown> | undefined;
      const currentPassword =
        typeof body?.currentPassword === 'string' ? body.currentPassword : '';
      const newPassword =
        typeof body?.newPassword === 'string' ? body.newPassword : '';
      const confirmPassword =
        typeof body?.confirmPassword === 'string' ? body.confirmPassword : '';

      if (!currentPassword || !newPassword) {
        res.status(400).json({
          error: 'Current password and new password are required.',
        });
        return;
      }

      if (
        !verifyPasswordScrypt(currentPassword, stored.salt, stored.passwordHash)
      ) {
        res.status(401).json({ error: 'Current password is incorrect.' });
        return;
      }

      if (newPassword.length < 8 || newPassword.length > 128) {
        res.status(400).json({
          error: 'New password must be between 8 and 128 characters.',
        });
        return;
      }

      if (newPassword !== confirmPassword) {
        res.status(400).json({ error: 'New passwords do not match.' });
        return;
      }

      const newSalt = crypto.randomBytes(16).toString('hex');
      const newHash = hashPasswordScrypt(newPassword, newSalt);
      writeStoredCredential({
        ...stored,
        salt: newSalt,
        passwordHash: newHash,
        updatedAt: new Date().toISOString(),
      });

      res.json({ ok: true });
    }
  );

  // Sign out / revoke active token
  app.post('/api/admin/auth/logout', (req: Request, res: Response) => {
    const session = verifyBearerToken(req.headers.authorization);
    if (session) {
      activeSessions.delete(session.jti);
    }
    res.json({ ok: true });
  });

  // ---------------------------------------------------------------------------
  // Admin Check-In Sync & Live Polling Endpoints (Protected)
  // ---------------------------------------------------------------------------
  app.get(
    '/api/admin/checkin/qr-origin',
    requireAdminAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const origin = getCheckInOrigin(req);
      if (!origin) {
        res.status(503).json({
          error:
            'Could not detect a phone-accessible address. Set APP_URL or connect this computer to Wi-Fi.',
        });
        return;
      }
      res.json({ origin });
    }
  );

  app.post(
    '/api/admin/checkin/sync',
    requireAdminAuth,
    express.json({ limit: '5mb' }),
    (req: AuthenticatedRequest, res: Response) => {
      const body = req.body as Record<string, unknown> | undefined;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ error: 'Invalid sync payload.' });
        return;
      }

      const reset = body.reset === true;
      const churchName =
        typeof body.churchName === 'string' && body.churchName.trim()
          ? body.churchName.trim().slice(0, 120)
          : checkInStore.churchName;
      const sundayServiceTime =
        typeof body.sundayServiceTime === 'string' &&
        body.sundayServiceTime.trim()
          ? body.sundayServiceTime.trim().slice(0, 40)
          : checkInStore.sundayServiceTime;

      const nextMembers: CheckInMemberRef[] = [];
      if (Array.isArray(body.members)) {
        for (const item of body.members) {
          if (!item || typeof item !== 'object') continue;
          const rec = item as Record<string, unknown>;
          if (
            typeof rec.id !== 'string' ||
            typeof rec.fullName !== 'string' ||
            typeof rec.familyId !== 'string' ||
            typeof rec.familyName !== 'string' ||
            typeof rec.qrCode !== 'string'
          ) {
            continue;
          }
          nextMembers.push({
            id: rec.id,
            fullName: rec.fullName.trim(),
            familyId: rec.familyId,
            familyName: rec.familyName.trim(),
            qrCode: rec.qrCode.trim(),
            status: rec.status === 'Inactive' ? 'Inactive' : 'Active',
          });
        }
      }

      const nextSundays: Record<string, CheckInSundayRef> = {};
      if (Array.isArray(body.services)) {
        for (const item of body.services) {
          if (!item || typeof item !== 'object') continue;
          const rec = item as Record<string, unknown>;
          if (typeof rec.date !== 'string' || typeof rec.qrToken !== 'string') {
            continue;
          }
          const existing = reset ? undefined : checkInStore.sundays[rec.date];
          const incomingIds = Array.isArray(rec.presentMemberIds)
            ? rec.presentMemberIds.filter((x): x is string => typeof x === 'string')
            : [];
          nextSundays[rec.date] = {
            date: rec.date,
            serviceType:
              typeof rec.serviceType === 'string'
                ? rec.serviceType
                : 'Sunday Worship Service',
            qrToken: rec.qrToken,
            presentMemberIds: existing
              ? existing.presentMemberIds
              : Array.from(new Set(incomingIds)),
          };
        }
      }

      const nextEvents: Record<string, CheckInEventRef> = {};
      if (Array.isArray(body.events)) {
        for (const item of body.events) {
          if (!item || typeof item !== 'object') continue;
          const rec = item as Record<string, unknown>;
          if (
            typeof rec.id !== 'string' ||
            typeof rec.title !== 'string' ||
            typeof rec.date !== 'string' ||
            typeof rec.qrToken !== 'string'
          ) {
            continue;
          }
          const existing = reset ? undefined : checkInStore.events[rec.id];
          const incomingIds = Array.isArray(rec.presentMemberIds)
            ? rec.presentMemberIds.filter((x): x is string => typeof x === 'string')
            : [];
          nextEvents[rec.id] = {
            id: rec.id,
            title: rec.title,
            date: rec.date,
            time: typeof rec.time === 'string' ? rec.time : '9:00 AM',
            location:
              typeof rec.location === 'string'
                ? rec.location
                : 'MZCAF Main Sanctuary',
            qrToken: rec.qrToken,
            presentMemberIds: existing
              ? existing.presentMemberIds
              : Array.from(new Set(incomingIds)),
          };
        }
      }

      checkInStore = {
        churchName,
        sundayServiceTime,
        members: nextMembers.length > 0 ? nextMembers : checkInStore.members,
        sundays: nextSundays,
        events: nextEvents,
        updatedAt: new Date().toISOString(),
      };
      writeCheckInStore(checkInStore);

      res.json({
        ok: true,
        updatedAt: checkInStore.updatedAt,
      });
    }
  );

  app.post(
    '/api/admin/checkin/attendance',
    requireAdminAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const body = req.body as Record<string, unknown> | undefined;
      const kind = body?.kind;
      const sessionKey =
        typeof body?.sessionKey === 'string' ? body.sessionKey.trim() : '';
      const markPresent = Boolean(body?.markPresent);
      const memberIds = Array.isArray(body?.memberIds)
        ? body.memberIds.filter((x): x is string => typeof x === 'string')
        : [];

      if ((kind !== 'sunday' && kind !== 'event') || !sessionKey) {
        res.status(400).json({ error: 'Invalid attendance update payload.' });
        return;
      }

      if (kind === 'sunday') {
        const srv = checkInStore.sundays[sessionKey];
        if (!srv) {
          res.status(404).json({ error: 'Sunday session not found.' });
          return;
        }
        const set = new Set(srv.presentMemberIds);
        for (const id of memberIds) {
          if (markPresent) set.add(id);
          else set.delete(id);
        }
        srv.presentMemberIds = Array.from(set);
      } else {
        const ev = checkInStore.events[sessionKey];
        if (!ev) {
          res.status(404).json({ error: 'Event session not found.' });
          return;
        }
        const set = new Set(ev.presentMemberIds);
        for (const id of memberIds) {
          if (markPresent) set.add(id);
          else set.delete(id);
        }
        ev.presentMemberIds = Array.from(set);
      }

      checkInStore.updatedAt = new Date().toISOString();
      writeCheckInStore(checkInStore);
      res.json({ ok: true, updatedAt: checkInStore.updatedAt });
    }
  );

  app.post(
    '/api/admin/checkin/rotate-qr',
    requireAdminAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const body = req.body as Record<string, unknown> | undefined;
      const kind = body?.kind;
      const sessionKey =
        typeof body?.sessionKey === 'string' ? body.sessionKey.trim() : '';
      const token = typeof body?.token === 'string' ? body.token.trim() : '';

      if ((kind !== 'sunday' && kind !== 'event') || !sessionKey || !token) {
        res.status(400).json({ error: 'Invalid QR rotation payload.' });
        return;
      }

      if (kind === 'sunday') {
        const srv = checkInStore.sundays[sessionKey];
        if (srv) srv.qrToken = token;
      } else {
        const ev = checkInStore.events[sessionKey];
        if (ev) ev.qrToken = token;
      }

      checkInStore.updatedAt = new Date().toISOString();
      writeCheckInStore(checkInStore);
      res.json({ ok: true });
    }
  );

  app.get(
    '/api/admin/checkin/updates',
    requireAdminAuth,
    (_req: AuthenticatedRequest, res: Response) => {
      const sundays: Record<string, string[]> = {};
      for (const [date, srv] of Object.entries(checkInStore.sundays)) {
        sundays[date] = srv.presentMemberIds;
      }
      const events: Record<string, string[]> = {};
      for (const [id, ev] of Object.entries(checkInStore.events)) {
        events[id] = ev.presentMemberIds;
      }
      res.json({
        updatedAt: checkInStore.updatedAt,
        sundays,
        events,
      });
    }
  );

  // ---------------------------------------------------------------------------
  // Admin Reminder Email Dispatch Endpoints (Protected)
  // ---------------------------------------------------------------------------
  const getSmtpConfig = () => {
    const host = process.env.SMTP_HOST?.trim() || '';
    const rawPort = Number(process.env.SMTP_PORT || '587');
    const port = Number.isFinite(rawPort) && rawPort > 0 ? rawPort : 587;
    const user = process.env.SMTP_USER?.trim() || '';
    const pass = process.env.SMTP_PASS?.trim() || '';
    const from = process.env.SMTP_FROM?.trim() || user;
    const configured = Boolean(host && user && pass);
    return { host, port, user, pass, from, configured };
  };

  const escapeHtml = (input: string): string =>
    input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const isValidEmailAddress = (email: string): boolean =>
    /^[^\s@<>()[\]\\,;:\s@"]+@[^\s@<>()[\]\\,;:\s@"]+\.[^\s@<>()[\]\\,;:\s@"]{2,}$/.test(
      email
    );

  app.get(
    '/api/admin/reminders/email-status',
    requireAdminAuth,
    (_req: AuthenticatedRequest, res: Response) => {
      const cfg = getSmtpConfig();
      res.json({
        configured: cfg.configured,
        fromAddress: cfg.configured ? cfg.from : '',
      });
    }
  );

  app.post(
    '/api/admin/reminders/send-email',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const cfg = getSmtpConfig();
      if (!cfg.configured) {
        res.status(503).json({
          ok: false,
          notConfigured: true,
          error:
            'Server email is not configured yet. Add SMTP_HOST, SMTP_USER, and SMTP_PASS in Settings -> Secrets, or use Open Email App / SMS below.',
        });
        return;
      }

      const body = req.body as Record<string, unknown> | undefined;
      const rawTo = typeof body?.to === 'string' ? body.to.trim() : '';
      const rawSubject =
        typeof body?.subject === 'string' ? body.subject.trim() : '';
      const rawMessage =
        typeof body?.message === 'string' ? body.message.trim() : '';
      const rawChurchName =
        typeof body?.churchName === 'string' && body.churchName.trim()
          ? body.churchName.trim()
          : checkInStore.churchName;

      // Prevent header injection and enforce strict bounds
      if (
        !rawTo ||
        rawTo.length > 254 ||
        /[\r\n]/.test(rawTo) ||
        !isValidEmailAddress(rawTo)
      ) {
        res.status(400).json({
          ok: false,
          error: 'Please enter a valid recipient email address.',
        });
        return;
      }

      const cleanSubject = rawSubject.replace(/[\r\n]+/g, ' ').slice(0, 200);
      const cleanChurch = rawChurchName.replace(/[\r\n]+/g, ' ').slice(0, 120);
      if (!cleanSubject || !rawMessage || rawMessage.length > 4000) {
        res.status(400).json({
          ok: false,
          error: 'Please provide both a subject and a message (max 4,000 characters).',
        });
        return;
      }

      try {
        const transporter = nodemailer.createTransport({
          host: cfg.host,
          port: cfg.port,
          secure: cfg.port === 465,
          auth: {
            user: cfg.user,
            pass: cfg.pass,
          },
        });

        const safeHtmlMessage = escapeHtml(rawMessage).replace(/\n/g, '<br />');
        const safeHtmlChurch = escapeHtml(cleanChurch);
        const safeHtmlSubject = escapeHtml(cleanSubject);

        const info = await transporter.sendMail({
          from: `"${cleanChurch.replace(/"/g, '')}" <${cfg.from}>`,
          to: rawTo,
          subject: cleanSubject,
          text: `${rawMessage}\n\n— ${cleanChurch}`,
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 580px; margin: 0 auto; color: #101B2E; background: #FAF8F4; padding: 24px; border-radius: 12px; border: 1px solid #E4DFD4;">
              <div style="background: #13223D; color: #E8C97A; padding: 14px 18px; border-radius: 8px; font-weight: 700; font-size: 14px;">
                ${safeHtmlChurch}
              </div>
              <h2 style="font-size: 16px; color: #101B2E; margin: 18px 0 10px;">${safeHtmlSubject}</h2>
              <p style="font-size: 14px; line-height: 1.6; color: #2B3A52; margin: 0 0 18px;">${safeHtmlMessage}</p>
              <hr style="border: none; border-top: 1px solid #E4DFD4; margin: 16px 0;" />
              <p style="font-size: 12px; color: #5E708A; margin: 0;">Sent by ${safeHtmlChurch} Office</p>
            </div>
          `,
        });

        res.json({ ok: true, messageId: info.messageId });
      } catch (err) {
        console.error('Failed to send reminder email:', err);
        res.status(502).json({
          ok: false,
          error:
            'Could not send email via SMTP server. Verify your SMTP credentials or use Open Email App below.',
        });
      }
    }
  );

  // ---------------------------------------------------------------------------
  // Public No-Login Member Self Check-In Endpoints (Option 2)
  // ---------------------------------------------------------------------------
  app.get('/api/public/checkin/session', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!checkPublicRateLimit(ip)) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
      return;
    }

    const resolved = resolveSessionRecord(
      req.query.kind,
      req.query.session,
      req.query.token
    );

    if (!resolved.ok) {
      res.status(resolved.outdated ? 403 : 400).json({
        valid: false,
        outdated: resolved.outdated,
        churchName: checkInStore.churchName,
        error: resolved.error,
      });
      return;
    }

    res.json({
      valid: true,
      churchName: checkInStore.churchName,
      kind: resolved.kind,
      sessionKey: resolved.sessionKey,
      title: resolved.title,
      date: resolved.date,
      time: resolved.time,
      location: resolved.location,
      presentCount: resolved.presentMemberIds.length,
    });
  });

  app.get('/api/public/checkin/lookup', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!checkPublicRateLimit(ip)) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
      return;
    }

    const resolved = resolveSessionRecord(
      req.query.kind,
      req.query.session,
      req.query.token
    );
    if (!resolved.ok) {
      res.status(resolved.outdated ? 403 : 400).json({ error: resolved.error });
      return;
    }

    const rawQ = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (rawQ.length < 2 || rawQ.length > 60) {
      res.json({ matches: [] });
      return;
    }

    const q = rawQ.toLowerCase();
    const presentSet = new Set(resolved.presentMemberIds);
    const activeMembers = checkInStore.members.filter(
      (m) => m.status === 'Active'
    );

    const matches = activeMembers
      .filter(
        (m) =>
          m.fullName.toLowerCase().includes(q) ||
          m.familyName.toLowerCase().includes(q) ||
          m.qrCode.toLowerCase() === q ||
          m.id.toLowerCase() === q
      )
      .slice(0, 12)
      .map((m) => ({
        id: m.id,
        fullName: m.fullName,
        familyId: m.familyId,
        familyName: m.familyName,
        qrCode: m.qrCode,
        alreadyPresent: presentSet.has(m.id),
        householdMembers: activeMembers
          .filter((fam) => fam.familyId === m.familyId && fam.id !== m.id)
          .map((fam) => ({
            id: fam.id,
            fullName: fam.fullName,
            qrCode: fam.qrCode,
            alreadyPresent: presentSet.has(fam.id),
          })),
      }));

    res.json({ matches });
  });

  app.post('/api/public/checkin/submit', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!checkPublicRateLimit(ip)) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const resolved = resolveSessionRecord(
      body?.kind,
      body?.session,
      body?.token
    );

    if (!resolved.ok) {
      res.status(resolved.outdated ? 403 : 400).json({ error: resolved.error });
      return;
    }

    const rawIds = Array.isArray(body?.memberIds) ? body.memberIds : [];
    const requestedIds = Array.from(
      new Set(
        rawIds
          .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
          .map((id) => id.trim())
      )
    ).slice(0, 20);

    if (requestedIds.length === 0) {
      res.status(400).json({ error: 'Please select at least one member.' });
      return;
    }

    const activeById = new Map<string, CheckInMemberRef>();
    for (const m of checkInStore.members) {
      if (m.status === 'Active') activeById.set(m.id, m);
    }

    const validMembers = requestedIds
      .map((id) => activeById.get(id))
      .filter((m): m is CheckInMemberRef => Boolean(m));

    if (validMembers.length === 0) {
      res.status(404).json({ error: 'No valid active members selected.' });
      return;
    }

    let totalPresent = 0;
    if (resolved.kind === 'sunday') {
      const srv = checkInStore.sundays[resolved.sessionKey];
      const nextSet = new Set(srv.presentMemberIds);
      validMembers.forEach((m) => nextSet.add(m.id));
      srv.presentMemberIds = Array.from(nextSet);
      totalPresent = srv.presentMemberIds.length;
    } else {
      const ev = checkInStore.events[resolved.sessionKey];
      const nextSet = new Set(ev.presentMemberIds);
      validMembers.forEach((m) => nextSet.add(m.id));
      ev.presentMemberIds = Array.from(nextSet);
      totalPresent = ev.presentMemberIds.length;
    }

    checkInStore.updatedAt = new Date().toISOString();
    writeCheckInStore(checkInStore);

    res.json({
      ok: true,
      checkedInNames: validMembers.map((m) => m.fullName),
      totalPresent,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MZCAF Church Office server listening on localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
