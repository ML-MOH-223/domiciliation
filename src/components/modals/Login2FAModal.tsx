import React, { useState } from 'react';
import { ArrowRight, KeyRound, Lock, ShieldCheck, Smartphone } from 'lucide-react';
import { useGestio } from '../../context/GestioContext';
import { GestioLogo } from '../layout/Sidebar';
import { ActionButton, FormField } from '../ui/States';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const Login2FAModal: React.FC = () => {
  const { loginScreenOpen, setLoginScreenOpen, logAudit, pushToast, setCurrentRole } = useGestio();
  const [step, setStep] = useState<'credentials' | '2fa'>('credentials');
  const [email, setEmail] = useState('c.moreau@gestio-domiciliation.fr');
  const [password, setPassword] = useState('MonMotDePasse2026');
  const [otp, setOtp] = useState('482916');
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  if (!loginScreenOpen) return null;

  const emailError = !EMAIL_REGEX.test(email.trim())
    ? 'Indiquez une adresse e-mail valide (ex. camille@gestio.fr).'
    : null;
  const passwordError =
    password.trim().length < 6 ? 'Le mot de passe doit contenir au moins 6 caractères.' : null;
  const otpError = otp.length !== 6 ? 'Saisissez les 6 chiffres affichés sur votre téléphone.' : null;

  const handleCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (emailError || passwordError) return;
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setStep('2fa');
    }, 200);
  };

  const handleVerify2FA = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched((prev) => ({ ...prev, otp: true }));
    if (otpError) return;
    setSubmitting(true);
    window.setTimeout(() => {
      const role = email.includes('t.roux') ? 'collaborateur' : 'gerant';
      setCurrentRole(role);
      logAudit(
        'Connexion validée (double sécurité)',
        'Connexion',
        email,
        'Code à 6 chiffres vérifié'
      );
      pushToast('Connexion réussie', `Bienvenue sur Gestio.`);
      setSubmitting(false);
      setStep('credentials');
      setLoginScreenOpen(false);
    }, 240);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#E2E8F0] shadow-2xl p-8 animate-modal-in space-y-6">
        <div className="flex items-center justify-between">
          <GestioLogo />
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#059669]">
            <Lock className="w-3.5 h-3.5" />
            Connexion protégée
          </span>
        </div>

        {step === 'credentials' ? (
          <form onSubmit={handleCredentials} noValidate className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-[#0F172A]">Se connecter</h1>
              <p className="text-sm text-[#475569] mt-1">
                Accédez à l&apos;espace sécurisé de votre bureau.
              </p>
            </div>

            <FormField
              label="Adresse e-mail"
              required
              error={touched.email ? emailError : null}
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                placeholder="Ex. camille@gestio-domiciliation.fr"
                className={`w-full h-11 px-4 rounded-xl border text-base focus:outline-none ${
                  touched.email && emailError ? 'border-[#DC2626]' : 'border-[#CBD5E1] focus:border-[#0D7377]'
                }`}
              />
            </FormField>

            <FormField
              label="Mot de passe"
              required
              error={touched.password ? passwordError : null}
            >
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                placeholder="Votre mot de passe"
                className={`w-full h-11 px-4 rounded-xl border text-base focus:outline-none ${
                  touched.password && passwordError ? 'border-[#DC2626]' : 'border-[#CBD5E1] focus:border-[#0D7377]'
                }`}
              />
            </FormField>

            <ActionButton
              type="submit"
              disabled={Boolean(emailError || passwordError)}
              loading={submitting}
              loadingLabel="Vérification…"
              className="w-full"
            >
              Continuer
              <ArrowRight className="w-4 h-4" />
            </ActionButton>

            <div className="flex items-center justify-between text-sm pt-1">
              <button
                type="button"
                onClick={() =>
                  pushToast(
                    'Lien envoyé par e-mail',
                    `Vérifiez votre boîte ${email} pour choisir un nouveau mot de passe.`,
                    'info'
                  )
                }
                className="text-[#0D7377] font-medium hover:underline cursor-pointer"
              >
                Mot de passe oublié ?
              </button>
              <button
                type="button"
                onClick={() => setLoginScreenOpen(false)}
                className="text-[#475569] hover:text-[#0F172A] cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerify2FA} noValidate className="space-y-5">
            <div className="p-4 rounded-2xl bg-[#EBF6F5] border border-[#CBE5E3] flex items-start gap-3">
              <Smartphone className="w-5 h-5 text-[#0D7377] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#0D7377]">Vérification en 2 étapes</p>
                <p className="text-sm text-[#334155] mt-0.5">
                  Recopiez le code à 6 chiffres affiché sur votre application de sécurité.
                </p>
              </div>
            </div>

            <FormField
              label="Code de sécurité à 6 chiffres"
              required
              error={touched.otp ? otpError : null}
            >
              <div className="relative">
                <KeyRound className="w-4.5 h-4.5 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  onBlur={() => setTouched((t) => ({ ...t, otp: true }))}
                  placeholder="000000"
                  className="w-full h-12 pl-11 pr-4 rounded-xl border border-[#CBD5E1] text-xl font-bold tracking-[0.35em] text-center tabular-nums focus:outline-none focus:border-[#0D7377]"
                />
              </div>
            </FormField>

            <ActionButton
              type="submit"
              disabled={Boolean(otpError)}
              loading={submitting}
              loadingLabel="Ouverture de votre espace…"
              className="w-full"
            >
              <ShieldCheck className="w-4 h-4" />
              Valider le code
            </ActionButton>

            <button
              type="button"
              onClick={() => setStep('credentials')}
              className="w-full text-sm text-[#475569] hover:text-[#0F172A] cursor-pointer"
            >
              ← Changer d&apos;adresse e-mail
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
