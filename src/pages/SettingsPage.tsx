import React, { useState } from 'react';
import {
  AlertCircle,
  Bell,
  BellOff,
  BellRing,
  Building2,
  CheckSquare,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  KeyRound,
  Laptop,
  Lock,
  LogOut,
  Mail,
  RotateCcw,
  Send,
  Shield,
  ShieldAlert,
  Sliders,
  Smartphone,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGestio } from '../context/GestioContext';
import { useAuth } from '../context/AuthContext';
import { TeamAvatar } from '../components/ui/Avatar';
import { ActionButton, EmptyState, FormField, SuccessBanner } from '../components/ui/States';
import { PasswordStrengthMeter } from '../components/ui/PasswordStrengthMeter';
import { evaluatePasswordStrength } from '../utils/password';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SettingsPage: React.FC = () => {
  const {
    firmName,
    firmEmail,
    firmAddress,
    firmSiret,
    firmAgrement,
    teamMembers,
    clients,
    auditLogs,
    dossierTemplates,
    reminderTemplates,
    retentionSettings,
    settingsTab,
    setSettingsTab,
    currentRole,
    updateFirmSettings,
    updateRetentionSettings,
    updateReminderTemplate,
    toggleMemberActive,
    toggleMemberBillingWrite,
    resetDemoData,
    logAudit,
    pushToast,
    pushPermission,
    pushSettings,
    enablePushNotifications,
    disablePushNotifications,
    updatePushSettings,
    sendTestPush,
  } = useGestio();

  const {
    user: authUser,
    sessions,
    changePassword,
    revokeSession,
    logoutAllOtherSessions,
    logout,
  } = useAuth();

  const [nameInput, setNameInput] = useState(firmName);
  const [emailInput, setEmailInput] = useState(firmEmail);
  const [addressInput, setAddressInput] = useState(firmAddress);
  const [siretInput, setSiretInput] = useState(firmSiret);
  const [agrementInput, setAgrementInput] = useState(firmAgrement);
  const [savingFirm, setSavingFirm] = useState(false);
  const [savedFirmBanner, setSavedFirmBanner] = useState(false);

  // Security tab state
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showPwdFields, setShowPwdFields] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [pwdSuccess, setPwdSuccess] = useState(false);

  const [customTitle, setCustomTitle] = useState('');
  const [customBody, setCustomBody] = useState('');
  const [auditSearch, setAuditSearch] = useState('');
  const [gdprClientId, setGdprClientId] = useState(clients[0]?.id || 'cli-gn');
  const [exportingGdpr, setExportingGdpr] = useState(false);

  const isBrowserGranted = pushPermission === 'granted';
  const isPushActive =
    pushSettings.enabled && (isBrowserGranted || pushPermission === 'unsupported');

  const newPwdStrength = evaluatePasswordStrength(newPwd);
  const confirmPwdError =
    confirmPwd.length > 0 && confirmPwd !== newPwd
      ? 'Les deux mots de passe ne sont pas identiques.'
      : null;
  const canChangePwd =
    currentPwd.length > 0 && newPwdStrength.isValid && newPwd === confirmPwd && !savingPwd;

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError(null);
    setPwdSuccess(false);
    if (!canChangePwd) return;
    setSavingPwd(true);
    window.setTimeout(() => {
      const res = changePassword(currentPwd, newPwd);
      setSavingPwd(false);
      if (!res.ok) {
        setPwdError(res.error || 'Impossible de modifier le mot de passe.');
        return;
      }
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setPwdSuccess(true);
      pushToast('Mot de passe mis à jour', 'Votre nouveau mot de passe est actif.');
    }, 220);
  };

  const firmNameError = nameInput.trim().length < 2 ? 'Indiquez le nom de votre bureau.' : null;
  const firmEmailError = !EMAIL_REGEX.test(emailInput.trim())
    ? 'Adresse e-mail invalide (ex. contact@monbureau.fr).'
    : null;

  const handleSaveCabinet = (e: React.FormEvent) => {
    e.preventDefault();
    if (firmNameError || firmEmailError) return;
    setSavingFirm(true);
    window.setTimeout(() => {
      updateFirmSettings({
        firmName: nameInput.trim(),
        firmEmail: emailInput.trim(),
        firmAddress: addressInput.trim() || firmAddress,
        firmSiret: siretInput.trim() || firmSiret,
        firmAgrement: agrementInput.trim() || firmAgrement,
      });
      setSavingFirm(false);
      setSavedFirmBanner(true);
    }, 200);
  };

  const handleExportGdpr = () => {
    const client = clients.find((c) => c.id === gdprClientId);
    if (!client) return;
    setExportingGdpr(true);
    window.setTimeout(() => {
      const blob = new Blob([JSON.stringify(client, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `donnees-${client.code}.json`;
      a.click();
      URL.revokeObjectURL(url);
      logAudit('Export données personnelles', 'Export', client.name, 'Fichier JSON');
      pushToast('Données téléchargées', `Export complet créé pour ${client.name}.`);
      setExportingGdpr(false);
    }, 240);
  };

  const filteredAudit = auditLogs.filter((log) => {
    const q = auditSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      log.action.toLowerCase().includes(q) ||
      log.actorName.toLowerCase().includes(q) ||
      log.target.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">Réglages</h1>
        <p className="text-sm sm:text-base text-[#475569] mt-1">
          Personnalisez votre bureau, votre équipe, votre sécurité et vos alertes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Horizontal swipeable tabs on Mobile/Tablet, Vertical Sidebar on Desktop */}
        <aside className="lg:col-span-3 gestio-card p-2.5 sm:p-3">
          <div className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'cabinet', label: 'Mon bureau', icon: Building2, gerantOnly: false },
                { id: 'equipe', label: 'Membres', icon: Users, gerantOnly: true },
                { id: 'securite', label: 'Sécurité', icon: KeyRound, gerantOnly: false },
                { id: 'notifications', label: 'Alertes', icon: BellRing, gerantOnly: false },
                { id: 'modeles', label: 'Modèles', icon: Sliders, gerantOnly: false },
                { id: 'audit', label: 'Historique', icon: FileText, gerantOnly: true },
                { id: 'rgpd', label: 'Confidentialité', icon: Shield, gerantOnly: false },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = settingsTab === item.id;
              const locked = item.gerantOnly && currentRole !== 'gerant';
              return (
                <button
                  key={item.id}
                  onClick={() => setSettingsTab(item.id)}
                  className={`shrink-0 lg:w-full flex items-center justify-between gap-2 px-3.5 lg:px-4 py-2.5 lg:py-3 rounded-xl text-sm lg:text-[15px] font-medium whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#EBF6F5] text-[#0D7377] font-semibold'
                      : 'text-[#334155] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 lg:gap-3">
                    <Icon className="w-4 h-4 lg:w-4.5 lg:h-4.5 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {locked && <Lock className="w-3.5 h-3.5 text-[#94A3B8]" />}
                </button>
              );
            })}
          </div>

          <div className="hidden lg:block pt-2 mt-2 border-t border-[#F1F5F9]">
            <button
              onClick={resetDemoData}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[#475569] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Remettre les exemples
            </button>
          </div>
        </aside>

        {/* Right Panel */}
        <section className="lg:col-span-9 gestio-card p-5 sm:p-7">
          {/* TAB 1: MON BUREAU */}
          {settingsTab === 'cabinet' && (
            <form onSubmit={handleSaveCabinet} noValidate className="space-y-5 max-w-xl">
              <h2 className="text-xl font-bold text-[#0F172A]">Informations de mon bureau</h2>

              {savedFirmBanner && (
                <SuccessBanner
                  title="Modifications enregistrées"
                  description="Ces coordonnées apparaîtront sur vos prochaines factures."
                  onDismiss={() => setSavedFirmBanner(false)}
                />
              )}

              <FormField label="Nom du bureau" required error={firmNameError}>
                <input
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Ex. Gestio Domiciliation"
                  className="w-full h-11 px-4 rounded-xl border border-[#CBD5E1] text-base"
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="E-mail de contact" required error={firmEmailError}>
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Ex. contact@monbureau.fr"
                    className="w-full h-11 px-4 rounded-xl border border-[#CBD5E1] text-base"
                  />
                </FormField>
                <FormField label="Numéro SIRET">
                  <input
                    value={siretInput}
                    onChange={(e) => setSiretInput(e.target.value)}
                    placeholder="Ex. 794 112 850 00024"
                    className="w-full h-11 px-4 rounded-xl border border-[#CBD5E1] text-base tabular-nums"
                  />
                </FormField>
              </div>

              <FormField label="Agrément préfectoral">
                <input
                  value={agrementInput}
                  onChange={(e) => setAgrementInput(e.target.value)}
                  placeholder="Ex. Agrément DOM-75-2023-0419"
                  className="w-full h-11 px-4 rounded-xl border border-[#CBD5E1] text-base"
                />
              </FormField>

              <FormField label="Adresse du bureau">
                <input
                  value={addressInput}
                  onChange={(e) => setAddressInput(e.target.value)}
                  placeholder="Ex. 24 boulevard Haussmann, 75009 Paris"
                  className="w-full h-11 px-4 rounded-xl border border-[#CBD5E1] text-base"
                />
              </FormField>

              <ActionButton
                type="submit"
                disabled={Boolean(firmNameError || firmEmailError)}
                loading={savingFirm}
                loadingLabel="Enregistrement…"
              >
                Enregistrer les modifications
              </ActionButton>
            </form>
          )}

          {/* TAB 2: MEMBRES */}
          {settingsTab === 'equipe' &&
            (currentRole !== 'gerant' ? (
              <EmptyState
                illustration="users"
                title="Réservé au gérant"
                description="Seul le gérant peut gérer les accès et les droits des membres de l'équipe."
              />
            ) : (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-[#0F172A]">Membres de l&apos;équipe</h2>
                  <p className="text-sm text-[#475569] mt-1">
                    Gérez les accès et les droits des membres de votre bureau.
                  </p>
                </div>

                <div className="gestio-list-well rounded-2xl p-3 space-y-2.5">
                  {teamMembers.map((m) => (
                    <div
                      key={m.id}
                      className="gestio-row-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5">
                        <TeamAvatar member={m} size="md" />
                        <div>
                          <p className="text-base font-semibold text-[#0F172A]">{m.name}</p>
                          <p className="text-sm text-[#64748B]">
                            {m.role} · {m.email}
                          </p>
                        </div>
                      </div>
                      {m.systemRole === 'collaborateur' && (
                        <div className="flex items-center gap-4 text-sm">
                          <label className="flex items-center gap-2 text-[#334155] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={m.canWriteBilling}
                              onChange={() => toggleMemberBillingWrite(m.id)}
                              className="w-4 h-4 rounded text-[#0D7377]"
                            />
                            Peut facturer
                          </label>
                          <button
                            onClick={() => toggleMemberActive(m.id)}
                            className="px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-sm font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
                          >
                            {m.active ? 'Désactiver' : 'Réactiver'}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}

          {/* TAB 2B: SÉCURITÉ & CONNEXION */}
          {settingsTab === 'securite' && (
            <div className="space-y-8 max-w-2xl">
              <div>
                <h2 className="text-xl font-bold text-[#0F172A]">Sécurité de mon compte</h2>
                <p className="text-sm text-[#475569] mt-1">
                  Identifiant :{' '}
                  <span className="font-semibold text-[#0F172A]">@{authUser?.username}</span> ·{' '}
                  {authUser?.email}
                </p>
              </div>

              {/* 1. Change Password */}
              <form
                onSubmit={handlePasswordChange}
                noValidate
                className="p-5 sm:p-6 rounded-2xl border border-[#E2E8F0] space-y-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A]">Changer mon mot de passe</h3>
                    <p className="text-sm text-[#64748B] mt-0.5">
                      Choisissez au moins 8 caractères dont 1 majuscule et 1 chiffre.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPwdFields((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D7377] hover:underline cursor-pointer shrink-0"
                  >
                    {showPwdFields ? (
                      <>
                        <EyeOff className="w-4 h-4" /> Masquer
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4" /> Afficher
                      </>
                    )}
                  </button>
                </div>

                {pwdSuccess && (
                  <SuccessBanner
                    title="Mot de passe modifié"
                    description="Utilisez votre nouveau mot de passe lors de votre prochaine connexion."
                    onDismiss={() => setPwdSuccess(false)}
                  />
                )}

                {pwdError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex items-center gap-2 text-sm text-[#B91C1C]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 text-[#DC2626]" />
                    <span>{pwdError}</span>
                  </div>
                )}

                <FormField label="Mot de passe actuel" htmlFor="sec-cur-pwd" required>
                  <input
                    id="sec-cur-pwd"
                    type={showPwdFields ? 'text' : 'password'}
                    value={currentPwd}
                    onChange={(e) => {
                      setCurrentPwd(e.target.value);
                      setPwdError(null);
                    }}
                    placeholder="Saisissez votre mot de passe actuel"
                    className="w-full h-11 px-4 rounded-xl border border-[#CBD5E1] text-base"
                  />
                </FormField>

                <FormField label="Nouveau mot de passe" htmlFor="sec-new-pwd" required>
                  <input
                    id="sec-new-pwd"
                    type={showPwdFields ? 'text' : 'password'}
                    value={newPwd}
                    onChange={(e) => {
                      setNewPwd(e.target.value);
                      setPwdError(null);
                    }}
                    placeholder="Ex. Gestio2027!"
                    className="w-full h-11 px-4 rounded-xl border border-[#CBD5E1] text-base"
                  />
                  <PasswordStrengthMeter password={newPwd} />
                </FormField>

                <FormField
                  label="Confirmer le nouveau mot de passe"
                  htmlFor="sec-confirm-pwd"
                  required
                  error={confirmPwdError}
                >
                  <input
                    id="sec-confirm-pwd"
                    type={showPwdFields ? 'text' : 'password'}
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                    placeholder="Répétez le nouveau mot de passe"
                    className="w-full h-11 px-4 rounded-xl border border-[#CBD5E1] text-base"
                  />
                </FormField>

                <ActionButton
                  type="submit"
                  disabled={!canChangePwd}
                  loading={savingPwd}
                  loadingLabel="Mise à jour…"
                >
                  Mettre à jour le mot de passe
                </ActionButton>
              </form>

              {/* 2. Active Sessions */}
              <div className="p-5 sm:p-6 rounded-2xl border border-[#E2E8F0] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A]">Appareils connectés</h3>
                    <p className="text-sm text-[#64748B] mt-0.5">
                      Déconnectez à distance un appareil que vous n&apos;utilisez plus.
                    </p>
                  </div>
                  {sessions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        logoutAllOtherSessions();
                        pushToast('Autres appareils déconnectés', 'Seul cet appareil reste actif.');
                      }}
                      className="text-sm font-semibold text-[#DC2626] hover:underline cursor-pointer shrink-0"
                    >
                      Déconnecter les autres
                    </button>
                  )}
                </div>

                <div className="divide-y divide-[#F1F5F9]">
                  {sessions.map((s) => (
                    <div
                      key={s.id}
                      className="py-3.5 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#475569] shrink-0">
                          {s.device.toLowerCase().includes('iphone') ? (
                            <Smartphone className="w-5 h-5" />
                          ) : (
                            <Laptop className="w-5 h-5" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-semibold text-[#0F172A]">{s.device}</p>
                            {s.current && (
                              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#059669]">
                                Cet appareil
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#64748B] mt-0.5">
                            {s.location} · {s.startedAt}
                          </p>
                        </div>
                      </div>

                      {!s.current && (
                        <button
                          type="button"
                          onClick={() => {
                            revokeSession(s.id);
                            pushToast('Appareil déconnecté', s.device, 'info');
                          }}
                          className="px-3 py-1.5 rounded-xl border border-[#CBD5E1] text-xs font-semibold text-[#475569] hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer shrink-0"
                        >
                          Déconnecter
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#F1F5F9]">
                  <ActionButton
                    variant="secondary"
                    onClick={() => {
                      logout();
                      pushToast('Vous êtes déconnecté', 'À bientôt sur Gestio.', 'info');
                    }}
                    className="text-[#DC2626] border-[#FECACA] hover:bg-[#FEF2F2]"
                  >
                    <LogOut className="w-4 h-4" />
                    Se déconnecter de cet appareil
                  </ActionButton>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ALERTES */}
          {settingsTab === 'notifications' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-[#EBF6F5] border border-[#CBE5E3] flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#0D7377] text-white flex items-center justify-center shrink-0">
                    {pushPermission === 'denied' || !pushSettings.enabled ? (
                      <BellOff className="w-5 h-5" />
                    ) : (
                      <BellRing className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[#0F172A]">Alertes en direct</h2>
                    <p className="text-sm text-[#334155] mt-0.5">
                      Soyez prévenu sur votre écran dès qu&apos;un courrier ou un paiement arrive.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    onClick={() => updatePushSettings({ soundEnabled: !pushSettings.soundEnabled })}
                    className="h-11 px-4 rounded-xl bg-white border border-[#CBD5E1] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
                  >
                    {pushSettings.soundEnabled ? (
                      <>
                        <Volume2 className="w-4 h-4 text-[#0D7377]" /> Son actif
                      </>
                    ) : (
                      <>
                        <VolumeX className="w-4 h-4 text-[#64748B]" /> Silencieux
                      </>
                    )}
                  </button>
                  {isBrowserGranted && pushSettings.enabled ? (
                    <ActionButton variant="secondary" onClick={disablePushNotifications}>
                      Mettre en pause
                    </ActionButton>
                  ) : (
                    <ActionButton onClick={() => void enablePushNotifications()}>
                      <Bell className="w-4 h-4" />
                      Activer les alertes
                    </ActionButton>
                  )}
                </div>
              </div>

              {/* Quick test simulator */}
              <div className="p-5 rounded-2xl border border-[#E2E8F0] space-y-4">
                <h3 className="text-base font-bold text-[#0F172A]">Tester une alerte maintenant</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(
                    [
                      ['mail', 'Nouveau recommandé', Mail],
                      ['risk', 'Client en risque Rouge', ShieldAlert],
                      ['payment', 'Paiement reçu', CreditCard],
                      ['overdue', 'Facture en retard', AlertCircle],
                      ['dossier', 'Contrat à renouveler', FolderOpen],
                      ['task', 'Rappel tâche urgente', CheckSquare],
                    ] as const
                  ).map(([key, lbl, Icon]) => (
                    <button
                      key={key}
                      onClick={() => void sendTestPush(key)}
                      className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EBF6F5] border border-[#E2E8F0] text-left text-sm font-medium text-[#0F172A] cursor-pointer"
                    >
                      <Icon className="w-4 h-4 text-[#0D7377] shrink-0" />
                      <span className="truncate">{lbl}</span>
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!customTitle.trim()) return;
                    void sendTestPush('dossier', { title: customTitle, subtitle: customBody });
                    setCustomTitle('');
                    setCustomBody('');
                  }}
                  className="flex flex-col sm:flex-row gap-3 pt-2"
                >
                  <input
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="Ex. Nouveau message de Marc Lambert"
                    className="flex-1 h-11 px-4 rounded-xl border border-[#CBD5E1] text-sm"
                  />
                  <input
                    value={customBody}
                    onChange={(e) => setCustomBody(e.target.value)}
                    placeholder="Détail de l'alerte…"
                    className="flex-1 h-11 px-4 rounded-xl border border-[#CBD5E1] text-sm"
                  />
                  <ActionButton
                    type="submit"
                    variant="secondary"
                    disabled={!customTitle.trim()}
                  >
                    <Send className="w-4 h-4" />
                    Tester
                  </ActionButton>
                </form>
              </div>
            </div>
          )}

          {/* TAB 4: MODÈLES */}
          {settingsTab === 'modeles' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#0F172A]">Modèles de dossiers</h2>
                <div className="mt-4 space-y-3">
                  {dossierTemplates.map((tpl) => (
                    <div key={tpl.id} className="p-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]">
                      <p className="text-base font-semibold text-[#0F172A]">{tpl.category}</p>
                      <p className="text-sm text-[#475569] mt-1">
                        {tpl.steps.map((s) => s.label).join(' → ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] space-y-4">
                <h2 className="text-xl font-bold text-[#0F172A]">Messages de rappel e-mail</h2>
                {reminderTemplates.map((rem) => (
                  <div key={rem.id} className="p-4 rounded-2xl border border-[#E2E8F0] space-y-2.5">
                    <p className="text-sm font-bold text-[#0F172A]">{rem.name}</p>
                    <input
                      value={rem.subject}
                      onChange={(e) => updateReminderTemplate(rem.id, { subject: e.target.value })}
                      className="w-full h-10 px-3.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm"
                    />
                    <textarea
                      rows={2}
                      value={rem.body}
                      onChange={(e) => updateReminderTemplate(rem.id, { body: e.target.value })}
                      className="w-full p-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm resize-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: HISTORIQUE (AUDIT) */}
          {settingsTab === 'audit' &&
            (currentRole !== 'gerant' ? (
              <EmptyState
                illustration="shield"
                title="Réservé au gérant"
                description="L'historique complet des connexions et des actions sensibles est accessible uniquement au gérant."
              />
            ) : (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-xl font-bold text-[#0F172A]">Historique des actions</h2>
                  <input
                    value={auditSearch}
                    onChange={(e) => setAuditSearch(e.target.value)}
                    placeholder="Filtrer par nom ou action…"
                    className="h-10 px-3.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm w-full sm:w-64"
                  />
                </div>
                <div className="gestio-list-well rounded-2xl p-3 space-y-2.5 max-h-[460px] overflow-y-auto">
                  {filteredAudit.map((entry) => (
                    <div
                      key={entry.id}
                      className="gestio-row-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-[#0F172A]">
                          {entry.action} — <span className="text-[#0D7377]">{entry.target}</span>
                        </p>
                        <p className="text-[#475569] mt-0.5">{entry.details}</p>
                      </div>
                      <span className="text-xs text-[#64748B] shrink-0">
                        {entry.actorName} · {entry.timestamp}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}

          {/* TAB 6: CONFIDENTIALITÉ (RGPD) */}
          {settingsTab === 'rgpd' && (
            <div className="space-y-6 max-w-2xl">
              <h2 className="text-xl font-bold text-[#0F172A]">Confidentialité &amp; Règles</h2>

              <div className="space-y-3">
                <label className="flex items-center justify-between p-4 rounded-2xl border border-[#E2E8F0] cursor-pointer">
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      Exiger les pièces validées avant d&apos;activer un contrat
                    </p>
                    <p className="text-sm text-[#64748B]">
                      Évite d&apos;ouvrir une domiciliation avec un dossier incomplet.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={retentionSettings.requireValidatedDocsForContract}
                    onChange={(e) =>
                      updateRetentionSettings({
                        requireValidatedDocsForContract: e.target.checked,
                      })
                    }
                    className="w-5 h-5 rounded text-[#0D7377]"
                  />
                </label>

                <label className="flex items-center justify-between p-4 rounded-2xl border border-[#E2E8F0] cursor-pointer">
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      Bloquer l&apos;envoi postal en cas d&apos;impayé
                    </p>
                    <p className="text-sm text-[#64748B]">
                      Empêche la réexpédition si le client est suspendu.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={retentionSettings.blockForwardingOnUnpaid}
                    onChange={(e) =>
                      updateRetentionSettings({ blockForwardingOnUnpaid: e.target.checked })
                    }
                    className="w-5 h-5 rounded text-[#0D7377]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField label="Conservation pièces (ans)">
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={retentionSettings.kycDocumentsYears}
                    onChange={(e) =>
                      updateRetentionSettings({ kycDocumentsYears: Number(e.target.value) || 5 })
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base font-bold tabular-nums"
                  />
                </FormField>
                <FormField label="Archivage courrier (mois)">
                  <input
                    type="number"
                    min={3}
                    max={60}
                    value={retentionSettings.mailArchiveMonths}
                    onChange={(e) =>
                      updateRetentionSettings({ mailArchiveMonths: Number(e.target.value) || 12 })
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base font-bold tabular-nums"
                  />
                </FormField>
                <FormField label="Seuil impayé risque (€)">
                  <input
                    type="number"
                    min={10}
                    step={10}
                    value={retentionSettings.unpaidRiskThresholdEur}
                    onChange={(e) =>
                      updateRetentionSettings({
                        unpaidRiskThresholdEur: Number(e.target.value) || 150,
                      })
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base font-bold tabular-nums"
                  />
                </FormField>
              </div>

              <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                <p className="text-sm font-semibold text-[#0F172A]">
                  Télécharger les données personnelles d&apos;un client (RGPD)
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <select
                    value={gdprClientId}
                    onChange={(e) => setGdprClientId(e.target.value)}
                    className="flex-1 h-11 px-3.5 rounded-xl bg-white border border-[#CBD5E1] text-sm"
                  >
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <ActionButton
                    variant="secondary"
                    loading={exportingGdpr}
                    loadingLabel="Export…"
                    onClick={handleExportGdpr}
                  >
                    <Download className="w-4 h-4" />
                    Télécharger
                  </ActionButton>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
