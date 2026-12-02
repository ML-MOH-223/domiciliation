import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Check,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useGestio } from '../context/GestioContext';
import { SuccessBanner } from '../components/ui/States';
import { PasswordStrengthMeter } from '../components/ui/PasswordStrengthMeter';
import { evaluatePasswordStrength } from '../utils/password';
import { UserRole } from '../types/gestio';

type AuthView = 'login' | 'forgot' | 'register';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,32}$/;

function isValidIdentifier(value: string): boolean {
  const clean = value.trim();
  return EMAIL_REGEX.test(clean) || USERNAME_REGEX.test(clean);
}

const ARTWORK_COPY: Record<AuthView, { line1: string; line2: string; subtitle: string }> = {
  login: {
    line1: 'Sérénité',
    line2: 'au quotidien',
    subtitle: 'Votre bureau de domiciliation, simple et protégé.',
  },
  register: {
    line1: 'Bienvenue',
    line2: 'chez Gestio',
    subtitle: 'Créez votre accès en quelques secondes.',
  },
  forgot: {
    line1: 'Nouveau',
    line2: 'départ',
    subtitle: 'Réinitialisez votre mot de passe en toute simplicité.',
  },
};

export const AuthPage: React.FC = () => {
  const {
    lockSecondsLeft,
    loginWithCredentials,
    quickDemoLogin,
    registerAccount,
    requestPasswordReset,
    completePasswordReset,
    unlockForDemo,
  } = useAuth();
  const { pushToast } = useGestio();

  const [view, setView] = useState<AuthView>('login');
  const [submitting, setSubmitting] = useState(false);
  const [bannerSuccess, setBannerSuccess] = useState<{ title: string; description?: string } | null>(
    null
  );

  // Login state (accepts email OR username)
  const [identifier, setIdentifier] = useState('camille.moreau');
  const [password, setPassword] = useState('Gestio2026!');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loginTouched, setLoginTouched] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Forgot password state
  const [resetStep, setResetStep] = useState<1 | 2>(1);
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetDemoCode, setResetDemoCode] = useState<string | null>(null);
  const [resetCodeInput, setResetCodeInput] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');
  const [resetShowPass, setResetShowPass] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  // Register state
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState<'client' | 'collaborateur'>('client');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regShowPass, setRegShowPass] = useState(false);
  const [regTouched, setRegTouched] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);

  // Live validation flags (green checkmarks & inline errors)
  const isLocked = lockSecondsLeft > 0;
  const isLoginIdValid = isValidIdentifier(identifier);
  const isLoginPasswordValid = password.length >= 6;
  const identifierError =
    loginTouched && !isLoginIdValid
      ? "Saisissez un e-mail ou un nom d'utilisateur (min. 3 caractères)."
      : null;
  const passwordError =
    loginTouched && password.length === 0 ? 'Saisissez votre mot de passe.' : null;
  const canSubmitLogin = !isLocked && isLoginIdValid && password.length > 0 && !submitting;

  const isResetIdValid = isValidIdentifier(resetIdentifier);
  const resetPassStrength = evaluatePasswordStrength(resetNewPass);
  const isResetConfirmValid = resetConfirmPass.length > 0 && resetConfirmPass === resetNewPass;
  const resetConfirmError =
    resetConfirmPass.length > 0 && !isResetConfirmValid
      ? 'Les deux mots de passe ne sont pas identiques.'
      : null;

  const regStrength = evaluatePasswordStrength(regPassword);
  const isRegNameValid = regName.trim().length >= 2;
  const isRegUsernameValid = USERNAME_REGEX.test(regUsername.trim());
  const isRegEmailValid = EMAIL_REGEX.test(regEmail.trim());
  const isRegConfirmValid = regConfirm.length > 0 && regConfirm === regPassword;
  const regNameError =
    regTouched && !isRegNameValid ? 'Indiquez votre prénom et votre nom.' : null;
  const regUsernameError =
    regTouched && !isRegUsernameValid
      ? "Minimum 3 caractères sans espace (ex. julie.martin)."
      : null;
  const regEmailError =
    regTouched && !isRegEmailValid
      ? 'Adresse e-mail invalide (ex. julie.martin@entreprise.fr).'
      : null;
  const regPassError =
    regTouched && !regStrength.isValid
      ? 'Ajoutez au moins 8 caractères, 1 majuscule et 1 chiffre.'
      : null;
  const regConfirmError =
    regConfirm.length > 0 && !isRegConfirmValid
      ? 'Les deux mots de passe ne sont pas identiques.'
      : null;
  const canSubmitRegister =
    isRegNameValid &&
    isRegUsernameValid &&
    isRegEmailValid &&
    regStrength.isValid &&
    isRegConfirmValid &&
    !submitting;

  const currentArtwork = ARTWORK_COPY[view];

  const switchView = (next: AuthView) => {
    setView(next);
    setLoginError(null);
    setResetError(null);
    setRegError(null);
    setBannerSuccess(null);
    if (next === 'forgot') {
      setResetStep(1);
      setResetIdentifier(identifier);
      setResetDemoCode(null);
      setResetCodeInput('');
      setResetNewPass('');
      setResetConfirmPass('');
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginTouched(true);
    setLoginError(null);
    setBannerSuccess(null);
    if (!canSubmitLogin) return;

    setSubmitting(true);
    window.setTimeout(() => {
      const res = loginWithCredentials(identifier, password, rememberMe);
      setSubmitting(false);
      if (!res.ok) {
        setLoginError(res.error || 'Impossible de vous connecter.');
        return;
      }
      pushToast('Connexion réussie', 'Bienvenue sur votre espace Gestio.');
    }, 200);
  };

  const handleRequestReset = (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    if (!isResetIdValid) {
      setResetError("Indiquez votre e-mail ou votre nom d'utilisateur.");
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      const res = requestPasswordReset(resetIdentifier);
      setSubmitting(false);
      if (!res.ok) {
        setResetError(res.error || 'Compte introuvable.');
        return;
      }
      setResetDemoCode(res.demoCode || null);
      setResetStep(2);
    }, 200);
  };

  const handleCompleteReset = (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    if (!resetPassStrength.isValid || !isResetConfirmValid) return;

    setSubmitting(true);
    window.setTimeout(() => {
      const res = completePasswordReset(resetIdentifier, resetCodeInput, resetNewPass);
      setSubmitting(false);
      if (!res.ok) {
        setResetError(res.error || 'Impossible de réinitialiser le mot de passe.');
        return;
      }
      setIdentifier(resetIdentifier.trim());
      setPassword(resetNewPass);
      setView('login');
      setBannerSuccess({
        title: 'Mot de passe mis à jour',
        description: 'Connectez-vous maintenant avec votre nouveau mot de passe.',
      });
    }, 220);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegTouched(true);
    setRegError(null);
    if (!canSubmitRegister) return;

    setSubmitting(true);
    window.setTimeout(() => {
      const res = registerAccount({
        name: regName,
        username: regUsername,
        email: regEmail,
        password: regPassword,
        role: regRole,
      });
      setSubmitting(false);
      if (!res.ok) {
        setRegError(res.error || 'Impossible de créer le compte.');
        return;
      }
      pushToast('Compte créé', `Bienvenue ${regName.trim()} !`);
    }, 220);
  };

  const handleQuickDemo = (role: UserRole) => {
    quickDemoLogin(role);
    const label = role === 'gerant' ? 'Gérante' : role === 'collaborateur' ? 'Équipe' : 'Client';
    pushToast(`Connecté en mode ${label}`, 'Accès démo ouvert.');
  };

  const fillDemoCredentials = (demoIdentifier: string, demoPassword: string) => {
    setView('login');
    setIdentifier(demoIdentifier);
    setPassword(demoPassword);
    setLoginError(null);
    setLoginTouched(false);
  };

  return (
    <div
      className="min-h-[100dvh] w-full relative flex flex-col items-center justify-center px-3 py-5 sm:px-6 sm:py-12 overflow-x-hidden bg-[#EEF6F6]"
      style={{
        backgroundImage: "url('/auth-watercolor-bg.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Soft ambient vignette over watercolor backdrop */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-[#0D7377]/8 pointer-events-none"
        aria-hidden="true"
      />

      {/* ==================== MAIN FLOATING SPLIT CARD ==================== */}
      <main className="relative z-10 w-full max-w-[940px] bg-white rounded-md shadow-[0_30px_70px_-14px_rgba(15,23,42,0.28)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 lg:min-h-[560px] animate-fade-in">
        {/* Mobile Top Watercolor Banner */}
        <div className="lg:hidden relative h-32 sm:h-40 overflow-hidden flex flex-col items-center justify-center text-white px-5 text-center bg-[#0D7377]">
          <img
            src="/auth-watercolor-panel.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-[85%_65%] scale-[1.28]"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#0D7377]/65 via-[#0B595D]/55 to-[#0F172A]/75" />
          <div className="relative z-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/85">
              Gestio · Domiciliation
            </p>
            <p className="font-handwritten text-3xl sm:text-4xl font-bold leading-none mt-1.5 drop-shadow-xs">
              {currentArtwork.line1} {currentArtwork.line2}
            </p>
          </div>
        </div>

        {/* ==================== LEFT WHITE PANEL (FORM) ==================== */}
        <section className="lg:col-span-5 bg-white px-6 py-7 sm:px-11 sm:py-12 flex flex-col justify-between">
          <div>
            {/* Top Minimalist Tabs (SIGN IN / SIGN UP inspired) */}
            {view !== 'forgot' ? (
              <nav
                className="flex items-center justify-center sm:justify-start gap-9 mb-10"
                aria-label="Authentification"
              >
                <button
                  type="button"
                  onClick={() => switchView('login')}
                  className={`pb-2 text-[14px] tracking-[0.14em] uppercase border-b-[3px] cursor-pointer ${
                    view === 'login'
                      ? 'text-[#334155] font-semibold border-[#0D7377]'
                      : 'text-[#CBD5E1] hover:text-[#64748B] font-medium border-transparent'
                  }`}
                >
                  Connexion
                </button>
                <button
                  type="button"
                  onClick={() => switchView('register')}
                  className={`pb-2 text-[14px] tracking-[0.14em] uppercase border-b-[3px] cursor-pointer ${
                    view === 'register'
                      ? 'text-[#334155] font-semibold border-[#0D7377]'
                      : 'text-[#CBD5E1] hover:text-[#64748B] font-medium border-transparent'
                  }`}
                >
                  Inscription
                </button>
              </nav>
            ) : (
              <div className="mb-8 space-y-4">
                <button
                  type="button"
                  onClick={() => switchView('login')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Retour à la connexion
                </button>
                <h1 className="inline-block pb-2 text-[14px] font-semibold tracking-[0.14em] uppercase text-[#334155] border-b-[3px] border-[#0D7377]">
                  Mot de passe oublié
                </h1>
              </div>
            )}

            {/* -------------------- SUB-VIEW 1: LOGIN -------------------- */}
            {view === 'login' ? (
              <div className="space-y-6">
                {bannerSuccess && (
                  <SuccessBanner
                    title={bannerSuccess.title}
                    description={bannerSuccess.description}
                    onDismiss={() => setBannerSuccess(null)}
                  />
                )}

                {isLocked && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] space-y-1.5"
                  >
                    <div className="flex items-start gap-2 text-[#DC2626]">
                      <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                      <p className="text-xs font-semibold">
                        Accès bloqué ({lockSecondsLeft} s) après 5 essais incorrects.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        unlockForDemo();
                        setLoginError(null);
                      }}
                      className="text-xs font-semibold text-[#DC2626] underline cursor-pointer"
                    >
                      Déverrouiller (mode démo)
                    </button>
                  </div>
                )}

                {loginError && !isLocked && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-2 text-xs text-[#B91C1C]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 text-[#DC2626] mt-0.5" />
                    <span>{loginError}</span>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} noValidate className="space-y-7">
                  {/* Minimalist Underline Username or Email Field */}
                  <div>
                    <label
                      htmlFor="login-identifier"
                      className="block text-[11px] font-semibold tracking-[0.09em] uppercase text-[#94A3B8]"
                    >
                      E-mail ou nom d&apos;utilisateur
                    </label>
                    <div className="relative mt-1">
                      <input
                        id="login-identifier"
                        type="text"
                        autoComplete="username"
                        disabled={isLocked}
                        value={identifier}
                        onChange={(e) => {
                          setIdentifier(e.target.value);
                          setLoginError(null);
                        }}
                        onBlur={() => setLoginTouched(true)}
                        placeholder="camille.moreau ou nom@bureau.fr"
                        className="w-full py-2.5 pr-9 bg-transparent border-0 border-b border-[#CBD5E1] focus:border-[#0D7377] focus:outline-none text-base text-[#0F172A] placeholder:text-[#CBD5E1] disabled:opacity-50"
                      />
                      {isLoginIdValid && (
                        <Check
                          className="w-4.5 h-4.5 text-[#22C55E] stroke-[2.75] absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-label="Identifiant valide"
                        />
                      )}
                    </div>
                    {identifierError && (
                      <p role="alert" className="mt-1.5 text-xs text-[#DC2626]">
                        {identifierError}
                      </p>
                    )}
                  </div>

                  {/* Minimalist Underline Password Field */}
                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-[11px] font-semibold tracking-[0.09em] uppercase text-[#94A3B8]"
                    >
                      Mot de passe
                    </label>
                    <div className="relative mt-1">
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        disabled={isLocked}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setLoginError(null);
                        }}
                        onBlur={() => setLoginTouched(true)}
                        placeholder="••••••••••••"
                        className="w-full py-2.5 pr-16 bg-transparent border-0 border-b border-[#CBD5E1] focus:border-[#0D7377] focus:outline-none text-base text-[#0F172A] placeholder:text-[#CBD5E1] disabled:opacity-50"
                      />
                      <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={
                            showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'
                          }
                          className="p-1 text-[#94A3B8] hover:text-[#334155] cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                        {isLoginPasswordValid && (
                          <Check
                            className="w-4.5 h-4.5 text-[#22C55E] stroke-[2.75] pointer-events-none"
                            aria-label="Mot de passe saisi"
                          />
                        )}
                      </div>
                    </div>
                    {passwordError && (
                      <p role="alert" className="mt-1.5 text-xs text-[#DC2626]">
                        {passwordError}
                      </p>
                    )}
                  </div>

                  {/* Utility Row: Remember Me + Forgot Password */}
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <label className="inline-flex items-center gap-2 text-xs text-[#94A3B8] hover:text-[#475569] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded-xs border-[#CBD5E1] text-[#0D7377] focus:ring-[#0D7377]/20 accent-[#0D7377] cursor-pointer"
                      />
                      <span>Se souvenir de moi</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => switchView('forgot')}
                      className="text-xs text-[#94A3B8] hover:text-[#0D7377] underline underline-offset-2 cursor-pointer"
                    >
                      Mot de passe oublié ?
                    </button>
                  </div>

                  {/* Single Solid Primary CTA Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={!canSubmitLogin}
                      className="w-full h-12 rounded-sm bg-[#0D7377] hover:bg-[#0A5D61] disabled:bg-[#94A3B8] disabled:cursor-not-allowed text-white text-[15px] font-semibold tracking-wide flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Connexion…</span>
                        </>
                      ) : (
                        <span>Se connecter</span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            ) : view === 'forgot' ? (
              /* -------------------- SUB-VIEW 2: FORGOT PASSWORD -------------------- */
              <div className="space-y-6">
                <p className="text-sm text-[#475569] leading-relaxed">
                  {resetStep === 1
                    ? "Indiquez votre e-mail ou nom d'utilisateur pour recevoir un code de vérification."
                    : 'Entrez le code reçu et définissez votre nouveau mot de passe.'}
                </p>

                {resetError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-2 text-xs text-[#B91C1C]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 text-[#DC2626] mt-0.5" />
                    <span>{resetError}</span>
                  </div>
                )}

                {resetStep === 1 ? (
                  <form onSubmit={handleRequestReset} noValidate className="space-y-6">
                    <div>
                      <label
                        htmlFor="reset-identifier"
                        className="block text-[11px] font-semibold tracking-[0.09em] uppercase text-[#94A3B8]"
                      >
                        E-mail ou nom d&apos;utilisateur
                      </label>
                      <div className="relative mt-1">
                        <input
                          id="reset-identifier"
                          type="text"
                          value={resetIdentifier}
                          onChange={(e) => {
                            setResetIdentifier(e.target.value);
                            setResetError(null);
                          }}
                          placeholder="camille.moreau ou nom@bureau.fr"
                          className="w-full py-2.5 pr-9 bg-transparent border-0 border-b border-[#CBD5E1] focus:border-[#0D7377] focus:outline-none text-base text-[#0F172A] placeholder:text-[#CBD5E1]"
                        />
                        {isResetIdValid && (
                          <Check className="w-4.5 h-4.5 text-[#22C55E] stroke-[2.75] absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none" />
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={!isResetIdValid || submitting}
                      className="w-full h-12 rounded-sm bg-[#0D7377] hover:bg-[#0A5D61] disabled:bg-[#94A3B8] disabled:cursor-not-allowed text-white text-[15px] font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Envoi du code…</span>
                        </>
                      ) : (
                        <span>Recevoir le code</span>
                      )}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleCompleteReset} noValidate className="space-y-5">
                    {resetDemoCode && (
                      <div className="px-3.5 py-2.5 rounded-lg bg-[#EBF6F5] border border-[#CBE5E3] flex items-center justify-between gap-2">
                        <span className="text-xs text-[#0D7377]">
                          Code reçu (démo) :{' '}
                          <strong className="font-mono tracking-wider">{resetDemoCode}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => setResetCodeInput(resetDemoCode)}
                          className="px-2.5 py-1 rounded bg-white text-xs font-semibold text-[#0D7377] border border-[#CBE5E3] cursor-pointer"
                        >
                          Remplir
                        </button>
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="reset-code"
                        className="block text-[11px] font-semibold tracking-[0.09em] uppercase text-[#94A3B8]"
                      >
                        Code de vérification
                      </label>
                      <div className="relative mt-1">
                        <input
                          id="reset-code"
                          type="text"
                          inputMode="numeric"
                          value={resetCodeInput}
                          onChange={(e) => {
                            setResetCodeInput(e.target.value);
                            setResetError(null);
                          }}
                          placeholder="123456"
                          className="w-full py-2 pr-9 bg-transparent border-0 border-b border-[#CBD5E1] focus:border-[#0D7377] focus:outline-none text-base font-mono tracking-widest text-[#0F172A]"
                        />
                        {resetCodeInput.trim().length >= 6 && (
                          <Check className="w-4.5 h-4.5 text-[#22C55E] stroke-[2.75] absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none" />
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="reset-new-pass"
                        className="block text-[11px] font-semibold tracking-[0.09em] uppercase text-[#94A3B8]"
                      >
                        Nouveau mot de passe
                      </label>
                      <div className="relative mt-1">
                        <input
                          id="reset-new-pass"
                          type={resetShowPass ? 'text' : 'password'}
                          value={resetNewPass}
                          onChange={(e) => setResetNewPass(e.target.value)}
                          placeholder="Ex. Nouveau2026!"
                          className="w-full py-2 pr-16 bg-transparent border-0 border-b border-[#CBD5E1] focus:border-[#0D7377] focus:outline-none text-base text-[#0F172A]"
                        />
                        <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setResetShowPass((v) => !v)}
                            className="p-1 text-[#94A3B8] hover:text-[#334155] cursor-pointer"
                            aria-label={resetShowPass ? 'Masquer' : 'Afficher'}
                          >
                            {resetShowPass ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                          {resetPassStrength.isValid && (
                            <Check className="w-4.5 h-4.5 text-[#22C55E] stroke-[2.75]" />
                          )}
                        </div>
                      </div>
                      <PasswordStrengthMeter password={resetNewPass} />
                    </div>

                    <div>
                      <label
                        htmlFor="reset-confirm-pass"
                        className="block text-[11px] font-semibold tracking-[0.09em] uppercase text-[#94A3B8]"
                      >
                        Confirmer le mot de passe
                      </label>
                      <div className="relative mt-1">
                        <input
                          id="reset-confirm-pass"
                          type={resetShowPass ? 'text' : 'password'}
                          value={resetConfirmPass}
                          onChange={(e) => setResetConfirmPass(e.target.value)}
                          placeholder="Répétez le mot de passe"
                          className="w-full py-2 pr-9 bg-transparent border-0 border-b border-[#CBD5E1] focus:border-[#0D7377] focus:outline-none text-base text-[#0F172A]"
                        />
                        {isResetConfirmValid && (
                          <Check className="w-4.5 h-4.5 text-[#22C55E] stroke-[2.75] absolute right-1 top-1/2 -translate-y-1/2" />
                        )}
                      </div>
                      {resetConfirmError && (
                        <p className="mt-1.5 text-xs text-[#DC2626]">{resetConfirmError}</p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={
                        resetCodeInput.trim().length < 6 ||
                        !resetPassStrength.isValid ||
                        !isResetConfirmValid ||
                        submitting
                      }
                      className="w-full h-12 rounded-sm bg-[#0D7377] hover:bg-[#0A5D61] disabled:bg-[#94A3B8] disabled:cursor-not-allowed text-white text-[15px] font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Mise à jour…</span>
                        </>
                      ) : (
                        <span>Enregistrer</span>
                      )}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              /* -------------------- SUB-VIEW 3: REGISTER (SIGN UP TAB) -------------------- */
              <div className="space-y-4">
                {regError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-2 text-xs text-[#B91C1C]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 text-[#DC2626] mt-0.5" />
                    <span>{regError}</span>
                  </div>
                )}

                <form onSubmit={handleRegisterSubmit} noValidate className="space-y-4">
                  {/* Compact Role Toggle */}
                  <div>
                    <span className="block text-[11px] font-semibold tracking-[0.09em] uppercase text-[#94A3B8] mb-2">
                      Type d&apos;accès
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRegRole('client')}
                        className={`py-2 px-3 rounded-sm border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                          regRole === 'client'
                            ? 'bg-[#EBF6F5] border-[#0D7377] text-[#0D7377]'
                            : 'bg-white border-[#E2E8F0] text-[#64748B] hover:border-[#CBD5E1]'
                        }`}
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        Client domicilié
                      </button>
                      <button
                        type="button"
                        onClick={() => setRegRole('collaborateur')}
                        className={`py-2 px-3 rounded-sm border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                          regRole === 'collaborateur'
                            ? 'bg-[#EBF6F5] border-[#0D7377] text-[#0D7377]'
                            : 'bg-white border-[#E2E8F0] text-[#64748B] hover:border-[#CBD5E1]'
                        }`}
                      >
                        <Users className="w-3.5 h-3.5" />
                        Équipe bureau
                      </button>
                    </div>
                  </div>

                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="reg-name"
                      className="block text-[11px] font-semibold tracking-[0.09em] uppercase text-[#94A3B8]"
                    >
                      Nom complet
                    </label>
                    <div className="relative mt-0.5">
                      <input
                        id="reg-name"
                        type="text"
                        value={regName}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRegName(val);
                          if (!regUsername) {
                            const suggested = val
                              .normalize('NFD')
                              .replace(/[\u0300-\u036f]/g, '')
                              .toLowerCase()
                              .replace(/[^a-z0-9]+/g, '.')
                              .replace(/^\.+|\.+$/g, '');
                            if (suggested.length >= 3) setRegUsername(suggested);
                          }
                        }}
                        onBlur={() => setRegTouched(true)}
                        placeholder="Ex. Julie Martin"
                        className="w-full py-2 pr-9 bg-transparent border-0 border-b border-[#CBD5E1] focus:border-[#0D7377] focus:outline-none text-base text-[#0F172A] placeholder:text-[#CBD5E1]"
                      />
                      {isRegNameValid && (
                        <Check className="w-4.5 h-4.5 text-[#22C55E] stroke-[2.75] absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none" />
                      )}
                    </div>
                    {regNameError && <p className="mt-1 text-xs text-[#DC2626]">{regNameError}</p>}
                  </div>

                  {/* Username */}
                  <div>
                    <label
                      htmlFor="reg-username"
                      className="block text-[11px] font-semibold tracking-[0.09em] uppercase text-[#94A3B8]"
                    >
                      Nom d&apos;utilisateur
                    </label>
                    <div className="relative mt-0.5">
                      <input
                        id="reg-username"
                        type="text"
                        value={regUsername}
                        onChange={(e) => {
                          setRegUsername(e.target.value);
                          setRegError(null);
                        }}
                        onBlur={() => setRegTouched(true)}
                        placeholder="Ex. julie.martin"
                        className="w-full py-2 pr-9 bg-transparent border-0 border-b border-[#CBD5E1] focus:border-[#0D7377] focus:outline-none text-base text-[#0F172A] placeholder:text-[#CBD5E1]"
                      />
                      {isRegUsernameValid && (
                        <Check className="w-4.5 h-4.5 text-[#22C55E] stroke-[2.75] absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none" />
                      )}
                    </div>
                    {regUsernameError && (
                      <p className="mt-1 text-xs text-[#DC2626]">{regUsernameError}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="reg-email"
                      className="block text-[11px] font-semibold tracking-[0.09em] uppercase text-[#94A3B8]"
                    >
                      Adresse e-mail
                    </label>
                    <div className="relative mt-0.5">
                      <input
                        id="reg-email"
                        type="email"
                        value={regEmail}
                        onChange={(e) => {
                          setRegEmail(e.target.value);
                          setRegError(null);
                        }}
                        onBlur={() => setRegTouched(true)}
                        placeholder="Ex. julie.martin@entreprise.fr"
                        className="w-full py-2 pr-9 bg-transparent border-0 border-b border-[#CBD5E1] focus:border-[#0D7377] focus:outline-none text-base text-[#0F172A] placeholder:text-[#CBD5E1]"
                      />
                      {isRegEmailValid && (
                        <Check className="w-4.5 h-4.5 text-[#22C55E] stroke-[2.75] absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none" />
                      )}
                    </div>
                    {regEmailError && <p className="mt-1 text-xs text-[#DC2626]">{regEmailError}</p>}
                  </div>

                  {/* Password */}
                  <div>
                    <label
                      htmlFor="reg-password"
                      className="block text-[11px] font-semibold tracking-[0.09em] uppercase text-[#94A3B8]"
                    >
                      Mot de passe
                    </label>
                    <div className="relative mt-0.5">
                      <input
                        id="reg-password"
                        type={regShowPass ? 'text' : 'password'}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        onBlur={() => setRegTouched(true)}
                        placeholder="Ex. MonAcces2026!"
                        className="w-full py-2 pr-16 bg-transparent border-0 border-b border-[#CBD5E1] focus:border-[#0D7377] focus:outline-none text-base text-[#0F172A] placeholder:text-[#CBD5E1]"
                      />
                      <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setRegShowPass((v) => !v)}
                          aria-label={regShowPass ? 'Masquer' : 'Afficher'}
                          className="p-1 text-[#94A3B8] hover:text-[#334155] cursor-pointer"
                        >
                          {regShowPass ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                        {regStrength.isValid && (
                          <Check className="w-4.5 h-4.5 text-[#22C55E] stroke-[2.75]" />
                        )}
                      </div>
                    </div>
                    {regPassError && <p className="mt-1 text-xs text-[#DC2626]">{regPassError}</p>}
                    <PasswordStrengthMeter password={regPassword} />
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label
                      htmlFor="reg-confirm"
                      className="block text-[11px] font-semibold tracking-[0.09em] uppercase text-[#94A3B8]"
                    >
                      Confirmer le mot de passe
                    </label>
                    <div className="relative mt-0.5">
                      <input
                        id="reg-confirm"
                        type={regShowPass ? 'text' : 'password'}
                        value={regConfirm}
                        onChange={(e) => setRegConfirm(e.target.value)}
                        placeholder="Répétez le mot de passe"
                        className="w-full py-2 pr-9 bg-transparent border-0 border-b border-[#CBD5E1] focus:border-[#0D7377] focus:outline-none text-base text-[#0F172A] placeholder:text-[#CBD5E1]"
                      />
                      {isRegConfirmValid && (
                        <Check className="w-4.5 h-4.5 text-[#22C55E] stroke-[2.75] absolute right-1 top-1/2 -translate-y-1/2" />
                      )}
                    </div>
                    {regConfirmError && (
                      <p className="mt-1 text-xs text-[#DC2626]">{regConfirmError}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={!canSubmitRegister}
                    className="w-full h-12 rounded-sm bg-[#0D7377] hover:bg-[#0A5D61] disabled:bg-[#94A3B8] disabled:cursor-not-allowed text-white text-[15px] font-semibold tracking-wide flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Création…</span>
                      </>
                    ) : (
                      <span>Créer mon compte</span>
                    )}
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Subtle Brand Footer inside Left White Panel */}
          <div className="pt-8 mt-6 border-t border-[#F1F5F9] flex items-center justify-between text-xs text-[#94A3B8]">
            <span className="font-semibold text-[#64748B]">Gestio</span>
            <span>Espace chiffré · RGPD</span>
          </div>
        </section>

        {/* ==================== RIGHT ARTISTIC WATERCOLOR PANEL ==================== */}
        <aside className="hidden lg:flex lg:col-span-7 relative overflow-hidden flex-col justify-between p-10 text-white select-none bg-[#0D7377]">
          {/* Bespoke cold-press watercolor texture */}
          <img
            src="/auth-watercolor-panel.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-[88%_68%] scale-[1.26]"
          />

          {/* Rich deep-teal color glaze preserving paper grain & salt blooms */}
          <div
            className="absolute inset-0 bg-gradient-to-br from-[#0D7377]/55 via-[#0B595D]/45 to-[#0F172A]/68"
            aria-hidden="true"
          />

          {/* Top minimal Gestio mark */}
          <div className="relative z-10 flex items-center">
            <div className="inline-flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white/15 backdrop-blur-xs border border-white/25 flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M12 3L3 7.5L12 12L21 7.5L12 3Z" fill="#FFFFFF" />
                  <path
                    d="M3 12L12 16.5L21 12"
                    stroke="#FFFFFF"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeOpacity="0.9"
                  />
                  <path
                    d="M3 16.5L12 21L21 16.5"
                    stroke="#FFFFFF"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeOpacity="0.7"
                  />
                </svg>
              </div>
              <span className="text-xs font-semibold tracking-[0.2em] uppercase text-white/90">
                Gestio
              </span>
            </div>
          </div>

          {/* Center Expressive Handwritten Editorial Headline */}
          <div className="relative z-10 text-center px-6 my-auto">
            <h2 className="font-handwritten text-[68px] xl:text-[78px] font-bold leading-[0.92] tracking-wide text-white drop-shadow-[0_6px_24px_rgba(15,23,42,0.4)]">
              {currentArtwork.line1}
            </h2>
            <p className="font-handwritten text-[42px] xl:text-[48px] font-semibold leading-tight text-white/95 mt-1 drop-shadow-[0_4px_18px_rgba(15,23,42,0.35)]">
              {currentArtwork.line2}
            </p>
            <p className="text-sm text-white/85 max-w-xs mx-auto mt-5 leading-relaxed font-normal drop-shadow-xs">
              {currentArtwork.subtitle}
            </p>
          </div>

          {/* Bottom discrete trust line */}
          <div className="relative z-10 flex items-center justify-between text-xs text-white/75 border-t border-white/15 pt-4">
            <span>Bureau de domiciliation</span>
            <span>Données hébergées en Europe</span>
          </div>
        </aside>
      </main>

      {/* ==================== DISCREET FLOATING DEMO BAR BELOW CARD ==================== */}
      <div className="relative z-10 mt-6 w-full max-w-[940px] flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3 rounded-xl bg-white/75 backdrop-blur-md border border-white/90 shadow-xs text-xs">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 text-[#475569]">
          <span className="font-semibold text-[#334155] mr-1">Identifiants démo :</span>
          <button
            type="button"
            onClick={() => fillDemoCredentials('camille.moreau', 'Gestio2026!')}
            className="px-2.5 py-1 rounded-md bg-white hover:bg-[#EBF6F5] border border-[#E2E8F0] hover:border-[#CBE5E3] text-[#334155] hover:text-[#0D7377] font-medium cursor-pointer"
          >
            Gérante
          </button>
          <button
            type="button"
            onClick={() => fillDemoCredentials('thomas.roux', 'Gestio2026!')}
            className="px-2.5 py-1 rounded-md bg-white hover:bg-[#EBF6F5] border border-[#E2E8F0] hover:border-[#CBE5E3] text-[#334155] hover:text-[#0D7377] font-medium cursor-pointer"
          >
            Équipe
          </button>
          <button
            type="button"
            onClick={() => fillDemoCredentials('marc.lambert', 'Client2026!')}
            className="px-2.5 py-1 rounded-md bg-white hover:bg-[#EBF6F5] border border-[#E2E8F0] hover:border-[#CBE5E3] text-[#334155] hover:text-[#0D7377] font-medium cursor-pointer"
          >
            Client
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[#64748B] font-medium mr-1">Accès 1 clic :</span>
          <button
            type="button"
            onClick={() => handleQuickDemo('gerant')}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0D7377]/10 hover:bg-[#0D7377] text-[#0D7377] hover:text-white font-semibold cursor-pointer"
          >
            <Building2 className="w-3.5 h-3.5" />
            Gérante
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemo('collaborateur')}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0D7377]/10 hover:bg-[#0D7377] text-[#0D7377] hover:text-white font-semibold cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            Équipe
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemo('client')}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0D7377]/10 hover:bg-[#0D7377] text-[#0D7377] hover:text-white font-semibold cursor-pointer"
          >
            <UserCheck className="w-3.5 h-3.5" />
            Client
          </button>
        </div>
      </div>
    </div>
  );
};
