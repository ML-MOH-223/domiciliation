import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Clock,
  FileCheck2,
  FileText,
  FolderOpen,
  History,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Pin,
  Plus,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Truck,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { useGestio } from '../context/GestioContext';
import {
  BillingPeriodicity,
  ClientStatus,
  ContractStatus,
  DocumentType,
  VigilanceDecision,
} from '../types/gestio';
import { formatCurrency, formatCurrencyShort } from '../utils/format';
import { areMandatoryDocsValidated } from '../utils/riskEngine';
import { ClientBadge } from '../components/ui/Avatar';
import {
  CategoryIconBox,
  ClientStatusBadge,
  ClientTypeBadge,
  ContractStatusBadge,
  DocumentStatusBadge,
  DossierStatusBadge,
  InvoiceStatusBadge,
  MailStatusBadge,
  MailTypeBadge,
  RiskLevelBadge,
} from '../components/ui/Badges';
import { ActionButton, EmptyState, FormField } from '../components/ui/States';

type DetailTab =
  | 'contrats'
  | 'pieces'
  | 'courrier'
  | 'risque'
  | 'dossiers'
  | 'factures'
  | 'historique';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ClientDetailPage: React.FC = () => {
  const {
    selectedClientId,
    clients,
    contracts,
    dossiers,
    mailItems,
    invoices,
    notes,
    documents,
    activities,
    riskHistory,
    activeRiskScale,
    currentRole,
    getClientRisk,
    navigate,
    openNewDossierModal,
    setSelectedDossierId,
    setPreviewInvoiceId,
    markInvoicePaid,
    sendInvoiceReminder,
    addNote,
    togglePinNote,
    deleteNote,
    addContract,
    updateContractStatus,
    addDocument,
    updateDocumentStatus,
    updateClient,
    notifyClientForMail,
    toggleClientRiskCriterion,
    adjustClientRiskManual,
    addVigilanceDecision,
    getMemberById,
    logAudit,
    pushToast,
  } = useGestio();

  const client = clients.find((c) => c.id === selectedClientId) || clients[0];
  const risk = getClientRisk(client.id);
  const docsCheck = areMandatoryDocsValidated(client.id, documents);

  const [activeTab, setActiveTab] = useState<DetailTab>('contrats');
  const [noteInput, setNoteInput] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [newContractOpen, setNewContractOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Edit Client Form
  const [editName, setEditName] = useState(client.name);
  const [editForwarding, setEditForwarding] = useState(client.forwardingAddress);
  const [editEmail, setEditEmail] = useState(client.email);
  const [editPhone, setEditPhone] = useState(client.phone);
  const [editRep, setEditRep] = useState(client.legalRepresentative);
  const [editUbos, setEditUbos] = useState(client.beneficialOwners.join(', '));
  const [editStatus, setEditStatus] = useState<ClientStatus>(client.status);

  // Upload Document Form
  const [docName, setDocName] = useState('');
  const [docType, setDocType] = useState<DocumentType>('Kbis');
  const [docExpires, setDocExpires] = useState('31 déc. 2027');

  // New Contract Form
  const [ctrOffer, setCtrOffer] = useState('Domiciliation + Scan du courrier');
  const [ctrPrice, setCtrPrice] = useState('68');
  const [ctrPeriodicity, setCtrPeriodicity] = useState<BillingPeriodicity>('Mensuel');
  const [ctrStatus, setCtrStatus] = useState<ContractStatus>('Actif');
  const [ctrCond, setCtrCond] = useState('');

  // Risk forms
  const [manualDelta, setManualDelta] = useState(String(client.manualRiskAdjustment || 0));
  const [manualReason, setManualReason] = useState(client.manualRiskReason || '');
  const [vigDecision, setVigDecision] = useState<VigilanceDecision>('Maintien');
  const [vigNote, setVigNote] = useState('');

  const clientContracts = useMemo(
    () => contracts.filter((c) => c.clientId === client.id),
    [contracts, client.id]
  );
  const clientDocs = useMemo(
    () => documents.filter((d) => d.clientId === client.id),
    [documents, client.id]
  );
  const clientMail = useMemo(
    () => mailItems.filter((m) => m.clientId === client.id),
    [mailItems, client.id]
  );
  const clientDossiers = useMemo(
    () => dossiers.filter((d) => d.clientId === client.id),
    [dossiers, client.id]
  );
  const clientInvoices = useMemo(
    () => invoices.filter((i) => i.clientId === client.id),
    [invoices, client.id]
  );
  const clientNotes = useMemo(
    () =>
      [...notes.filter((n) => n.clientId === client.id)].sort(
        (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))
      ),
    [notes, client.id]
  );
  const clientRiskHistory = useMemo(
    () => riskHistory.filter((h) => h.clientId === client.id),
    [riskHistory, client.id]
  );
  const clientActivities = useMemo(
    () => activities.filter((a) => a.clientId === client.id),
    [activities, client.id]
  );

  const openEditModal = () => {
    setEditName(client.name);
    setEditForwarding(client.forwardingAddress);
    setEditEmail(client.email);
    setEditPhone(client.phone);
    setEditRep(client.legalRepresentative);
    setEditUbos(client.beneficialOwners.join(', '));
    setEditStatus(client.status);
    setEditModalOpen(true);
  };

  const editEmailError = !EMAIL_REGEX.test(editEmail.trim())
    ? 'Adresse e-mail invalide (ex. contact@entreprise.fr).'
    : null;
  const editNameError = editName.trim().length < 2 ? 'Indiquez un nom valide.' : null;

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editNameError || editEmailError) return;
    setSaving(true);
    window.setTimeout(() => {
      updateClient(client.id, {
        name: editName.trim(),
        forwardingAddress: editForwarding.trim() || client.forwardingAddress,
        email: editEmail.trim(),
        phone: editPhone.trim() || client.phone,
        legalRepresentative: editRep.trim() || client.legalRepresentative,
        beneficialOwners: editUbos
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        status: editStatus,
      });
      setSaving(false);
      setEditModalOpen(false);
    }, 200);
  };

  const handleCreateContract = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ctrOffer.trim() || Number(ctrPrice) <= 0) return;
    const ok = addContract({
      clientId: client.id,
      offerName: ctrOffer.trim(),
      startDate: '2 déc. 2026',
      endDate: '1 déc. 2027',
      durationMonths: 12,
      priceMonthly: Number(ctrPrice),
      periodicity: ctrPeriodicity,
      status: ctrStatus,
      specialConditions: ctrCond.trim() || undefined,
    });
    if (ok) {
      setCtrCond('');
      setNewContractOpen(false);
    }
  };

  const handleUploadDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (docName.trim().length < 2) return;
    const fname = docName.includes('.') ? docName.trim() : `${docName.trim()}.pdf`;
    addDocument(client.id, fname, docType, docExpires.trim() || undefined, true);
    setDocName('');
    setUploadModalOpen(false);
  };

  const activeContractsCount = clientContracts.filter((c) => c.status === 'Actif').length;

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Visible Back Button on Deep Page */}
      <div>
        <button
          onClick={() => navigate('clients')}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] text-sm font-semibold text-[#0F172A] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#0D7377]" />
          Retour aux clients
        </button>
      </div>

      {/* Client Header Card */}
      <section className="gestio-card p-5 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <ClientBadge
              initials={client.initials}
              bg={client.avatarBg}
              text={client.avatarText}
              size="lg"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                  {client.name}
                </h1>
                <ClientStatusBadge status={client.status} />
                <RiskLevelBadge level={risk.level} score={risk.score} />
              </div>
              <p className="text-sm text-[#475569] mt-1.5">
                <ClientTypeBadge type={client.type} legalForm={client.legalForm} />
                <span className="ml-2.5">SIREN {client.siren || 'non renseigné'}</span>
                <span className="mx-2">·</span>
                <span>Client depuis {client.clientSince}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
            <button
              onClick={openEditModal}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] text-sm font-semibold text-[#334155] cursor-pointer"
            >
              <Pencil className="w-4 h-4" />
              Modifier
            </button>
            <button
              onClick={() => openNewDossierModal(client.id)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#0D7377] hover:bg-[#0A5D61] text-white text-sm font-semibold shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Créer un dossier
            </button>
          </div>
        </div>

        {/* 4 Key Figures */}
        <div className="mt-6 pt-6 border-t border-[#F1F5F9] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-sm text-[#64748B]">Contrats actifs</p>
            <p className="text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
              {activeContractsCount}
            </p>
          </div>
          <div>
            <p className="text-sm text-[#64748B]">Pièces justificatives</p>
            <p
              className={`text-base font-bold mt-2 flex items-center gap-1.5 ${
                docsCheck.valid ? 'text-[#059669]' : 'text-[#DC2626]'
              }`}
            >
              {docsCheck.valid ? (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  Complètes
                </>
              ) : (
                <>
                  <AlertTriangle className="w-5 h-5" />
                  À vérifier
                </>
              )}
            </p>
          </div>
          <div>
            <p className="text-sm text-[#64748B]">Courriers reçus</p>
            <p className="text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
              {clientMail.length}
            </p>
          </div>
          <div>
            <p className="text-sm text-[#64748B]">Reste à payer</p>
            <p
              className={`text-2xl font-bold tabular-nums mt-1 ${
                client.balanceDue > 0 ? 'text-[#DC2626]' : 'text-[#059669]'
              }`}
            >
              {formatCurrencyShort(client.balanceDue)}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left column: Contact & Notes */}
        <div className="xl:col-span-4 space-y-6">
          <section className="gestio-card p-5 sm:p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#0F172A]">Coordonnées</h2>

            <div className="space-y-3.5 text-sm">
              <div className="flex items-center gap-3 text-[#0D7377] font-medium">
                <Mail className="w-4 h-4 text-[#64748B] shrink-0" />
                <span className="truncate">{client.email}</span>
              </div>
              <div className="flex items-center gap-3 text-[#334155]">
                <Phone className="w-4 h-4 text-[#64748B] shrink-0" />
                <span className="tabular-nums">{client.phone}</span>
              </div>
              <div className="flex items-start gap-3 text-[#334155]">
                <MapPin className="w-4 h-4 text-[#64748B] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#64748B]">Siège domicilié</p>
                  <p>{client.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-[#334155]">
                <Truck className="w-4 h-4 text-[#0D7377] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#64748B]">Envoi du courrier</p>
                  <p className="font-medium text-[#0F172A]">{client.forwardingAddress}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#F1F5F9] space-y-3 text-sm">
              <div>
                <p className="text-xs font-semibold text-[#64748B]">Dirigeant</p>
                <p className="font-medium text-[#0F172A] mt-0.5">{client.legalRepresentative}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#64748B]">Propriétaires réels</p>
                {client.beneficialOwners.length > 0 ? (
                  <p className="text-[#334155] mt-0.5">{client.beneficialOwners.join(', ')}</p>
                ) : (
                  <p className="text-[#DC2626] font-medium mt-1">
                    Non renseigné — augmente le niveau de risque
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="gestio-card p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F172A]">Notes internes</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!noteInput.trim()) return;
                addNote(client.id, noteInput);
                setNoteInput('');
              }}
              className="space-y-3"
            >
              <textarea
                rows={3}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Ex. Préfère recevoir les factures en fin de mois…"
                className="w-full p-3.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm focus:outline-none focus:bg-white focus:border-[#0D7377] resize-none"
              />
              <div className="flex justify-end">
                <ActionButton type="submit" disabled={!noteInput.trim()} variant="secondary">
                  Enregistrer la note
                </ActionButton>
              </div>
            </form>

            <div className="space-y-3">
              {clientNotes.map((note) => {
                const author = getMemberById(note.authorId);
                return (
                  <div
                    key={note.id}
                    className={`rounded-xl p-4 border group ${
                      note.isVigilance
                        ? 'bg-[#FEF2F2]/60 border-[#FECACA]'
                        : note.pinned
                          ? 'bg-[#EBF6F5]/60 border-[#CBE5E3]'
                          : 'bg-[#F8FAFC] border-[#E2E8F0]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      {note.isVigilance ? (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#DC2626] text-white">
                          Décision : {note.decision}
                        </span>
                      ) : note.pinned ? (
                        <span className="text-xs font-semibold text-[#0D7377]">Épinglée</span>
                      ) : (
                        <span />
                      )}
                      <div className="flex items-center gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100">
                        <button
                          onClick={() => togglePinNote(note.id)}
                          className="p-2 text-[#64748B] hover:text-[#0D7377] cursor-pointer"
                          aria-label="Épingler"
                        >
                          <Pin className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteNote(note.id)}
                          className="p-2 text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                          aria-label="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-[#0F172A] leading-relaxed">{note.content}</p>
                    <p className="text-xs text-[#64748B] mt-2">
                      {author.name} · {note.dateLabel}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right column: Simple Tabbed Workspace */}
        <section className="xl:col-span-8 gestio-card overflow-hidden">
          <div className="px-3 sm:px-4 border-b border-[#E2E8F0] flex items-center gap-1 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'contrats', label: 'Contrats', count: clientContracts.length, icon: FileCheck2 },
                { id: 'pieces', label: 'Pièces', count: clientDocs.length, icon: FileText },
                { id: 'courrier', label: 'Courrier', count: clientMail.length, icon: Mail },
                { id: 'risque', label: 'Risque', count: risk.score, icon: ShieldAlert },
                { id: 'dossiers', label: 'Dossiers', count: clientDossiers.length, icon: FolderOpen },
                { id: 'factures', label: 'Factures', count: clientInvoices.length, icon: Receipt },
                { id: 'historique', label: 'Historique', count: undefined, icon: History },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative py-4 px-3.5 inline-flex items-center gap-2 text-sm font-medium whitespace-nowrap cursor-pointer ${
                    isActive ? 'text-[#0D7377] font-semibold' : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold tabular-nums ${
                        isActive ? 'bg-[#EBF6F5] text-[#0D7377]' : 'bg-[#F1F5F9] text-[#475569]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#0D7377] rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* TAB 1: CONTRATS */}
          {activeTab === 'contrats' && (
            <div className="p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-bold text-[#0F172A]">Contrats de domiciliation</h3>
                <ActionButton variant="secondary" onClick={() => setNewContractOpen(true)}>
                  <Plus className="w-4 h-4" />
                  Ajouter un contrat
                </ActionButton>
              </div>

              {clientContracts.length > 0 ? (
                <div className="gestio-list-well rounded-2xl p-3 space-y-2.5">
                  {clientContracts.map((ctr) => (
                    <div
                      key={ctr.id}
                      className="gestio-row-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="text-base font-bold text-[#0F172A]">{ctr.offerName}</span>
                          <ContractStatusBadge status={ctr.status} />
                        </div>
                        <p className="text-sm text-[#475569]">
                          {ctr.number} · Du {ctr.startDate} au {ctr.endDate} ·{' '}
                          <strong className="text-[#0F172A] tabular-nums">
                            {formatCurrency(ctr.priceMonthly)} HT/mois
                          </strong>
                        </p>
                      </div>
                      <select
                        value={ctr.status}
                        onChange={(e) =>
                          updateContractStatus(ctr.id, e.target.value as ContractStatus)
                        }
                        className="h-10 px-3.5 rounded-xl border border-[#CBD5E1] bg-white text-sm font-medium cursor-pointer self-start"
                      >
                        <option value="En attente">En attente de pièces</option>
                        <option value="Actif">Actif</option>
                        <option value="En préavis">En préavis</option>
                        <option value="Suspendu">Suspendu</option>
                        <option value="Résilié">Terminé</option>
                      </select>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  illustration="folder"
                  title="Aucun contrat pour ce client"
                  description="Ajoutez un contrat de domiciliation pour suivre son tarif et sa date de renouvellement."
                  actionLabel="Ajouter un contrat"
                  onAction={() => setNewContractOpen(true)}
                />
              )}
            </div>
          )}

          {/* TAB 2: PIÈCES */}
          {activeTab === 'pieces' && (
            <div className="p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A]">Pièces justificatives</h3>
                  <p className="text-sm text-[#475569] mt-0.5">
                    {docsCheck.valid
                      ? 'Toutes les pièces obligatoires sont validées.'
                      : `Pièces manquantes ou expirées : ${docsCheck.missingLabels.join(', ')}.`}
                  </p>
                </div>
                <ActionButton variant="secondary" onClick={() => setUploadModalOpen(true)}>
                  <Upload className="w-4 h-4" />
                  Ajouter une pièce
                </ActionButton>
              </div>

              {clientDocs.length > 0 ? (
                <div className="gestio-list-well rounded-2xl p-3 space-y-2.5">
                  {clientDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="gestio-row-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            onClick={() => {
                              logAudit('Consultation pièce', 'Pièce sensible', doc.name, client.name);
                              pushToast('Pièce ouverte', doc.name, 'info');
                            }}
                            className="text-base font-semibold text-[#0F172A] hover:text-[#0D7377] truncate cursor-pointer"
                          >
                            {doc.name}
                          </button>
                          <DocumentStatusBadge status={doc.status} />
                        </div>
                        <p className="text-sm text-[#64748B] mt-1">
                          {doc.docType}
                          {doc.expiresAt ? ` · Valide jusqu'au ${doc.expiresAt}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {doc.status !== 'Validée' && (
                          <button
                            onClick={() => updateDocumentStatus(doc.id, 'Validée')}
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#059669] text-sm font-semibold cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                            Valider
                          </button>
                        )}
                        {doc.status !== 'Refusée' && (
                          <button
                            onClick={() =>
                              updateDocumentStatus(doc.id, 'Refusée', 'Document illisible')
                            }
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#DC2626] text-sm font-medium cursor-pointer"
                          >
                            <XCircle className="w-4 h-4" />
                            Refuser
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  illustration="folder"
                  title="Aucune pièce déposée"
                  description="Ajoutez la pièce d'identité, le justificatif de domicile et le Kbis du client."
                  actionLabel="Ajouter une pièce"
                  onAction={() => setUploadModalOpen(true)}
                />
              )}
            </div>
          )}

          {/* TAB 3: COURRIER */}
          {activeTab === 'courrier' && (
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#0F172A]">Courrier reçu</h3>
                <button
                  onClick={() => navigate('courrier')}
                  className="text-sm font-semibold text-[#0D7377] hover:underline cursor-pointer"
                >
                  Ouvrir tout le courrier →
                </button>
              </div>
              {clientMail.length > 0 ? (
                <div className="gestio-list-well rounded-2xl p-3 space-y-2.5">
                  {clientMail.map((m) => (
                    <div
                      key={m.id}
                      className="gestio-row-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-base font-semibold text-[#0F172A]">{m.sender}</span>
                          <MailTypeBadge type={m.type} />
                          <MailStatusBadge status={m.status} />
                        </div>
                        <p className="text-sm text-[#64748B] mt-1">
                          {m.reference} · Reçu {m.receivedDate}
                        </p>
                      </div>
                      {m.status === 'Reçu' && (
                        <ActionButton variant="secondary" onClick={() => notifyClientForMail(m.id)}>
                          Prévenir le client
                        </ActionButton>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  illustration="inbox"
                  title="Aucun courrier pour ce client"
                  description="Les lettres, recommandés et colis reçus pour ce client apparaîtront ici."
                  actionLabel="Enregistrer un courrier"
                  onAction={() => navigate('courrier')}
                />
              )}
            </div>
          )}

          {/* TAB 4: RISQUE */}
          {activeTab === 'risque' && (
            <div className="p-6 space-y-6">
              <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-[#64748B]">Score actuel (sur 100)</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-3xl font-bold text-[#0F172A] tabular-nums">
                      {risk.score} / 100
                    </span>
                    <RiskLevelBadge level={risk.level} />
                  </div>
                </div>
                <p className="text-sm text-[#475569] max-w-xs">
                  Aide à la décision uniquement — le gérant valide toujours chaque décision.
                </p>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-base font-bold text-[#0F172A]">Points pris en compte</h3>
                <div className="border border-[#E2E8F0] rounded-2xl divide-y divide-[#F1F5F9]">
                  {activeRiskScale.criteria
                    .filter((c) => c.active)
                    .map((crit) => {
                      const isTriggered = risk.triggeredCriteria.some((t) => t.id === crit.id);
                      const isAuto = Boolean(crit.autoRule);
                      return (
                        <div
                          key={crit.id}
                          className="px-4 py-3.5 flex items-center justify-between gap-3 text-sm"
                        >
                          <label className={`flex items-center gap-3 ${isAuto ? '' : 'cursor-pointer'}`}>
                            <input
                              type="checkbox"
                              checked={isTriggered}
                              disabled={isAuto}
                              onChange={() => toggleClientRiskCriterion(client.id, crit.id)}
                              className="w-4.5 h-4.5 rounded border-[#CBD5E1] text-[#0D7377]"
                            />
                            <span
                              className={
                                isTriggered ? 'font-semibold text-[#0F172A]' : 'text-[#475569]'
                              }
                            >
                              {crit.label}
                            </span>
                          </label>
                          <span
                            className={`font-bold tabular-nums shrink-0 ${
                              isTriggered ? 'text-[#DC2626]' : 'text-[#94A3B8]'
                            }`}
                          >
                            +{crit.points} pts
                          </span>
                        </div>
                      );
                    })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!manualReason.trim()) return;
                    adjustClientRiskManual(client.id, Number(manualDelta) || 0, manualReason);
                  }}
                  className="p-5 rounded-2xl border border-[#E2E8F0] space-y-4"
                >
                  <h4 className="text-base font-bold text-[#0F172A]">Ajuster manuellement</h4>
                  <FormField label="Points à ajouter ou retirer">
                    <input
                      type="number"
                      min={-50}
                      max={50}
                      value={manualDelta}
                      onChange={(e) => setManualDelta(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base tabular-nums"
                    />
                  </FormField>
                  <FormField
                    label="Pourquoi cet ajustement ?"
                    required
                    error={manualReason.trim().length === 0 ? 'Indiquez un motif.' : null}
                  >
                    <input
                      value={manualReason}
                      onChange={(e) => setManualReason(e.target.value)}
                      placeholder="Ex. Justificatif reçu en main propre"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base"
                    />
                  </FormField>
                  <ActionButton
                    type="submit"
                    variant="secondary"
                    disabled={!manualReason.trim()}
                  >
                    Enregistrer l&apos;ajustement
                  </ActionButton>
                </form>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!vigNote.trim()) return;
                    addVigilanceDecision(client.id, vigDecision, vigNote);
                    setVigNote('');
                  }}
                  className="p-5 rounded-2xl border border-[#E2E8F0] space-y-4"
                >
                  <h4 className="text-base font-bold text-[#0F172A]">Décision du gérant</h4>
                  <FormField label="Action choisie">
                    <select
                      disabled={currentRole !== 'gerant'}
                      value={vigDecision}
                      onChange={(e) => setVigDecision(e.target.value as VigilanceDecision)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] bg-white text-sm disabled:opacity-50"
                    >
                      <option value="Maintien">Maintenir le client</option>
                      <option value="Renforcement des contrôles">Renforcer les contrôles</option>
                      <option value="Demande de pièces">Demander des pièces</option>
                      <option value="Fin de relation">Mettre fin au contrat</option>
                    </select>
                  </FormField>
                  <FormField label="Commentaire" required>
                    <input
                      disabled={currentRole !== 'gerant'}
                      value={vigNote}
                      onChange={(e) => setVigNote(e.target.value)}
                      placeholder="Ex. Contrôle semestriel planifié"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base disabled:opacity-50"
                    />
                  </FormField>
                  <ActionButton
                    type="submit"
                    disabled={currentRole !== 'gerant' || !vigNote.trim()}
                  >
                    Enregistrer la décision
                  </ActionButton>
                </form>
              </div>

              {clientRiskHistory.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-base font-bold text-[#0F172A]">Historique du score</h4>
                  <div className="divide-y divide-[#F1F5F9] border border-[#E2E8F0] rounded-2xl text-sm">
                    {clientRiskHistory.map((h) => (
                      <div key={h.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[#0F172A]">
                            {h.previousScore} → {h.newScore} · {h.trigger}
                          </p>
                          {h.reason && <p className="text-[#475569] mt-0.5">{h.reason}</p>}
                        </div>
                        <span className="text-xs text-[#64748B] shrink-0">
                          {h.authorName} · {h.dateLabel}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: DOSSIERS */}
          {activeTab === 'dossiers' && (
            <div className="p-6 space-y-4">
              {clientDossiers.length > 0 ? (
                clientDossiers.map((d) => {
                  const done = d.steps.filter((s) => s.completed).length;
                  const total = d.steps.length || 1;
                  return (
                    <div
                      key={d.id}
                      onClick={() => setSelectedDossierId(d.id)}
                      className="p-4 rounded-2xl border border-[#E2E8F0] hover:border-[#0D7377] flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5">
                        <CategoryIconBox category={d.category} status={d.status} />
                        <div>
                          <p className="text-base font-semibold text-[#0F172A]">{d.title}</p>
                          <p className="text-sm text-[#64748B]">
                            Étapes terminées : {done} sur {total}
                          </p>
                        </div>
                      </div>
                      <DossierStatusBadge status={d.status} />
                    </div>
                  );
                })
              ) : (
                <EmptyState
                  illustration="folder"
                  title="Aucun dossier en cours"
                  description="Créez un dossier pour suivre une domiciliation, un renouvellement ou un changement."
                  actionLabel="Créer un dossier"
                  onAction={() => openNewDossierModal(client.id)}
                />
              )}
            </div>
          )}

          {/* TAB 6: FACTURES */}
          {activeTab === 'factures' && (
            <div className="p-6">
              {clientInvoices.length > 0 ? (
                <div className="gestio-list-well rounded-2xl p-3 space-y-2.5">
                  {clientInvoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="gestio-row-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <button
                          onClick={() => setPreviewInvoiceId(inv.id)}
                          className="text-base font-semibold text-[#0F172A] hover:text-[#0D7377] cursor-pointer"
                        >
                          {inv.number}
                        </button>
                        <p className="text-sm text-[#64748B]">Échéance le {inv.dueDate}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-base font-bold tabular-nums">
                          {formatCurrency(inv.amount)}
                        </span>
                        <InvoiceStatusBadge status={inv.status} />
                        {inv.status !== 'Payée' && !inv.isCreditNote && (
                          <>
                            <button
                              onClick={() => markInvoicePaid(inv.id)}
                              className="h-9 px-3.5 rounded-xl bg-[#EBF6F5] text-[#0D7377] text-sm font-semibold cursor-pointer"
                            >
                              Marquer payée
                            </button>
                            <button
                              onClick={() => sendInvoiceReminder(inv.id)}
                              className="h-9 px-3.5 rounded-xl border border-[#CBD5E1] text-sm font-medium text-[#334155] cursor-pointer"
                            >
                              Relancer
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  illustration="receipt"
                  title="Aucune facture émise"
                  description="Les factures d'abonnement et de courrier apparaîtront ici."
                />
              )}
            </div>
          )}

          {/* TAB 7: HISTORIQUE */}
          {activeTab === 'historique' && (
            <div className="p-6">
              {clientActivities.length > 0 ? (
                <ol className="relative border-l-2 border-[#E2E8F0] ml-3 space-y-6">
                  {clientActivities.map((act) => (
                    <li key={act.id} className="pl-6 relative">
                      <span className="absolute -left-[7px] top-1.5 w-3 h-3 rounded-full bg-[#0D7377] ring-4 ring-white" />
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-base font-semibold text-[#0F172A]">{act.title}</p>
                        <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
                          <Clock className="w-3.5 h-3.5" />
                          {act.dateLabel}
                        </span>
                      </div>
                      <p className="text-sm text-[#475569] mt-1">{act.description}</p>
                    </li>
                  ))}
                </ol>
              ) : (
                <EmptyState
                  illustration="check"
                  title="Pas encore d'activité"
                  description="Toutes les actions importantes réalisées sur cette fiche seront notées ici."
                />
              )}
            </div>
          )}
        </section>
      </div>

      {/* Edit Client Modal */}
      {editModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45"
          onClick={() => setEditModalOpen(false)}
        >
          <div
            className="w-full max-w-md max-h-[92dvh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <h3 className="text-lg sm:text-xl font-bold text-[#0F172A]">Modifier les informations</h3>
              <button
                onClick={() => setEditModalOpen(false)}
                className="p-2 rounded-xl text-[#64748B] cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} noValidate className="p-5 sm:p-6 space-y-4 overflow-y-auto pb-safe">
              <FormField label="Nom" required error={editNameError}>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base"
                />
              </FormField>
              <FormField label="Adresse e-mail" required error={editEmailError}>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base"
                />
              </FormField>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField label="Téléphone">
                  <input
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base"
                  />
                </FormField>
                <FormField label="Statut">
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as ClientStatus)}
                    className="w-full h-11 px-3 rounded-xl border border-[#CBD5E1] text-sm bg-white"
                  >
                    <option value="Actif">Actif</option>
                    <option value="Prospect">Nouveau contact</option>
                    <option value="En préavis">En préavis</option>
                    <option value="Suspendu">Suspendu</option>
                    <option value="Inactif">Inactif</option>
                  </select>
                </FormField>
              </div>
              <FormField label="Adresse d'envoi du courrier">
                <input
                  value={editForwarding}
                  onChange={(e) => setEditForwarding(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base"
                />
              </FormField>
              <FormField label="Propriétaires réels">
                <input
                  value={editUbos}
                  onChange={(e) => setEditUbos(e.target.value)}
                  placeholder="Ex. Marc Lambert (65 %), Sophie Lambert (35 %)"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base"
                />
              </FormField>
              <div className="pt-3 flex justify-end gap-3">
                <ActionButton
                  type="button"
                  variant="secondary"
                  onClick={() => setEditModalOpen(false)}
                >
                  Annuler
                </ActionButton>
                <ActionButton
                  type="submit"
                  disabled={Boolean(editNameError || editEmailError)}
                  loading={saving}
                  loadingLabel="Enregistrement…"
                >
                  Enregistrer
                </ActionButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Contract Modal */}
      {newContractOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45"
          onClick={() => setNewContractOpen(false)}
        >
          <div
            className="w-full max-w-md max-h-[92dvh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <h3 className="text-lg sm:text-xl font-bold text-[#0F172A]">Ajouter un contrat</h3>
              <button
                onClick={() => setNewContractOpen(false)}
                className="p-2 rounded-xl text-[#64748B] cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateContract} className="p-5 sm:p-6 space-y-4 overflow-y-auto pb-safe">
              <FormField
                label="Formule choisie"
                required
                error={!ctrOffer.trim() ? 'Indiquez le nom de la formule.' : null}
              >
                <input
                  value={ctrOffer}
                  onChange={(e) => setCtrOffer(e.target.value)}
                  placeholder="Ex. Domiciliation + Scan"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base"
                />
              </FormField>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField
                  label="Tarif HT / mois (€)"
                  required
                  error={Number(ctrPrice) <= 0 ? 'Montant supérieur à 0 €.' : null}
                >
                  <input
                    type="number"
                    value={ctrPrice}
                    onChange={(e) => setCtrPrice(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base tabular-nums"
                  />
                </FormField>
                <FormField label="Facturation">
                  <select
                    value={ctrPeriodicity}
                    onChange={(e) => setCtrPeriodicity(e.target.value as BillingPeriodicity)}
                    className="w-full h-11 px-3 rounded-xl border border-[#CBD5E1] text-sm bg-white"
                  >
                    <option value="Mensuel">Tous les mois</option>
                    <option value="Trimestriel">Tous les 3 mois</option>
                    <option value="Annuel">Une fois par an</option>
                  </select>
                </FormField>
              </div>
              <FormField label="Statut de départ">
                <select
                  value={ctrStatus}
                  onChange={(e) => setCtrStatus(e.target.value as ContractStatus)}
                  className="w-full h-11 px-3 rounded-xl border border-[#CBD5E1] text-sm bg-white"
                >
                  <option value="Actif">Actif immédiatement</option>
                  <option value="En attente">En attente des pièces</option>
                </select>
              </FormField>
              <div className="pt-2 flex justify-end gap-3">
                <ActionButton
                  type="button"
                  variant="secondary"
                  onClick={() => setNewContractOpen(false)}
                >
                  Annuler
                </ActionButton>
                <ActionButton
                  type="submit"
                  disabled={!ctrOffer.trim() || Number(ctrPrice) <= 0}
                >
                  Créer le contrat
                </ActionButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Document Modal */}
      {uploadModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45"
          onClick={() => setUploadModalOpen(false)}
        >
          <div
            className="w-full max-w-md max-h-[92dvh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <h3 className="text-lg sm:text-xl font-bold text-[#0F172A]">Ajouter une pièce</h3>
              <button
                onClick={() => setUploadModalOpen(false)}
                className="p-2 rounded-xl text-[#64748B] cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUploadDoc} className="p-5 sm:p-6 space-y-4 overflow-y-auto pb-safe">
              <FormField label="Type de document">
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as DocumentType)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base bg-white"
                >
                  <option value="Pièce d'identité">Pièce d&apos;identité</option>
                  <option value="Justificatif de domicile">Justificatif de domicile</option>
                  <option value="Kbis">Extrait Kbis</option>
                  <option value="Statuts">Statuts</option>
                  <option value="Contrat signé">Contrat signé</option>
                </select>
              </FormField>
              <FormField
                label="Nom du fichier"
                required
                error={docName.trim().length > 0 && docName.trim().length < 2 ? 'Nom trop court.' : null}
              >
                <input
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  placeholder="Ex. Kbis_Decembre_2026.pdf"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base"
                />
              </FormField>
              <FormField label="Date de fin de validité">
                <input
                  value={docExpires}
                  onChange={(e) => setDocExpires(e.target.value)}
                  placeholder="Ex. 31 déc. 2027"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-base"
                />
              </FormField>
              <div className="pt-2 flex justify-end gap-3">
                <ActionButton
                  type="button"
                  variant="secondary"
                  onClick={() => setUploadModalOpen(false)}
                >
                  Annuler
                </ActionButton>
                <ActionButton type="submit" disabled={docName.trim().length < 2}>
                  Enregistrer la pièce
                </ActionButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
