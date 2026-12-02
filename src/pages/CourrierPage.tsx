import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Bell,
  FileScan,
  Inbox,
  Mail,
  Package,
  Plus,
  Search,
  Send,
  ShieldAlert,
  Truck,
  UserCheck,
  X,
} from 'lucide-react';
import { useGestio } from '../context/GestioContext';
import { MailItem, MailType } from '../types/gestio';
import { formatCurrency } from '../utils/format';
import { ClientBadge } from '../components/ui/Avatar';
import { MailStatusBadge, MailTypeBadge } from '../components/ui/Badges';
import { ActionButton, EmptyState, FormField } from '../components/ui/States';

type MailTab = 'todo' | 'all' | 'recommandes' | 'unassigned';

export const CourrierPage: React.FC = () => {
  const {
    mailItems,
    clients,
    contracts,
    retentionSettings,
    openClientDetail,
    addMailItem,
    notifyClientForMail,
    updateMailStatus,
    setMailActionChoice,
    recordMailPickup,
    requestMailForwarding,
    assignUnassignedMail,
    getClientById,
    pushToast,
  } = useGestio();

  const [tab, setTab] = useState<MailTab>('todo');
  const [search, setSearch] = useState('');

  // Modals
  const [newMailOpen, setNewMailOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [pickupTarget, setPickupTarget] = useState<MailItem | null>(null);
  const [pickupName, setPickupName] = useState('');
  const [pickupChecked, setPickupChecked] = useState(true);

  const [forwardTarget, setForwardTarget] = useState<MailItem | null>(null);
  const [forwardMode, setForwardMode] = useState<'Courrier simple' | 'Lettre suivie' | 'Chronopost'>(
    'Lettre suivie'
  );
  const [forwardRebill, setForwardRebill] = useState(true);

  const [assignTarget, setAssignTarget] = useState<MailItem | null>(null);
  const [assignClientId, setAssignClientId] = useState('');

  // Quick-register form state
  const [formClientId, setFormClientId] = useState<string>('cli-gn');
  const [formUnassigned, setFormUnassigned] = useState('');
  const [formSender, setFormSender] = useState('');
  const [formType, setFormType] = useState<MailType>('Lettre');
  const [formTracking, setFormTracking] = useState('');
  const [formContentScan, setFormContentScan] = useState(false);
  const [formAutoNotify, setFormAutoNotify] = useState(true);
  const [touchedSender, setTouchedSender] = useState(false);

  const eligibleClients = useMemo(
    () =>
      clients.filter((c) =>
        contracts.some(
          (ctr) => ctr.clientId === c.id && (ctr.status === 'Actif' || ctr.status === 'En préavis')
        )
      ),
    [clients, contracts]
  );

  const stats = useMemo(
    () => ({
      todo: mailItems.filter((m) => m.status === 'Reçu' || m.status === 'En attente de retrait')
        .length,
      recommandes: mailItems.filter(
        (m) => m.type === 'Recommandé' && m.status !== 'Retiré' && m.status !== 'Archivé'
      ).length,
      unassigned: mailItems.filter((m) => m.clientId === null).length,
    }),
    [mailItems]
  );

  const filteredMail = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mailItems.filter((m) => {
      if (tab === 'todo' && m.status !== 'Reçu' && m.status !== 'En attente de retrait') {
        return false;
      }
      if (tab === 'recommandes' && m.type !== 'Recommandé') return false;
      if (tab === 'unassigned' && m.clientId !== null) return false;
      if (q) {
        const client = m.clientId ? getClientById(m.clientId) : null;
        return (
          m.reference.toLowerCase().includes(q) ||
          m.sender.toLowerCase().includes(q) ||
          (client?.name.toLowerCase().includes(q) ?? false) ||
          (m.unassignedRecipient?.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
  }, [mailItems, tab, search, getClientById]);

  const selectedFormClientHasContract = useMemo(() => {
    if (!formClientId || formClientId === 'UNASSIGNED') return false;
    return contracts.some(
      (ctr) =>
        ctr.clientId === formClientId && (ctr.status === 'Actif' || ctr.status === 'En préavis')
    );
  }, [formClientId, contracts]);

  const senderError =
    formSender.trim().length < 2
      ? "Indiquez qui a envoyé ce courrier (ex. Impôts, URSSAF, Banque)."
      : null;

  const handleCreateMail = (e: React.FormEvent) => {
    e.preventDefault();
    setTouchedSender(true);
    if (senderError) return;
    setSubmitting(true);
    window.setTimeout(() => {
      addMailItem({
        clientId: formClientId === 'UNASSIGNED' ? null : formClientId,
        unassignedRecipient: formClientId === 'UNASSIGNED' ? formUnassigned.trim() : undefined,
        sender: formSender.trim(),
        type: formType,
        trackingNumber:
          formType === 'Recommandé' ? formTracking.trim() || '2C 190 442 1108 5' : undefined,
        contentScan: formContentScan ? `Scan_${Date.now().toString().slice(-4)}.pdf` : undefined,
        autoNotify: formAutoNotify,
      });
      setFormSender('');
      setFormTracking('');
      setFormUnassigned('');
      setTouchedSender(false);
      setSubmitting(false);
      setNewMailOpen(false);
    }, 200);
  };

  const forwardCostMap = {
    'Courrier simple': 3.5,
    'Lettre suivie': 8.5,
    Chronopost: 14.5,
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Header — One single primary CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">Courrier</h1>
          <p className="text-sm sm:text-base text-[#475569] mt-1">
            Enregistrez chaque lettre reçue, prévenez le client et suivez la remise.
          </p>
        </div>

        <button
          onClick={() => setNewMailOpen(true)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#0D7377] hover:bg-[#0A5D61] text-white text-sm font-semibold shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Enregistrer un courrier
        </button>
      </div>

      {/* 3 Simple KPI Cards */}
      <div className="grid grid-cols-3 gap-3 sm:gap-5">
        <button
          onClick={() => setTab('todo')}
          className="text-left gestio-card-interactive p-3.5 sm:p-6 cursor-pointer"
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs sm:text-sm font-semibold text-[#475569] truncate">À traiter</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#EBF6F5] text-[#0D7377] flex items-center justify-center shrink-0">
              <Inbox className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums mt-2 sm:mt-3">{stats.todo}</p>
        </button>

        <button
          onClick={() => setTab('recommandes')}
          className="text-left gestio-card-interactive p-3.5 sm:p-6 cursor-pointer"
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs sm:text-sm font-semibold text-[#475569] truncate">Recommandés</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#DC2626] tabular-nums mt-2 sm:mt-3">{stats.recommandes}</p>
        </button>

        <button
          onClick={() => setTab('unassigned')}
          className="text-left gestio-card-interactive p-3.5 sm:p-6 cursor-pointer"
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs sm:text-sm font-semibold text-[#475569] truncate">À attribuer</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums mt-2 sm:mt-3">{stats.unassigned}</p>
        </button>
      </div>

      {/* Main Card */}
      <section className="gestio-card overflow-hidden">
        <div className="px-4 sm:px-5 pt-2 border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'todo', label: "À traiter", count: stats.todo },
                { id: 'all', label: 'Tous', count: mailItems.length },
                {
                  id: 'recommandes',
                  label: 'Recommandés',
                  count: mailItems.filter((m) => m.type === 'Recommandé').length,
                },
                { id: 'unassigned', label: 'À attribuer', count: stats.unassigned },
              ] as const
            ).map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`relative py-4 px-3.5 inline-flex items-center gap-2 text-sm font-medium whitespace-nowrap cursor-pointer ${
                    active ? 'text-[#0D7377] font-semibold' : 'text-[#475569]'
                  }`}
                >
                  <span>{t.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-semibold tabular-nums ${
                      active ? 'bg-[#EBF6F5] text-[#0D7377]' : 'bg-[#F1F5F9] text-[#475569]'
                    }`}
                  >
                    {t.count}
                  </span>
                  {active && (
                    <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#0D7377] rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="pb-3 lg:pb-2 w-full sm:w-72 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Chercher un client ou expéditeur…"
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm focus:outline-none focus:bg-white focus:border-[#0D7377]"
            />
          </div>
        </div>

        {filteredMail.length > 0 ? (
          <div className="gestio-list-well p-3 sm:p-4 space-y-2.5">
            <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-5 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B]">
              <span className="col-span-4">Expéditeur &amp; Type</span>
              <span className="col-span-3">Client &amp; Réception</span>
              <span className="col-span-2">Statut</span>
              <span className="col-span-3 text-right">Actions</span>
            </div>

            {filteredMail.map((item) => {
              const client = item.clientId ? getClientById(item.clientId) : null;
              const isSuspended = client?.status === 'Suspendu';
              const accent = !item.clientId
                ? 'bg-[#DC2626]'
                : item.type === 'Recommandé'
                  ? 'bg-[#EA580C]'
                  : item.status === 'Retiré' || item.status === 'Réexpédié' || item.status === 'Archivé'
                    ? 'bg-[#059669]'
                    : 'bg-[#0D7377]';

              return (
                <div
                  key={item.id}
                  className="gestio-row-card relative overflow-hidden p-4 lg:px-5 lg:py-4 grid grid-cols-1 lg:grid-cols-12 lg:items-center gap-3.5 lg:gap-4"
                >
                  <span className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${accent}`} />

                  {/* Sender & Type */}
                  <div className="lg:col-span-4 pl-2 space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-[#0F172A]">{item.sender}</span>
                      <MailTypeBadge type={item.type} />
                      <span className="lg:hidden">
                        <MailStatusBadge status={item.status} />
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] tabular-nums">
                      Réf. {item.reference}
                      {item.retentionDeadline ? (
                        <span className="ml-2 text-[#DC2626] font-semibold">
                          · Retrait avant le {item.retentionDeadline}
                        </span>
                      ) : null}
                    </p>
                  </div>

                  {/* Client & Date */}
                  <div className="lg:col-span-3 pl-2 lg:pl-0 space-y-1 min-w-0">
                    {client ? (
                      <button
                        onClick={() => openClientDetail(client.id)}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D7377] hover:underline cursor-pointer max-w-full"
                      >
                        <ClientBadge
                          initials={client.initials}
                          bg={client.avatarBg}
                          text={client.avatarText}
                          size="sm"
                        />
                        <span className="truncate">{client.name}</span>
                      </button>
                    ) : (
                      <span className="text-sm text-[#DC2626] font-semibold">
                        Non attribué ({item.unassignedRecipient})
                      </span>
                    )}
                    <p className="text-xs text-[#64748B]">
                      {item.receivedDate} à {item.receivedTime}
                      {item.pickupConfirmed ? (
                        <span className="ml-1.5 text-[#059669] font-medium">
                          · Remis à {item.pickupBy}
                        </span>
                      ) : null}
                    </p>
                    {isSuspended && retentionSettings.blockForwardingOnUnpaid && (
                      <p className="text-xs text-[#DC2626] font-semibold">
                        Envoi suspendu (impayé).
                      </p>
                    )}
                  </div>

                  {/* Status (Desktop) */}
                  <div className="hidden lg:block lg:col-span-2 whitespace-nowrap">
                    <MailStatusBadge status={item.status} />
                  </div>

                  {/* Clear, calm action buttons */}
                  <div className="lg:col-span-3 pl-2 lg:pl-0 flex flex-wrap items-center lg:justify-end gap-2 shrink-0">
                    {!item.clientId ? (
                      <button
                        onClick={() => {
                          setAssignTarget(item);
                          setAssignClientId(eligibleClients[0]?.id || '');
                        }}
                        className="h-10 px-4 rounded-xl bg-[#0D7377] hover:bg-[#0A5D61] text-white text-sm font-semibold cursor-pointer"
                      >
                        Attribuer à un client
                      </button>
                    ) : (
                      <>
                        {item.status === 'Reçu' && (
                          <button
                            onClick={() => notifyClientForMail(item.id)}
                            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#EBF6F5] hover:bg-[#D8ECEA] text-[#0D7377] text-sm font-semibold cursor-pointer"
                          >
                            <Bell className="w-4 h-4" />
                            Prévenir le client
                          </button>
                        )}
                        {item.envelopeScan && (
                          <button
                            onClick={() =>
                              pushToast('Scan ouvert', item.contentScan || item.envelopeScan, 'info')
                            }
                            className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] text-sm font-medium text-[#334155] cursor-pointer"
                          >
                            <FileScan className="w-4 h-4" />
                            {item.contentScan ? 'Voir le PDF' : 'Scanner'}
                          </button>
                        )}
                        {(item.status === 'Reçu' ||
                          item.status === 'Notifié' ||
                          item.status === 'En attente de retrait') && (
                          <>
                            <button
                              onClick={() => {
                                setPickupTarget(item);
                                setPickupName(client?.primaryContactName || '');
                                setPickupChecked(true);
                              }}
                              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#ECFDF5] hover:text-[#059669] text-sm font-medium text-[#334155] cursor-pointer"
                            >
                              <UserCheck className="w-4 h-4" />
                              Remettre
                            </button>
                            <button
                              onClick={() => {
                                setForwardTarget(item);
                                setForwardMode('Lettre suivie');
                                setForwardRebill(true);
                              }}
                              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] text-sm font-medium text-[#334155] cursor-pointer"
                            >
                              <Truck className="w-4 h-4" />
                              Réexpédier
                            </button>
                          </>
                        )}
                        {(item.status === 'Retiré' || item.status === 'Réexpédié') && (
                          <button
                            onClick={() => updateMailStatus(item.id, 'Archivé')}
                            className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] text-sm font-medium text-[#475569] cursor-pointer"
                          >
                            <Archive className="w-4 h-4" />
                            Archiver
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            illustration="inbox"
            title="Tout le courrier est traité !"
            description="Aucun courrier en attente dans cette catégorie."
            actionLabel="Enregistrer un courrier"
            onAction={() => setNewMailOpen(true)}
          />
        )}
      </section>

      {/* Modal: Enregistrer un courrier */}
      {newMailOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45"
          onClick={() => !submitting && setNewMailOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[92dvh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Enregistrer un courrier</h2>
                <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
                  Le client reçoit un e-mail sécurisé sans aucun détail confidentiel.
                </p>
              </div>
              <button
                onClick={() => setNewMailOpen(false)}
                className="p-2 rounded-xl text-[#64748B] cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMail} noValidate className="p-5 sm:p-6 space-y-5 overflow-y-auto pb-safe">
              <FormField label="Pour quel client ?">
                <select
                  value={formClientId}
                  onChange={(e) => setFormClientId(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base bg-white"
                >
                  <option value="UNASSIGNED">Client inconnu (mettre dans « À attribuer »)</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.status})
                    </option>
                  ))}
                </select>
                {formClientId !== 'UNASSIGNED' && !selectedFormClientHasContract && (
                  <p className="mt-2 text-sm text-[#DC2626]">
                    Ce client n&apos;a pas de contrat actif : le courrier sera placé dans « À
                    attribuer ».
                  </p>
                )}
              </FormField>

              {formClientId === 'UNASSIGNED' && (
                <FormField label="Nom écrit sur l'enveloppe">
                  <input
                    value={formUnassigned}
                    onChange={(e) => setFormUnassigned(e.target.value)}
                    placeholder="Ex. SAS Horizon Logistique"
                    className="w-full h-11 px-4 rounded-xl border border-[#CBD5E1] text-base"
                  />
                </FormField>
              )}

              <FormField
                label="Qui a envoyé ce courrier ?"
                required
                error={touchedSender ? senderError : null}
              >
                <input
                  value={formSender}
                  onChange={(e) => setFormSender(e.target.value)}
                  onBlur={() => setTouchedSender(true)}
                  placeholder="Ex. Impôts (DGFiP), URSSAF, Banque Populaire…"
                  className={`w-full h-11 px-4 rounded-xl border text-base ${
                    touchedSender && senderError ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                  }`}
                />
              </FormField>

              <FormField label="Type de courrier">
                <div className="grid grid-cols-3 gap-2.5">
                  {(['Lettre', 'Recommandé', 'Colis'] as MailType[]).map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setFormType(t)}
                      className={`h-11 rounded-xl text-sm font-semibold border flex items-center justify-center gap-2 cursor-pointer ${
                        formType === t
                          ? 'bg-[#EBF6F5] border-[#0D7377] text-[#0D7377]'
                          : 'bg-white border-[#CBD5E1] text-[#334155]'
                      }`}
                    >
                      {t === 'Colis' ? <Package className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
                      {t}
                    </button>
                  ))}
                </div>
              </FormField>

              {formType === 'Recommandé' && (
                <FormField label="Numéro de suivi (avis de passage)">
                  <input
                    value={formTracking}
                    onChange={(e) => setFormTracking(e.target.value)}
                    placeholder="Ex. 2C 190 442 1108 5"
                    className="w-full h-11 px-4 rounded-xl border border-[#CBD5E1] text-base tabular-nums"
                  />
                </FormField>
              )}

              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3 text-sm">
                <label className="flex items-center gap-3 text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formContentScan}
                    onChange={(e) => setFormContentScan(e.target.checked)}
                    className="w-4.5 h-4.5 rounded text-[#0D7377]"
                  />
                  Ajouter le scan PDF du contenu
                </label>
                <label className="flex items-center gap-3 text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formAutoNotify}
                    onChange={(e) => setFormAutoNotify(e.target.checked)}
                    className="w-4.5 h-4.5 rounded text-[#0D7377]"
                  />
                  Prévenir le client par e-mail immédiatement
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <ActionButton
                  type="button"
                  variant="secondary"
                  onClick={() => setNewMailOpen(false)}
                >
                  Annuler
                </ActionButton>
                <ActionButton
                  type="submit"
                  disabled={Boolean(senderError)}
                  loading={submitting}
                  loadingLabel="Enregistrement…"
                >
                  <Send className="w-4 h-4" />
                  Enregistrer
                </ActionButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Preuve de retrait */}
      {pickupTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45"
          onClick={() => setPickupTarget(null)}
        >
          <div
            className="w-full max-w-md max-h-[90dvh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <h3 className="text-lg sm:text-xl font-bold text-[#0F172A]">Confirmer la remise</h3>
              <button
                onClick={() => setPickupTarget(null)}
                className="p-2 rounded-xl text-[#64748B] cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!pickupName.trim() || !pickupChecked) return;
                recordMailPickup(pickupTarget.id, pickupName);
                setPickupTarget(null);
                setPickupName('');
              }}
              className="p-5 sm:p-6 space-y-4 overflow-y-auto pb-safe"
            >
              <FormField
                label="Qui retire ce courrier ?"
                required
                error={!pickupName.trim() ? 'Indiquez le nom de la personne.' : null}
              >
                <input
                  value={pickupName}
                  onChange={(e) => setPickupName(e.target.value)}
                  placeholder="Ex. Marc Lambert"
                  className="w-full h-11 px-4 rounded-xl border border-[#CBD5E1] text-base"
                />
              </FormField>
              <label className="flex items-start gap-3 p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#065F46] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pickupChecked}
                  onChange={(e) => setPickupChecked(e.target.checked)}
                  className="mt-1 w-4.5 h-4.5 rounded text-[#059669]"
                />
                <span>Pièce d&apos;identité vérifiée et courrier remis en main propre.</span>
              </label>
              <div className="flex justify-end gap-3 pt-2">
                <ActionButton
                  type="button"
                  variant="secondary"
                  onClick={() => setPickupTarget(null)}
                >
                  Annuler
                </ActionButton>
                <ActionButton type="submit" disabled={!pickupName.trim() || !pickupChecked}>
                  Confirmer le retrait
                </ActionButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Réexpédition */}
      {forwardTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45"
          onClick={() => setForwardTarget(null)}
        >
          <div
            className="w-full max-w-md max-h-[90dvh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <h3 className="text-lg sm:text-xl font-bold text-[#0F172A]">Envoyer par la poste</h3>
              <button
                onClick={() => setForwardTarget(null)}
                className="p-2 rounded-xl text-[#64748B] cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const ok = requestMailForwarding(
                  forwardTarget.id,
                  forwardMode,
                  forwardCostMap[forwardMode],
                  forwardRebill
                );
                if (ok) setForwardTarget(null);
              }}
              className="p-5 sm:p-6 space-y-4 overflow-y-auto pb-safe"
            >
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm">
                <p className="text-[#64748B]">Adresse de destination</p>
                <p className="font-semibold text-[#0F172A] mt-1">
                  {forwardTarget.clientId
                    ? getClientById(forwardTarget.clientId)?.forwardingAddress
                    : '—'}
                </p>
              </div>

              <FormField label="Mode d'envoi">
                <select
                  value={forwardMode}
                  onChange={(e) =>
                    setForwardMode(
                      e.target.value as 'Courrier simple' | 'Lettre suivie' | 'Chronopost'
                    )
                  }
                  className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base bg-white"
                >
                  <option value="Courrier simple">Courrier simple (3,50 € HT)</option>
                  <option value="Lettre suivie">Lettre suivie (8,50 € HT)</option>
                  <option value="Chronopost">Chronopost (14,50 € HT)</option>
                </select>
              </FormField>

              <label className="flex items-center gap-3 text-sm text-[#0F172A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={forwardRebill}
                  onChange={(e) => setForwardRebill(e.target.checked)}
                  className="w-4.5 h-4.5 rounded text-[#0D7377]"
                />
                Ajouter automatiquement sur la facture client (
                {formatCurrency(forwardCostMap[forwardMode] * 1.2)} TTC)
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <ActionButton
                  type="button"
                  variant="secondary"
                  onClick={() => setForwardTarget(null)}
                >
                  Annuler
                </ActionButton>
                <ActionButton type="submit">Valider l&apos;envoi</ActionButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Attribuer */}
      {assignTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45"
          onClick={() => setAssignTarget(null)}
        >
          <div
            className="w-full max-w-md max-h-[90dvh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <h3 className="text-lg sm:text-xl font-bold text-[#0F172A]">Attribuer ce courrier</h3>
              <button
                onClick={() => setAssignTarget(null)}
                className="p-2 rounded-xl text-[#64748B] cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!assignClientId) return;
                if (assignUnassignedMail(assignTarget.id, assignClientId)) {
                  setAssignTarget(null);
                  setAssignClientId('');
                }
              }}
              className="p-5 sm:p-6 space-y-4 overflow-y-auto pb-safe"
            >
              <FormField
                label="Choisir le client destinataire"
                hint="Seuls les clients ayant un contrat actif ou en préavis sont proposés."
              >
                <select
                  value={assignClientId}
                  onChange={(e) => setAssignClientId(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base bg-white"
                >
                  {eligibleClients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </FormField>
              <div className="flex justify-end gap-3 pt-2">
                <ActionButton
                  type="button"
                  variant="secondary"
                  onClick={() => setAssignTarget(null)}
                >
                  Annuler
                </ActionButton>
                <ActionButton type="submit" disabled={!assignClientId}>
                  Attribuer
                </ActionButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
