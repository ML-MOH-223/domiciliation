import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  FileScan,
  FileText,
  LogOut,
  Mail,
  Truck,
  Upload,
  UserCheck,
} from 'lucide-react';
import { useGestio } from '../context/GestioContext';
import { useAuth } from '../context/AuthContext';
import { DocumentType } from '../types/gestio';
import { formatCurrency } from '../utils/format';
import { GestioLogo } from '../components/layout/Sidebar';
import {
  ContractStatusBadge,
  DocumentStatusBadge,
  InvoiceStatusBadge,
  MailStatusBadge,
  MailTypeBadge,
} from '../components/ui/Badges';
import { ActionButton, EmptyState, FormField } from '../components/ui/States';

export const ClientPortalView: React.FC = () => {
  const {
    clients,
    portalClientId,
    setPortalClientId,
    setCurrentRole,
    mailItems,
    contracts,
    invoices,
    documents,
    setMailActionChoice,
    addDocument,
    markInvoicePaid,
    setPreviewInvoiceId,
    pushToast,
  } = useGestio();
  const { user, logout } = useAuth();

  const [tab, setTab] = useState<'courrier' | 'contrats' | 'factures' | 'pieces'>('courrier');
  const [uploadName, setUploadName] = useState('');
  const [uploadType, setUploadType] = useState<DocumentType>('Kbis');
  const [payingId, setPayingId] = useState<string | null>(null);

  const isAdminPreview = user && user.role !== 'client';
  const effectiveClientId = isAdminPreview ? portalClientId : user?.clientId || portalClientId;
  const client = clients.find((c) => c.id === effectiveClientId) || clients[0];
  const myMail = mailItems.filter((m) => m.clientId === client.id);
  const myContracts = contracts.filter((c) => c.clientId === client.id);
  const myInvoices = invoices.filter((i) => i.clientId === client.id);
  const myDocs = documents.filter((d) => d.clientId === client.id);

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadName.trim().length < 2) return;
    const fname = uploadName.includes('.') ? uploadName.trim() : `${uploadName.trim()}.pdf`;
    addDocument(client.id, fname, uploadType, '31 déc. 2027', true);
    setUploadName('');
  };

  return (
    <div className="min-h-[100dvh] bg-[#EEF3F6] flex flex-col">
      {/* Clear Back Bar (only shown when Gerant/Staff previews Client view) */}
      {isAdminPreview && (
        <div className="bg-[#0F172A] text-white px-4 sm:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-sm">
          <button
            onClick={() => setCurrentRole('gerant')}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-[#0D7377] hover:bg-[#0F8A8F] text-white font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour au bureau
          </button>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <span className="text-[#CBD5E1] hidden md:inline">
              Aperçu sécurisé (ce client ne voit que ses propres données)
            </span>
            <select
              value={portalClientId}
              onChange={(e) => setPortalClientId(e.target.value)}
              className="w-full sm:w-auto h-9 px-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm"
            >
              {clients.slice(0, 4).map((c) => (
                <option key={c.id} value={c.id} className="text-[#0F172A]">
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <header className="bg-white border-b border-[#E2E8F0] px-4 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3">
        <GestioLogo />
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <div className="text-right min-w-0 hidden xs:block sm:block">
            <p className="text-sm sm:text-base font-bold text-[#0F172A] truncate max-w-[140px] sm:max-w-none">
              {client.name}
            </p>
            <p className="text-xs text-[#64748B] truncate">
              {!isAdminPreview && user ? user.name : client.primaryContactName}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              pushToast('Vous êtes déconnecté', 'Votre espace client a été fermé.', 'info');
            }}
            className="inline-flex items-center gap-2 h-10 px-3 sm:px-4 rounded-xl border border-[#CBD5E1] hover:border-[#FECACA] hover:bg-[#FEF2F2] text-sm font-semibold text-[#334155] hover:text-[#DC2626] shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Déconnexion</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8 animate-fade-in">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">Mon espace client</h1>
          <p className="text-sm sm:text-base text-[#475569] mt-1">
            {client.name} — consultez votre courrier, vos contrats et vos factures en un clin
            d&apos;œil.
          </p>
        </div>

        <div className="gestio-card overflow-hidden">
          <div className="px-3 sm:px-5 border-b border-[#E2E8F0] flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'courrier', label: 'Mon courrier', icon: Mail, count: myMail.length },
                { id: 'contrats', label: 'Mes contrats', icon: FileCheck2, count: myContracts.length },
                { id: 'factures', label: 'Mes factures', icon: CreditCard, count: myInvoices.length },
                { id: 'pieces', label: 'Mes pièces', icon: Upload, count: myDocs.length },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`relative py-4 px-3.5 inline-flex items-center gap-2 text-sm font-medium whitespace-nowrap cursor-pointer ${
                    active ? 'text-[#0D7377] font-semibold' : 'text-[#475569]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                  <span className="px-2 py-0.5 rounded-full text-xs bg-[#F1F5F9] text-[#475569] tabular-nums">
                    {t.count}
                  </span>
                  {active && (
                    <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#0D7377] rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-6">
            {tab === 'courrier' &&
              (myMail.length > 0 ? (
                <div className="gestio-list-well rounded-2xl p-3 space-y-2.5">
                  {myMail.map((m) => (
                    <div
                      key={m.id}
                      className="gestio-row-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="text-base font-bold text-[#0F172A]">{m.sender}</span>
                          <MailTypeBadge type={m.type} />
                          <MailStatusBadge status={m.status} />
                        </div>
                        <p className="text-sm text-[#64748B] mt-1">
                          Reçu {m.receivedDate} à {m.receivedTime}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {m.contentScan ? (
                          <button
                            onClick={() => pushToast('Document ouvert', m.contentScan, 'info')}
                            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#EBF6F5] text-[#0D7377] text-sm font-semibold cursor-pointer"
                          >
                            <FileScan className="w-4 h-4" />
                            Lire le PDF
                          </button>
                        ) : (
                          <button
                            onClick={() => setMailActionChoice(m.id, 'Scan numérique')}
                            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl border border-[#CBD5E1] text-sm font-medium text-[#334155] cursor-pointer"
                          >
                            <FileScan className="w-4 h-4" />
                            Demander le scan
                          </button>
                        )}
                        {m.status !== 'Retiré' && m.status !== 'Réexpédié' && (
                          <>
                            <button
                              onClick={() => setMailActionChoice(m.id, 'Retrait sur place')}
                              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border border-[#CBD5E1] text-sm font-medium text-[#334155] cursor-pointer"
                            >
                              <UserCheck className="w-4 h-4" />
                              Retirer sur place
                            </button>
                            <button
                              onClick={() => setMailActionChoice(m.id, 'Réexpédition')}
                              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border border-[#CBD5E1] text-sm font-medium text-[#334155] cursor-pointer"
                            >
                              <Truck className="w-4 h-4" />
                              Recevoir par poste
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  illustration="inbox"
                  title="Aucun courrier pour le moment"
                  description="Dès qu'une lettre arrivera à votre adresse, vous serez prévenu immédiatement."
                />
              ))}

            {tab === 'contrats' &&
              (myContracts.length > 0 ? (
                <div className="space-y-4">
                  {myContracts.map((ctr) => (
                    <div
                      key={ctr.id}
                      className="p-5 rounded-2xl border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="text-base font-bold text-[#0F172A]">{ctr.offerName}</span>
                          <ContractStatusBadge status={ctr.status} />
                        </div>
                        <p className="text-sm text-[#475569] mt-1">
                          Du {ctr.startDate} au {ctr.endDate} · {formatCurrency(ctr.priceMonthly)}{' '}
                          HT/mois
                        </p>
                      </div>
                      {ctr.signedFileName && (
                        <ActionButton
                          variant="secondary"
                          onClick={() => pushToast('Contrat téléchargé', ctr.signedFileName, 'info')}
                        >
                          <FileText className="w-4 h-4" />
                          Télécharger
                        </ActionButton>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  illustration="folder"
                  title="Aucun contrat actif"
                  description="Votre contrat apparaîtra ici dès qu'il sera signé."
                />
              ))}

            {tab === 'factures' &&
              (myInvoices.length > 0 ? (
                <div className="gestio-list-well rounded-2xl p-3 space-y-2.5">
                  {myInvoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="gestio-row-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-base font-bold text-[#0F172A]">{inv.number}</p>
                        <p className="text-sm text-[#64748B]">À régler avant le {inv.dueDate}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-base font-bold tabular-nums">
                          {formatCurrency(inv.amount)}
                        </span>
                        <InvoiceStatusBadge status={inv.status} />
                        <ActionButton
                          variant="secondary"
                          onClick={() => setPreviewInvoiceId(inv.id)}
                        >
                          Voir PDF
                        </ActionButton>
                        {inv.status !== 'Payée' && !inv.isCreditNote && (
                          <ActionButton
                            loading={payingId === inv.id}
                            loadingLabel="Paiement…"
                            onClick={() => {
                              setPayingId(inv.id);
                              window.setTimeout(() => {
                                markInvoicePaid(inv.id, 'Stripe (Carte)');
                                setPayingId(null);
                              }, 250);
                            }}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Payer par carte
                          </ActionButton>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  illustration="receipt"
                  title="Aucune facture"
                  description="Toutes vos factures réglées et à venir apparaîtront ici."
                />
              ))}

            {tab === 'pieces' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleUpload}
                  className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-12 gap-4 items-end"
                >
                  <div className="sm:col-span-4">
                    <FormField label="Type de document">
                      <select
                        value={uploadType}
                        onChange={(e) => setUploadType(e.target.value as DocumentType)}
                        className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#CBD5E1] text-sm"
                      >
                        <option value="Kbis">Extrait Kbis</option>
                        <option value="Pièce d'identité">Pièce d&apos;identité</option>
                        <option value="Justificatif de domicile">Justificatif de domicile</option>
                        <option value="Statuts">Statuts</option>
                      </select>
                    </FormField>
                  </div>
                  <div className="sm:col-span-5">
                    <FormField label="Nom du fichier" required>
                      <input
                        value={uploadName}
                        onChange={(e) => setUploadName(e.target.value)}
                        placeholder="Ex. Kbis_Decembre_2026.pdf"
                        className="w-full h-11 px-4 rounded-xl bg-white border border-[#CBD5E1] text-base"
                      />
                    </FormField>
                  </div>
                  <div className="sm:col-span-3">
                    <ActionButton
                      type="submit"
                      disabled={uploadName.trim().length < 2}
                      className="w-full"
                    >
                      <Upload className="w-4 h-4" />
                      Envoyer
                    </ActionButton>
                  </div>
                </form>

                <div className="gestio-list-well rounded-2xl p-3 space-y-2.5">
                  {myDocs.map((d) => (
                    <div
                      key={d.id}
                      className="gestio-row-card p-4 flex items-center justify-between gap-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-[#0F172A]">{d.name}</p>
                        <p className="text-[#64748B] mt-0.5">{d.docType}</p>
                      </div>
                      <DocumentStatusBadge status={d.status} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
