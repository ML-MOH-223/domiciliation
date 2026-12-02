import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { UserRole } from '../types/gestio';

export interface AuthAccount {
  id: string;
  name: string;
  username: string;
  email: string;
  password: string; // Stored locally for prototype simulation only
  role: UserRole;
  roleLabel: string;
  memberId?: string;
  clientId?: string;
  active: boolean;
}

export interface AuthSession {
  id: string;
  device: string;
  location: string;
  startedAt: string;
  current: boolean;
}

export interface AuthenticatedUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  memberId?: string;
  clientId?: string;
  lastLoginAt: string;
}

interface LoginStepResult {
  ok: boolean;
  error?: string;
  attemptsLeft?: number;
  lockedSeconds?: number;
}

interface AuthContextValue {
  user: AuthenticatedUser | null;
  isAuthenticated: boolean;
  sessions: AuthSession[];
  failedAttempts: number;
  lockedUntil: number | null;
  lockSecondsLeft: number;
  // Flows
  loginWithCredentials: (
    identifier: string,
    password: string,
    rememberMe?: boolean
  ) => LoginStepResult;
  quickDemoLogin: (role: UserRole) => void;
  registerAccount: (payload: {
    name: string;
    username: string;
    email: string;
    password: string;
    role: 'client' | 'collaborateur';
  }) => { ok: boolean; error?: string };
  requestPasswordReset: (identifier: string) => {
    ok: boolean;
    demoCode?: string;
    resolvedEmail?: string;
    error?: string;
  };
  completePasswordReset: (
    identifier: string,
    code: string,
    newPassword: string
  ) => { ok: boolean; error?: string };
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => { ok: boolean; error?: string };
  revokeSession: (sessionId: string) => void;
  logoutAllOtherSessions: () => void;
  syncRolePreview: (role: UserRole) => void;
  logout: () => void;
  unlockForDemo: () => void;
}

const ACCOUNTS_KEY = 'gestio_auth_accounts_v2';
const LEGACY_ACCOUNTS_KEY = 'gestio_auth_accounts_v1';
const SESSION_KEY = 'gestio_auth_session_v1';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 30_000;

const INITIAL_ACCOUNTS: AuthAccount[] = [
  {
    id: 'acc-camille',
    name: 'Camille Moreau',
    username: 'camille.moreau',
    email: 'c.moreau@gestio-domiciliation.fr',
    password: 'Gestio2026!',
    role: 'gerant',
    roleLabel: 'Gérante',
    memberId: 'camille',
    active: true,
  },
  {
    id: 'acc-thomas',
    name: 'Thomas Roux',
    username: 'thomas.roux',
    email: 't.roux@gestio-domiciliation.fr',
    password: 'Gestio2026!',
    role: 'collaborateur',
    roleLabel: 'Équipe · Dossiers',
    memberId: 'thomas',
    active: true,
  },
  {
    id: 'acc-marc',
    name: 'Marc Lambert',
    username: 'marc.lambert',
    email: 'm.lambert@neo-batiment.fr',
    password: 'Client2026!',
    role: 'client',
    roleLabel: 'Client domicilié',
    clientId: 'cli-gn',
    active: true,
  },
];

const INITIAL_SESSIONS: AuthSession[] = [
  {
    id: 'sess-current',
    device: 'Cet ordinateur · Navigateur web',
    location: 'Paris, France',
    startedAt: "Aujourd'hui à 08:42",
    current: true,
  },
  {
    id: 'sess-mobile',
    device: 'iPhone · Safari mobile',
    location: 'Lyon, France',
    startedAt: 'Hier à 18:15',
    current: false,
  },
];

function deriveUsername(name: string, email: string): string {
  const fromName = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '');
  if (fromName.length >= 3) return fromName;
  return email.split('@')[0]?.toLowerCase() || 'utilisateur';
}

function loadAccounts(): AuthAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY) || localStorage.getItem(LEGACY_ACCOUNTS_KEY);
    if (!raw) return INITIAL_ACCOUNTS;
    const parsed = JSON.parse(raw) as Partial<AuthAccount>[];
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_ACCOUNTS;
    return parsed.map((a) => ({
      id: a.id || `acc-${Date.now()}`,
      name: a.name || 'Utilisateur',
      username: a.username || deriveUsername(a.name || '', a.email || ''),
      email: a.email || '',
      password: a.password || '',
      role: a.role || 'client',
      roleLabel: a.roleLabel || 'Client domicilié',
      memberId: a.memberId,
      clientId: a.clientId,
      active: a.active !== false,
    }));
  } catch {
    return INITIAL_ACCOUNTS;
  }
}

function loadSessionUser(): AuthenticatedUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthenticatedUser>;
    if (!parsed.id || !parsed.email) return null;
    return {
      id: parsed.id,
      name: parsed.name || 'Utilisateur',
      username: parsed.username || deriveUsername(parsed.name || '', parsed.email),
      email: parsed.email,
      role: parsed.role || 'gerant',
      roleLabel: parsed.roleLabel || 'Gérante',
      memberId: parsed.memberId,
      clientId: parsed.clientId,
      lastLoginAt: parsed.lastLoginAt || "Aujourd'hui",
    };
  } catch {
    return null;
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: React.ReactNode;
  onAuthEvent?: (event: {
    action: string;
    target: string;
    details: string;
    role?: UserRole;
    clientId?: string;
  }) => void;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children, onAuthEvent }) => {
  const [accounts, setAccounts] = useState<AuthAccount[]>(loadAccounts);
  const [user, setUser] = useState<AuthenticatedUser | null>(loadSessionUser);
  const [persistSession, setPersistSession] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(SESSION_KEY)) || !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return true;
    }
  });
  const [sessions, setSessions] = useState<AuthSession[]>(INITIAL_SESSIONS);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0);
  const [resetTokens, setResetTokens] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch {
      // Ignore storage errors
    }
  }, [accounts]);

  useEffect(() => {
    try {
      if (user) {
        const serialized = JSON.stringify(user);
        if (persistSession) {
          localStorage.setItem(SESSION_KEY, serialized);
          sessionStorage.removeItem(SESSION_KEY);
        } else {
          sessionStorage.setItem(SESSION_KEY, serialized);
          localStorage.removeItem(SESSION_KEY);
        }
      } else {
        localStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [user, persistSession]);

  // Countdown timer when locked out
  useEffect(() => {
    if (!lockedUntil) {
      setLockSecondsLeft(0);
      return;
    }
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000));
      setLockSecondsLeft(remaining);
      if (remaining === 0) {
        setLockedUntil(null);
        setFailedAttempts(0);
      }
    };
    tick();
    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, [lockedUntil]);

  const findAccountByIdentifier = (identifier: string): AuthAccount | undefined => {
    const normalized = identifier.trim().toLowerCase();
    if (!normalized) return undefined;
    return accounts.find(
      (a) =>
        a.email.toLowerCase() === normalized ||
        a.username.toLowerCase() === normalized
    );
  };

  const establishSession = useCallback(
    (account: AuthAccount, methodLabel: string, rememberMe = true) => {
      const authUser: AuthenticatedUser = {
        id: account.id,
        name: account.name,
        username: account.username,
        email: account.email,
        role: account.role,
        roleLabel: account.roleLabel,
        memberId: account.memberId,
        clientId: account.clientId,
        lastLoginAt: "Aujourd'hui · À l'instant",
      };
      setPersistSession(rememberMe);
      setUser(authUser);
      setFailedAttempts(0);
      setLockedUntil(null);
      setSessions([
        {
          id: `sess-${Date.now()}`,
          device: 'Cet ordinateur · Navigateur web',
          location: 'Paris, France',
          startedAt: "Aujourd'hui · À l'instant",
          current: true,
        },
        INITIAL_SESSIONS[1],
      ]);
      onAuthEvent?.({
        action: `Connexion réussie (${methodLabel})`,
        target: account.email,
        details: `Rôle : ${account.roleLabel}`,
        role: account.role,
        clientId: account.clientId,
      });
    },
    [onAuthEvent]
  );

  const loginWithCredentials = (
    identifier: string,
    password: string,
    rememberMe = true
  ): LoginStepResult => {
    if (lockedUntil && Date.now() < lockedUntil) {
      const secs = Math.ceil((lockedUntil - Date.now()) / 1000);
      return {
        ok: false,
        lockedSeconds: secs,
        error: `Trop de tentatives. Patientez ${secs} secondes avant de réessayer.`,
      };
    }

    const normalized = identifier.trim().toLowerCase();
    const account = findAccountByIdentifier(identifier);

    if (!account || account.password !== password) {
      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);

      onAuthEvent?.({
        action: 'Tentative de connexion échouée',
        target: normalized || 'Inconnu',
        details: `Tentative ${nextFails}/${MAX_FAILED_ATTEMPTS}`,
      });

      if (nextFails >= MAX_FAILED_ATTEMPTS) {
        const until = Date.now() + LOCKOUT_DURATION_MS;
        setLockedUntil(until);
        onAuthEvent?.({
          action: 'Compte temporairement verrouillé (5 échecs)',
          target: normalized,
          details: 'Protection anti-intrusion activée',
        });
        return {
          ok: false,
          lockedSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000),
          error:
            'Votre accès est temporairement verrouillé pendant 30 secondes après 5 essais infructueux.',
        };
      }

      const left = MAX_FAILED_ATTEMPTS - nextFails;
      return {
        ok: false,
        attemptsLeft: left,
        error: `Identifiant ou mot de passe incorrect. Il vous reste ${left} essai${left > 1 ? 's' : ''}.`,
      };
    }

    if (!account.active) {
      return {
        ok: false,
        error: 'Ce compte a été désactivé. Contactez votre gérant pour le réactiver.',
      };
    }

    establishSession(account, 'Identifiant + mot de passe', rememberMe);
    return { ok: true };
  };

  const quickDemoLogin = (role: UserRole) => {
    const account = accounts.find((a) => a.role === role) || accounts[0];
    establishSession(account, 'Accès démo');
  };

  const registerAccount: AuthContextValue['registerAccount'] = ({
    name,
    username,
    email,
    password,
    role,
  }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '.');

    if (accounts.some((a) => a.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: 'Un compte existe déjà avec cette adresse e-mail.' };
    }
    if (accounts.some((a) => a.username.toLowerCase() === normalizedUsername)) {
      return { ok: false, error: "Ce nom d'utilisateur est déjà pris." };
    }

    const newAcc: AuthAccount = {
      id: `acc-${Date.now()}`,
      name: name.trim(),
      username: normalizedUsername,
      email: normalizedEmail,
      password,
      role,
      roleLabel: role === 'collaborateur' ? 'Équipe' : 'Client domicilié',
      clientId: role === 'client' ? 'cli-gn' : undefined,
      memberId: role === 'collaborateur' ? 'thomas' : undefined,
      active: true,
    };

    setAccounts((prev) => [...prev, newAcc]);
    establishSession(newAcc, 'Création de compte');
    return { ok: true };
  };

  const requestPasswordReset = (identifier: string) => {
    const account = findAccountByIdentifier(identifier);
    if (!account) {
      return {
        ok: false,
        error: "Aucun compte n'est associé à cet identifiant ou e-mail.",
      };
    }
    const demoCode = String(Math.floor(100000 + Math.random() * 900000));
    const key = account.email.toLowerCase();
    setResetTokens((prev) => ({ ...prev, [key]: demoCode }));
    return { ok: true, demoCode, resolvedEmail: account.email };
  };

  const completePasswordReset = (identifier: string, code: string, newPassword: string) => {
    const account = findAccountByIdentifier(identifier);
    if (!account) {
      return { ok: false, error: 'Compte introuvable.' };
    }
    const key = account.email.toLowerCase();
    const expected = resetTokens[key];
    if (!expected || code.trim() !== expected) {
      return { ok: false, error: 'Le code de vérification est incorrect ou expiré.' };
    }
    setAccounts((prev) =>
      prev.map((a) => (a.id === account.id ? { ...a, password: newPassword } : a))
    );
    setResetTokens((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
    onAuthEvent?.({
      action: 'Mot de passe réinitialisé',
      target: account.email,
      details: 'Nouveau mot de passe défini',
    });
    return { ok: true };
  };

  const changePassword = (currentPassword: string, newPassword: string) => {
    if (!user) return { ok: false, error: 'Session expirée.' };
    const account = accounts.find((a) => a.id === user.id);
    if (!account || account.password !== currentPassword) {
      return { ok: false, error: 'Votre mot de passe actuel est incorrect.' };
    }
    if (currentPassword === newPassword) {
      return { ok: false, error: 'Choisissez un mot de passe différent de l’ancien.' };
    }
    setAccounts((prev) =>
      prev.map((a) => (a.id === user.id ? { ...a, password: newPassword } : a))
    );
    onAuthEvent?.({
      action: 'Mot de passe modifié',
      target: user.email,
      details: 'Changement depuis Réglages → Sécurité',
    });
    return { ok: true };
  };

  const revokeSession = (sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
  };

  const logoutAllOtherSessions = () => {
    setSessions((prev) => prev.filter((s) => s.current));
  };

  const syncRolePreview = (role: UserRole) => {
    const acc = accounts.find((a) => a.role === role);
    if (!acc) return;
    setUser({
      id: acc.id,
      name: acc.name,
      username: acc.username,
      email: acc.email,
      role: acc.role,
      roleLabel: acc.roleLabel,
      memberId: acc.memberId,
      clientId: acc.clientId,
      lastLoginAt: "Aujourd'hui",
    });
  };

  const logout = () => {
    if (user) {
      onAuthEvent?.({
        action: 'Déconnexion manuelle',
        target: user.email,
        details: 'Session fermée proprement',
      });
    }
    setUser(null);
  };

  const unlockForDemo = () => {
    setLockedUntil(null);
    setFailedAttempts(0);
    setLockSecondsLeft(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        sessions,
        failedAttempts,
        lockedUntil,
        lockSecondsLeft,
        loginWithCredentials,
        quickDemoLogin,
        registerAccount,
        requestPasswordReset,
        completePasswordReset,
        changePassword,
        revokeSession,
        logoutAllOtherSessions,
        syncRolePreview,
        logout,
        unlockForDemo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
