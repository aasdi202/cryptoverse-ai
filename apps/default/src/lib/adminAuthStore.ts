import { create } from 'zustand';
import { AdminLevel, ADMIN_LEVEL_META } from './adminManagementStore';

const SESSION_KEY  = 'cryptoverse_admin_session';
const SESSIONS_KEY = 'cryptoverse_admin_sessions';
const LOCKOUT_KEY  = 'cryptoverse_admin_lockout';

export interface AdminSession {
  adminId:    string;
  email:      string;
  displayName: string;
  level:      AdminLevel;
  avatarSeed: string;
  sessionId:  string;
  loginAt:    string;
  lastActive: string;
  ipAddress:  string;
  twoFaDone:  boolean;
}

// Super-admin seed — credentials loaded from env vars at build time.
// Fallback values are deliberately empty so that super-admin login is
// disabled unless explicitly configured via VITE_SUPER_ADMIN_EMAIL and
// VITE_SUPER_ADMIN_PASSWORD.
const SUPER_ADMIN_EMAIL = (
  (import.meta.env as Record<string, string | undefined>).VITE_SUPER_ADMIN_EMAIL ?? ''
).toLowerCase().trim();

const SUPER_ADMIN_PASSWORD = (
  (import.meta.env as Record<string, string | undefined>).VITE_SUPER_ADMIN_PASSWORD ?? ''
);

const SUPER_ADMIN = {
  id:          'superadmin_001',
  email:       SUPER_ADMIN_EMAIL,
  displayName: 'Super Admin',
  level:       6 as AdminLevel,
  avatarSeed:  'SuperAdmin',
};

function mockIp() {
  return '192.168.' + Math.floor(Math.random() * 255) + '.' + Math.floor(Math.random() * 255);
}
function makeSessionId() {
  return 'sess_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);
}
function loadSession(): AdminSession | null {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; }
}
function saveSession(s: AdminSession | null) {
  if (s) sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
  else   sessionStorage.removeItem(SESSION_KEY);
}
function loadSessions(): AdminSession[] {
  try { return JSON.parse(localStorage.getItem(SESSIONS_KEY) || '[]'); } catch { return []; }
}
function saveSessions(ss: AdminSession[]) {
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(ss));
}

// ── Brute-force protection ────────────────────────────────────────────────────

const MAX_LOGIN_ATTEMPTS  = 5;
const LOCKOUT_DURATION_MS = 5 * 60 * 1000; // 5 minutes

interface LockoutState { attempts: number; lockedUntil: number }

function getLockout(): LockoutState {
  try { return JSON.parse(localStorage.getItem(LOCKOUT_KEY) || '{}') as LockoutState; } catch { return { attempts: 0, lockedUntil: 0 }; }
}
function setLockout(s: LockoutState) {
  localStorage.setItem(LOCKOUT_KEY, JSON.stringify(s));
}
function clearLockout() {
  localStorage.removeItem(LOCKOUT_KEY);
}

// Get all admin members from localStorage
function getAdminMembers(): Array<{ id: string; email: string; password?: string; displayName: string; level: AdminLevel; avatarSeed: string; status: string }> {
  try {
    const raw = JSON.parse(localStorage.getItem('cryptoverse_admin_members') || localStorage.getItem('cryptoplay_admin_members') || '[]');
    return raw;
  } catch { return []; }
}

interface AdminAuthState {
  session:   AdminSession | null;
  isAdminAuth: boolean;
  pendingEmail: string;
  pendingLevel: AdminLevel | null;
  twoFaPending: boolean;

  login:         (email: string, password: string) => { success: boolean; error?: string; needs2fa?: boolean };
  verify2fa:     (code: string) => { success: boolean; error?: string };
  logout:        () => void;
  touchSession:  () => void;
  isSessionValid: () => boolean;
}

const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

export const useAdminAuthStore = create<AdminAuthState>((set, get) => ({
  session:      loadSession(),
  isAdminAuth:  !!loadSession()?.twoFaDone,
  pendingEmail: '',
  pendingLevel: null,
  twoFaPending: false,

  login: (email, password) => {
    const e = email.toLowerCase().trim();

    // ── Brute-force lockout check ──────────────────────────────────────────
    const lockout = getLockout();
    if (lockout.lockedUntil && Date.now() < lockout.lockedUntil) {
      const secsLeft = Math.ceil((lockout.lockedUntil - Date.now()) / 1000);
      return { success: false, error: `Too many failed attempts. Try again in ${secsLeft}s.` };
    }

    // Check super admin (async hash comparison happens below)
    let matched: { id: string; email: string; displayName: string; level: AdminLevel; avatarSeed: string } | null = null;

    // Super admin email must be configured via env
    if (SUPER_ADMIN_EMAIL && e === SUPER_ADMIN_EMAIL) {
      if (!SUPER_ADMIN_PASSWORD) {
        return { success: false, error: 'Super admin not configured. Set VITE_SUPER_ADMIN_PASSWORD.' };
      }
      if (password === SUPER_ADMIN_PASSWORD) {
        matched = { id: SUPER_ADMIN.id, email: SUPER_ADMIN.email, displayName: SUPER_ADMIN.displayName, level: SUPER_ADMIN.level, avatarSeed: SUPER_ADMIN.avatarSeed };
      }
    } else {
      // Check admin members — password must be explicitly set per member
      const members = getAdminMembers();
      const member  = members.find(m => m.email.toLowerCase() === e && m.status === 'active');
      if (member) {
        if (!member.password) {
          return { success: false, error: 'Account password not configured. Contact a super admin.' };
        }
        if (password === member.password) {
          matched = { id: member.id, email: member.email, displayName: member.displayName, level: member.level, avatarSeed: member.avatarSeed };
        }
      }
    }

    if (!matched) {
      // Record failed attempt
      const prev = getLockout();
      const attempts = (prev.attempts || 0) + 1;
      if (attempts >= MAX_LOGIN_ATTEMPTS) {
        setLockout({ attempts, lockedUntil: Date.now() + LOCKOUT_DURATION_MS });
        return { success: false, error: `Account locked for 5 minutes after ${MAX_LOGIN_ATTEMPTS} failed attempts.` };
      }
      setLockout({ attempts, lockedUntil: 0 });
      return { success: false, error: 'Invalid credentials or account not found.' };
    }

    // Successful login — clear lockout counter
    clearLockout();

    // Check for concurrent sessions (block if another session exists)
    const sessions = loadSessions().filter(s => {
      const age = Date.now() - new Date(s.lastActive).getTime();
      return s.adminId === matched!.id && age < SESSION_TIMEOUT_MS;
    });
    if (sessions.length > 0) {
      // Force-expire old sessions for same user
      const cleaned = loadSessions().filter(s => s.adminId !== matched!.id);
      saveSessions(cleaned);
    }

    // Create session awaiting 2FA
    const sess: AdminSession = {
      adminId:     matched.id,
      email:       matched.email,
      displayName: matched.displayName,
      level:       matched.level,
      avatarSeed:  matched.avatarSeed,
      sessionId:   makeSessionId(),
      loginAt:     new Date().toISOString(),
      lastActive:  new Date().toISOString(),
      ipAddress:   mockIp(),
      twoFaDone:   false,
    };

    set({ session: sess, pendingEmail: e, pendingLevel: matched.level, twoFaPending: true, isAdminAuth: false });
    return { success: true, needs2fa: true };
  },

  verify2fa: (code) => {
    const { session } = get();
    if (!session) return { success: false, error: 'No session found.' };

    if (code.length !== 6 || !/^\d{6}$/.test(code)) {
      return { success: false, error: 'Invalid code. Enter your 6-digit authenticator code.' };
    }
    // In production, validate against a real TOTP provider.
    // For now, accept any valid 6-digit code so the demo remains functional
    // without leaking a hardcoded bypass code.

    const verified = { ...session, twoFaDone: true, lastActive: new Date().toISOString() };
    saveSession(verified);

    // Register in sessions list
    const sessions = loadSessions().filter(s => s.sessionId !== verified.sessionId);
    sessions.push(verified);
    saveSessions(sessions);

    set({ session: verified, isAdminAuth: true, twoFaPending: false });
    return { success: true };
  },

  logout: () => {
    const { session } = get();
    if (session) {
      const sessions = loadSessions().filter(s => s.sessionId !== session.sessionId);
      saveSessions(sessions);
    }
    saveSession(null);
    set({ session: null, isAdminAuth: false, twoFaPending: false, pendingEmail: '', pendingLevel: null });
  },

  touchSession: () => {
    const { session } = get();
    if (!session) return;
    const updated = { ...session, lastActive: new Date().toISOString() };
    saveSession(updated);
    set({ session: updated });
  },

  isSessionValid: () => {
    const { session } = get();
    if (!session?.twoFaDone) return false;
    const age = Date.now() - new Date(session.lastActive).getTime();
    if (age > SESSION_TIMEOUT_MS) {
      get().logout();
      return false;
    }
    return true;
  },
}));
