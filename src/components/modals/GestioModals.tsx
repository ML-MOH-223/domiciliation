import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  FileMinus2,
  Lock,
  Mail,
  Printer,
  Receipt,
  Send,
  X,
} from 'lucide-react';
import { useGestio } from '../../context/GestioContext';
import {
  ClientStatus,
  ClientType,
  DossierCategory,
  DossierStatus,
  InvoiceStatus,
  LegalForm,
  TaskPriority,
} from '../../types/gestio';
import { formatCurrency } from '../../utils/format';
import { areMandatoryDocsValidated } from '../../utils/riskEngine';
import { ClientBadge, TeamAvatar } from '../ui/Avatar';
import { CategoryIconBox, DossierStatusBadge, InvoiceStatusBadge } from '../ui/Badges';
import { ActionButton, FormField } from '../ui/States';
import { GestioLogo } from '../layout/Sidebar';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputBase =
  'w-full h-11 px-4 rounded-xl border text-base text-[#0F172A] placeholder:text-[#94A3B8] bg-white focus:outline-none focus:ring-2';
const inputStyle = (hasError: boolean) =>
  hasError
    ? `${inputBase} border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15`
    : `${inputBase} border-[#CBD5E1] focus:border-[#0D7377] focus:ring-[#0D7377]/15`;

/* ==================== 1. NEW CLIENT MODAL ==================== */
export const NewClientModal: React.FC = () => {
  const { newClientModalOpen, setNewClientModalOpen, addClient, openClientDetail } = useGestio();

  const [name, setName] = useState('');
  const [legalForm, setLegalForm] = useState<LegalForm>('SAS');
  const [status, setStatus] = useState<ClientStatus>('Prospect');
  const [city, setCity] = useState('Paris');
  const [sector, setSector] = useState('');
  const [legalRepresentative, setLegalRepresentative] = useState('');
  const [ubos, setUbos] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [forwardingAddress, setForwardingAddress] = useState('');
  const [siren, setSiren] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  if (!newClientModalOpen) return null;

  const markTouched = (field: string) => setTouched((prev) => ({ ...prev, [field]: true }));

  const nameError =
    name.trim().length === 0
      ? 'Indiquez le nom du client ou de son entreprise.'
      : name.trim().length < 2
        ? 'Le nom doit contenir au moins 2 caractères.'
        : null;

  const emailError =
    email.trim().length === 0
      ? 'Indiquez une adresse e-mail pour contacter le client.'
      : !EMAIL_REGEX.test(email.trim())
        ? 'Format invalide — exemple : marie@entreprise.fr'
        : null;

  const sirenDigits = siren.replace(/\s/g, '');
  const sirenError =
    sirenDigits.length > 0 && !/^\d{9}$/.test(sirenDigits)
      ? 'Un numéro SIREN contient exactement 9 chiffres (ex. 812 345 678).'
      : null;

  const isValid = !nameError && !emailError && !sirenError;

  const clientType: ClientType =
    legalForm === 'Micro-entrepreneur' || legalForm === 'Association'
      ? 'Particulier'
      : 'Entreprise';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, siren: true });
    if (!isValid) return;

    setSubmitting(true);
    window.setTimeout(() => {
      const created = addClient({
        name: name.trim(),
        type: clientType,
        legalForm,
        status,
        city: city.trim() || 'Paris',
        address: '24 boulevard Haussmann, 75009 Paris (Domicilié)',
        forwardingAddress: forwardingAddress.trim() || `${city.trim() || 'Paris'}, France`,
        sector: sector.trim() || 'Services aux entreprises',
        primaryContactName: legalRepresentative.trim() || email.trim(),
        primaryContactRole: 'Dirigeant · Contact principal',
        legalRepresentative: legalRepresentative.trim() || name.trim(),
        beneficialOwners: ubos
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        email: email.trim(),
        phone: phone.trim() || '01 40 00 00 00',
        siren: siren.trim() || undefined,
      });
      setName('');
      setLegalRepresentative('');
      setUbos('');
      setEmail('');
      setPhone('');
      setForwardingAddress('');
      setSiren('');
      setTouched({});
      setSubmitting(false);
      setNewClientModalOpen(false);
      openClientDetail(created.id);
    }, 220);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45 backdrop-blur-[2px]"
      onClick={() => !submitting && setNewClientModalOpen(false)}
    >
      <div
        className="w-full max-w-xl max-h-[92dvh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Ajouter un client</h2>
            <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
              Renseignez les informations essentielles. Vous pourrez les compléter ensuite.
            </p>
          </div>
          <button
            onClick={() => setNewClientModalOpen(false)}
            className="p-2 rounded-xl text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-6 space-y-5 flex-1 overflow-y-auto pb-safe">
          <FormField
            label="Nom du client ou de l'entreprise"
            required
            error={touched.name ? nameError : null}
          >
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => markTouched('name')}
              placeholder="Ex. Boulangerie Martin SAS"
              className={inputStyle(Boolean(touched.name && nameError))}
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Statut juridique">
              <select
                value={legalForm}
                onChange={(e) => setLegalForm(e.target.value as LegalForm)}
                className={inputStyle(false)}
              >
                <option value="SAS">SAS</option>
                <option value="SARL">SARL</option>
                <option value="EURL">EURL</option>
                <option value="SCI">SCI</option>
                <option value="Micro-entrepreneur">Micro-entrepreneur</option>
                <option value="Association">Association</option>
              </select>
            </FormField>

            <FormField label="Numéro SIREN" error={touched.siren ? sirenError : null}>
              <input
                value={siren}
                onChange={(e) => setSiren(e.target.value)}
                onBlur={() => markTouched('siren')}
                placeholder="Ex. 812 345 678"
                className={`${inputStyle(Boolean(touched.siren && sirenError))} tabular-nums`}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Adresse e-mail" required error={touched.email ? emailError : null}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => markTouched('email')}
                placeholder="Ex. marie@martin-sas.fr"
                className={inputStyle(Boolean(touched.email && emailError))}
              />
            </FormField>

            <FormField label="Téléphone">
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ex. 06 12 34 56 78"
                className={inputStyle(false)}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Nom du dirigeant">
              <input
                value={legalRepresentative}
                onChange={(e) => setLegalRepresentative(e.target.value)}
                placeholder="Ex. Marie Martin"
                className={inputStyle(false)}
              />
            </FormField>

            <FormField label="Situation du client">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ClientStatus)}
                className={inputStyle(false)}
              >
                <option value="Prospect">Nouveau contact</option>
                <option value="Actif">Client actif</option>
                <option value="En préavis">En préavis</option>
              </select>
            </FormField>
          </div>

          <FormField
            label="Adresse pour réexpédier le courrier"
            hint="Adresse personnelle ou autre local où renvoyer ses lettres."
          >
            <input
              value={forwardingAddress}
              onChange={(e) => setForwardingAddress(e.target.value)}
              placeholder="Ex. 12 rue de la Paix, 69002 Lyon"
              className={inputStyle(false)}
            />
          </FormField>

          <FormField
            label="Propriétaires réels de l'entreprise (optionnel)"
            hint="Séparez plusieurs noms par une virgule."
          >
            <input
              value={ubos}
              onChange={(e) => setUbos(e.target.value)}
              placeholder="Ex. Marie Martin (100 %)"
              className={inputStyle(false)}
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Activité">
              <input
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                placeholder="Ex. Conseil en gestion"
                className={inputStyle(false)}
              />
            </FormField>
            <FormField label="Ville">
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Ex. Lyon"
                className={inputStyle(false)}
              />
            </FormField>
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-end gap-3">
            <ActionButton
              type="button"
              variant="secondary"
              onClick={() => setNewClientModalOpen(false)}
              disabled={submitting}
            >
              Annuler
            </ActionButton>
            <ActionButton
              type="submit"
              disabled={!isValid}
              loading={submitting}
              loadingLabel="Création en cours…"
            >
              Ajouter le client
            </ActionButton>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ==================== 2. IMPORT CSV MODAL ==================== */
export const ImportCsvModal: React.FC = () => {
  const { importCsvModalOpen, setImportCsvModalOpen, importClientsFromCsv } = useGestio();
  const [csvText, setCsvText] = useState(
    'Raison sociale;Forme;Ville;Email;SIREN\nNordic Design SAS;SAS;Paris;contact@nordic-design.fr;931 204 512\nÉlodie Martin Conseil;Micro-entrepreneur;Lyon;elodie@martin-conseil.fr;924 118 309\nAssociation Élan;Association;Lille;bureau@asso-elan.org;804 551 920'
  );
  const [submitting, setSubmitting] = useState(false);

  const parsedRows = useMemo(() => {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    return lines
      .slice(1)
      .map((line) => {
        const [name, form, city, email, siren] = line.split(/[;,]/).map((s) => s.trim());
        if (!name || !email) return null;
        return {
          name,
          legalForm: (form as LegalForm) || 'SAS',
          city: city || 'Paris',
          email,
          siren: siren || '000 000 000',
        };
      })
      .filter(Boolean) as {
      name: string;
      legalForm: LegalForm;
      city: string;
      email: string;
      siren: string;
    }[];
  }, [csvText]);

  if (!importCsvModalOpen) return null;

  const csvError =
    parsedRows.length === 0
      ? 'Aucune ligne valide détectée. Vérifiez le format : Nom;Forme;Ville;Email;SIREN'
      : null;

  const handleImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedRows.length === 0) return;
    setSubmitting(true);
    window.setTimeout(() => {
      importClientsFromCsv(parsedRows);
      setSubmitting(false);
      setImportCsvModalOpen(false);
    }, 260);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45 backdrop-blur-[2px]"
      onClick={() => !submitting && setImportCsvModalOpen(false)}
    >
      <div
        className="w-full max-w-lg max-h-[92dvh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Importer une liste de clients</h2>
            <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
              Collez votre tableau (format CSV ou Excel) pour créer plusieurs fiches en une fois.
            </p>
          </div>
          <button
            onClick={() => setImportCsvModalOpen(false)}
            className="p-2 rounded-xl text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleImport} className="p-5 sm:p-6 space-y-5 flex-1 overflow-y-auto pb-safe">
          <FormField
            label="Contenu de votre liste"
            error={csvError}
            hint={
              parsedRows.length > 0
                ? `${parsedRows.length} client${parsedRows.length > 1 ? 's' : ''} prêt${parsedRows.length > 1 ? 's' : ''} à être ajouté${parsedRows.length > 1 ? 's' : ''}.`
                : undefined
            }
          >
            <textarea
              rows={6}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="Nom;Forme;Ville;Email;SIREN"
              className="w-full p-3.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] font-mono text-sm focus:outline-none focus:bg-white focus:border-[#0D7377]"
            />
          </FormField>

          <div className="flex justify-end gap-3 pt-2">
            <ActionButton
              type="button"
              variant="secondary"
              onClick={() => setImportCsvModalOpen(false)}
              disabled={submitting}
            >
              Annuler
            </ActionButton>
            <ActionButton
              type="submit"
              disabled={Boolean(csvError)}
              loading={submitting}
              loadingLabel="Import en cours…"
            >
              <Download className="w-4 h-4" />
              Importer {parsedRows.length > 0 ? `(${parsedRows.length})` : ''}
            </ActionButton>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ==================== 3. NEW DOSSIER MODAL ==================== */
export const NewDossierModal: React.FC = () => {
  const {
    newDossierModalOpen,
    setNewDossierModalOpen,
    newDossierPresetClientId,
    clients,
    teamMembers,
    dossierTemplates,
    addDossier,
  } = useGestio();

  const [clientId, setClientId] = useState(newDossierPresetClientId || clients[0]?.id || 'cli-gn');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DossierCategory>('Nouvelle domiciliation');
  const [dueLabel, setDueLabel] = useState('20 déc. 2026');
  const [ownerId, setOwnerId] = useState('camille');
  const [touchedTitle, setTouchedTitle] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (newDossierModalOpen) {
      setClientId(newDossierPresetClientId || clients[0]?.id || 'cli-gn');
      setTouchedTitle(false);
    }
  }, [newDossierModalOpen, newDossierPresetClientId, clients]);

  if (!newDossierModalOpen) return null;

  const titleError =
    title.trim().length < 3 ? 'Donnez un titre clair au dossier (au moins 3 caractères).' : null;
  const selectedTemplate = dossierTemplates.find((t) => t.category === category);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouchedTitle(true);
    if (titleError) return;
    setSubmitting(true);
    window.setTimeout(() => {
      addDossier({
        clientId,
        title: title.trim(),
        category,
        status: 'En cours',
        dueLabel: dueLabel.trim() ? `Échéance ${dueLabel.trim()}` : 'Échéance 20 déc. 2026',
        amount: 0,
        ownerId,
      });
      setTitle('');
      setSubmitting(false);
      setNewDossierModalOpen(false);
    }, 200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45 backdrop-blur-[2px]"
      onClick={() => !submitting && setNewDossierModalOpen(false)}
    >
      <div
        className="w-full max-w-lg max-h-[92dvh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Créer un dossier</h2>
            <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
              Choisissez un modèle : les étapes à suivre seront prêtes automatiquement.
            </p>
          </div>
          <button
            onClick={() => setNewDossierModalOpen(false)}
            className="p-2 rounded-xl text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-6 space-y-5 flex-1 overflow-y-auto pb-safe">
          <FormField
            label="Nom du dossier"
            required
            error={touchedTitle ? titleError : null}
          >
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => setTouchedTitle(true)}
              placeholder="Ex. Nouvelle domiciliation — Boulangerie Martin"
              className={inputStyle(Boolean(touchedTitle && titleError))}
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Client concerné">
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className={inputStyle(false)}
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Type de dossier">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as DossierCategory)}
                className={inputStyle(false)}
              >
                <option value="Nouvelle domiciliation">Nouvelle domiciliation</option>
                <option value="Renouvellement">Renouvellement</option>
                <option value="Résiliation">Résiliation</option>
                <option value="Changement de situation">Changement de situation</option>
              </select>
            </FormField>

            <FormField label="Responsable">
              <select
                value={ownerId}
                onChange={(e) => setOwnerId(e.target.value)}
                className={inputStyle(false)}
              >
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Date souhaitée">
              <input
                value={dueLabel}
                onChange={(e) => setDueLabel(e.target.value)}
                placeholder="Ex. 20 déc. 2026"
                className={inputStyle(false)}
              />
            </FormField>
          </div>

          {selectedTemplate && (
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <p className="text-sm font-semibold text-[#0F172A] mb-2">
                Étapes créées automatiquement ({selectedTemplate.steps.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {selectedTemplate.steps.map((s, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#E2E8F0] text-xs font-medium text-[#334155]"
                  >
                    {idx + 1}. {s.label}
                    {s.requiresValidatedDocs && <Lock className="w-3 h-3 text-[#B45309]" />}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-3">
            <ActionButton
              type="button"
              variant="secondary"
              onClick={() => setNewDossierModalOpen(false)}
            >
              Annuler
            </ActionButton>
            <ActionButton
              type="submit"
              disabled={Boolean(titleError)}
              loading={submitting}
              loadingLabel="Création…"
            >
              Créer le dossier
            </ActionButton>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ==================== 4. NEW TASK MODAL ==================== */
export const NewTaskModal: React.FC = () => {
  const { newTaskModalOpen, setNewTaskModalOpen, clients, teamMembers, addTask } = useGestio();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Moyenne');
  const [timeLabel, setTimeLabel] = useState('15:00');
  const [clientId, setClientId] = useState('cli-gn');
  const [assigneeId, setAssigneeId] = useState('camille');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!newTaskModalOpen) return null;

  const titleError =
    title.trim().length < 3 ? 'Décrivez la tâche en quelques mots (ex. Appeler le client).' : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (titleError) return;
    setSubmitting(true);
    window.setTimeout(() => {
      const c = clients.find((x) => x.id === clientId);
      addTask({
        title: title.trim(),
        priority,
        timeLabel: timeLabel.trim() || '15:00',
        dueDateLabel: "Aujourd'hui",
        refLabel: c ? c.name : 'Bureau',
        clientId: clientId || undefined,
        assigneeId,
        isToday: true,
      });
      setTitle('');
      setTouched(false);
      setSubmitting(false);
      setNewTaskModalOpen(false);
    }, 180);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45 backdrop-blur-[2px]"
      onClick={() => !submitting && setNewTaskModalOpen(false)}
    >
      <div
        className="w-full max-w-md max-h-[92dvh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
          <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Ajouter une tâche</h2>
          <button
            onClick={() => setNewTaskModalOpen(false)}
            className="p-2 rounded-xl text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-6 space-y-4 flex-1 overflow-y-auto pb-safe">
          <FormField label="Que faut-il faire ?" required error={touched ? titleError : null}>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="Ex. Appeler Marc Lambert pour le renouvellement"
              className={inputStyle(Boolean(touched && titleError))}
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Urgence">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className={inputStyle(false)}
              >
                <option value="Haute">Urgent</option>
                <option value="Moyenne">Normal</option>
                <option value="Basse">Faible</option>
              </select>
            </FormField>
            <FormField label="Heure prévue">
              <input
                value={timeLabel}
                onChange={(e) => setTimeLabel(e.target.value)}
                placeholder="Ex. 14:30"
                className={inputStyle(false)}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Client lié">
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className={inputStyle(false)}
              >
                <option value="">Aucun</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Pour qui ?">
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className={inputStyle(false)}
              >
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-3">
            <ActionButton
              type="button"
              variant="secondary"
              onClick={() => setNewTaskModalOpen(false)}
            >
              Annuler
            </ActionButton>
            <ActionButton
              type="submit"
              disabled={Boolean(titleError)}
              loading={submitting}
              loadingLabel="Ajout…"
            >
              Ajouter la tâche
            </ActionButton>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ==================== 5. NEW INVOICE MODAL ==================== */
export const NewInvoiceModal: React.FC = () => {
  const { newInvoiceModalOpen, setNewInvoiceModalOpen, clients, catalog, addInvoice } = useGestio();
  const [clientId, setClientId] = useState(clients[0]?.id || 'cli-gn');
  const [catalogId, setCatalogId] = useState(catalog[0]?.id || '');
  const [amount, setAmount] = useState('81.60');
  const [dueDate, setDueDate] = useState('31 déc. 2026');
  const [status, setStatus] = useState<InvoiceStatus>('En attente');
  const [touchedAmount, setTouchedAmount] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!newInvoiceModalOpen) return null;

  const numericAmount = Number(amount);
  const amountError =
    amount.trim() === '' || isNaN(numericAmount) || numericAmount < 0
      ? 'Indiquez un montant valide en euros (ex. 81.60).'
      : null;

  const selectedSrv = catalog.find((s) => s.id === catalogId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouchedAmount(true);
    if (amountError) return;
    setSubmitting(true);
    window.setTimeout(() => {
      addInvoice({
        clientId,
        amount: numericAmount,
        dueDate: dueDate.trim() || '31 déc. 2026',
        status,
        label: selectedSrv?.name || 'Abonnement domiciliation',
      });
      setSubmitting(false);
      setNewInvoiceModalOpen(false);
    }, 200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45 backdrop-blur-[2px]"
      onClick={() => !submitting && setNewInvoiceModalOpen(false)}
    >
      <div
        className="w-full max-w-md max-h-[92dvh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
          <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Créer une facture</h2>
          <button
            onClick={() => setNewInvoiceModalOpen(false)}
            className="p-2 rounded-xl text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-6 space-y-4 flex-1 overflow-y-auto pb-safe">
          <FormField label="Client à facturer">
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className={inputStyle(false)}
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Prestation">
            <select
              value={catalogId}
              onChange={(e) => {
                setCatalogId(e.target.value);
                const srv = catalog.find((s) => s.id === e.target.value);
                if (srv) setAmount(Math.max(0, srv.unitPriceHT * (1 + srv.vatRate / 100)).toFixed(2));
              }}
              className={inputStyle(false)}
            >
              {catalog.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({formatCurrency(s.unitPriceHT)} HT)
                </option>
              ))}
            </select>
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Montant TTC (€)"
              required
              error={touchedAmount ? amountError : null}
            >
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                onBlur={() => setTouchedAmount(true)}
                placeholder="Ex. 81.60"
                className={`${inputStyle(Boolean(touchedAmount && amountError))} tabular-nums`}
              />
            </FormField>

            <FormField label="À payer avant le">
              <input
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                placeholder="Ex. 31 déc. 2026"
                className={inputStyle(false)}
              />
            </FormField>
          </div>

          <FormField label="État du paiement">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
              className={inputStyle(false)}
            >
              <option value="En attente">En attente de paiement</option>
              <option value="Payée">Déjà payée</option>
              <option value="En retard">En retard</option>
            </select>
          </FormField>

          <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-3">
            <ActionButton
              type="button"
              variant="secondary"
              onClick={() => setNewInvoiceModalOpen(false)}
            >
              Annuler
            </ActionButton>
            <ActionButton
              type="submit"
              disabled={Boolean(amountError)}
              loading={submitting}
              loadingLabel="Création…"
            >
              Créer la facture
            </ActionButton>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ==================== 6. INVOICE PREVIEW MODAL ==================== */
export const InvoicePreviewModal: React.FC = () => {
  const {
    previewInvoiceId,
    setPreviewInvoiceId,
    invoices,
    getClientById,
    markInvoicePaid,
    sendInvoiceReminder,
    createCreditNote,
    firmName,
    firmAddress,
    firmSiret,
    firmAgrement,
    firmEmail,
  } = useGestio();

  const [busyAction, setBusyAction] = useState<'pay' | 'remind' | null>(null);

  if (!previewInvoiceId) return null;
  const invoice = invoices.find((i) => i.id === previewInvoiceId);
  if (!invoice) return null;
  const client = getClientById(invoice.clientId);
  const lines = invoice.lines || [
    {
      label: 'Abonnement domiciliation',
      quantity: 1,
      unitPriceHT: Math.round((invoice.amount / 1.2) * 100) / 100,
      vatRate: 20,
    },
  ];
  const totalHT = lines.reduce((s, l) => s + l.unitPriceHT * l.quantity, 0);
  const totalTVA = invoice.amount - totalHT;

  const topRibbonColor =
    invoice.status === 'Payée'
      ? 'from-[#059669] via-[#10B981] to-[#0D7377]'
      : invoice.status === 'En retard'
        ? 'from-[#DC2626] via-[#EF4444] to-[#EA580C]'
        : invoice.isCreditNote
          ? 'from-[#475569] via-[#64748B] to-[#94A3B8]'
          : 'from-[#0D7377] via-[#14B8A6] to-[#0F766E]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-[2px]"
      onClick={() => setPreviewInvoiceId(null)}
    >
      <div
        className="w-full max-w-2xl max-h-[94dvh] flex flex-col bg-white rounded-t-3xl sm:rounded-3xl border border-[#CBD5E1] shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Toolbar */}
        <div className="px-5 sm:px-6 py-4 bg-white border-b border-[#E2E8F0] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#EBF6F5] text-[#0D7377] flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-base sm:text-lg font-bold text-[#0F172A] tabular-nums truncate">
                  {invoice.number}
                </h2>
                <InvoiceStatusBadge status={invoice.status} />
              </div>
              <p className="text-xs text-[#64748B] mt-0.5 truncate">
                {invoice.status === 'Payée' && invoice.paidDate
                  ? `Réglée le ${invoice.paidDate}`
                  : `Échéance le ${invoice.dueDate}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#334155] whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimer / PDF
            </button>
            <button
              type="button"
              onClick={() => setPreviewInvoiceId(null)}
              className="p-2 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Invoice Paper Sheet */}
        <div className="flex-1 overflow-y-auto bg-[#EEF3F6] p-4 sm:p-6">
          <div className="bg-white rounded-2xl border border-[#CBD5E1]/90 shadow-[0_8px_24px_-10px_rgba(15,23,42,0.12)] overflow-hidden">
            {/* Accent Ribbon */}
            <div className={`h-1.5 w-full bg-gradient-to-r ${topRibbonColor}`} />

            <div className="p-5 sm:p-7 space-y-6">
              {/* Issuer + Hero Total Callout */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
                <div className="space-y-2.5">
                  <GestioLogo />
                  <div className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    <p className="font-semibold text-[#0F172A]">{firmName}</p>
                    <p>{firmAddress}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      SIRET {firmSiret} · {firmAgrement}
                    </p>
                    <p className="text-xs text-[#64748B]">{firmEmail}</p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F4FAFA] border border-[#CBE5E3] px-5 py-3.5 sm:text-right shrink-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#0D7377]">
                    {invoice.isCreditNote ? 'Avoir TTC' : 'Montant TTC'}
                  </p>
                  <p className="text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums mt-0.5">
                    {formatCurrency(invoice.amount)}
                  </p>
                  <p className="text-xs text-[#475569] mt-1">
                    Émise le {invoice.issuedDate}
                  </p>
                </div>
              </div>

              {/* Client & Billing Metadata Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B]">
                    Facturé à
                  </p>
                  <p className="text-base font-bold text-[#0F172A] pt-0.5">{client?.name}</p>
                  <p className="text-sm text-[#475569]">{client?.forwardingAddress}</p>
                  {client?.siret && (
                    <p className="text-xs text-[#64748B] tabular-nums">SIRET {client.siret}</p>
                  )}
                  {client?.email && <p className="text-xs text-[#64748B]">{client.email}</p>}
                </div>

                <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-2 text-sm">
                  <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B]">
                    Détails
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#64748B]">Échéance</span>
                    <span className="font-semibold text-[#0F172A]">{invoice.dueDate}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#64748B]">Référence</span>
                    <span className="font-semibold text-[#0F172A] tabular-nums">
                      {invoice.contractNumber || invoice.dossierCode || 'Domiciliation'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#64748B]">Règlement</span>
                    <span className="font-semibold text-[#0F172A]">
                      {invoice.paymentMethod || 'Carte / SEPA'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="rounded-2xl border border-[#E2E8F0] overflow-hidden">
                <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-[#F3F6FA] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B]">
                  <span className="col-span-7 sm:col-span-6">Prestation</span>
                  <span className="col-span-2 sm:col-span-1 text-center">Qté</span>
                  <span className="hidden sm:block sm:col-span-2 text-right">P.U. HT</span>
                  <span className="col-span-3 text-right">Total HT</span>
                </div>
                <div className="divide-y divide-[#F1F5F9]">
                  {lines.map((line, i) => (
                    <div
                      key={i}
                      className="grid grid-cols-12 gap-2 px-4 py-3.5 text-sm items-center bg-white"
                    >
                      <div className="col-span-7 sm:col-span-6 pr-2">
                        <p className="font-medium text-[#0F172A] leading-snug">{line.label}</p>
                        <p className="text-xs text-[#64748B] mt-0.5">TVA {line.vatRate} %</p>
                      </div>
                      <span className="col-span-2 sm:col-span-1 text-center text-[#475569] tabular-nums">
                        {line.quantity}
                      </span>
                      <span className="hidden sm:block sm:col-span-2 text-right text-[#475569] tabular-nums">
                        {formatCurrency(line.unitPriceHT)}
                      </span>
                      <span className="col-span-3 text-right font-bold text-[#0F172A] tabular-nums">
                        {formatCurrency(line.unitPriceHT * line.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals Summary Box */}
              <div className="flex justify-end">
                <div className="w-full sm:w-72 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-2 text-sm">
                  <div className="flex items-center justify-between text-[#475569]">
                    <span>Sous-total HT</span>
                    <span className="font-medium tabular-nums">{formatCurrency(totalHT)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#475569]">
                    <span>TVA (20 %)</span>
                    <span className="font-medium tabular-nums">{formatCurrency(totalTVA)}</span>
                  </div>
                  <div className="pt-2.5 mt-1 border-t border-[#CBD5E1] flex items-center justify-between">
                    <span className="font-bold text-[#0F172A]">Total TTC</span>
                    <span className="text-lg font-bold text-[#0D7377] tabular-nums">
                      {formatCurrency(invoice.amount)}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-[#94A3B8] text-center pt-2 border-t border-[#F1F5F9]">
                Facture conforme aux obligations légales françaises · Paiement à réception par carte
                ou prélèvement SEPA.
              </p>
            </div>
          </div>
        </div>

        {/* Sticky Clean Footer Action Bar (Zero wrapped icons!) */}
        <div className="px-5 sm:px-6 py-4 bg-white border-t border-[#E2E8F0] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 shrink-0 pb-safe">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="sm:hidden flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-3.5 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-sm font-semibold text-[#334155] whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>Imprimer</span>
            </button>
            {!invoice.isCreditNote && (
              <button
                type="button"
                onClick={() => {
                  createCreditNote(invoice.id, 'Correction demandée');
                  setPreviewInvoiceId(null);
                }}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 h-10 px-3.5 rounded-xl text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                <FileMinus2 className="w-4 h-4 shrink-0" />
                <span>Créer un avoir</span>
              </button>
            )}
          </div>

          {invoice.status !== 'Payée' && !invoice.isCreditNote ? (
            <div className="flex items-center gap-2.5">
              <ActionButton
                variant="secondary"
                className="flex-1 sm:flex-none"
                loading={busyAction === 'remind'}
                loadingLabel="Envoi…"
                onClick={() => {
                  setBusyAction('remind');
                  window.setTimeout(() => {
                    sendInvoiceReminder(invoice.id);
                    setBusyAction(null);
                  }, 200);
                }}
              >
                <Mail className="w-4 h-4 shrink-0" />
                Relancer
              </ActionButton>
              <ActionButton
                className="flex-1 sm:flex-none"
                loading={busyAction === 'pay'}
                loadingLabel="Validation…"
                onClick={() => {
                  setBusyAction('pay');
                  window.setTimeout(() => {
                    markInvoicePaid(invoice.id, 'Stripe (Carte)');
                    setBusyAction(null);
                  }, 220);
                }}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Marquer payée
              </ActionButton>
            </div>
          ) : (
            <ActionButton
              variant="secondary"
              onClick={() => setPreviewInvoiceId(null)}
              className="w-full sm:w-auto"
            >
              Fermer
            </ActionButton>
          )}
        </div>
      </div>
    </div>
  );
};

/* ==================== 7. DOSSIER SLIDE-OVER DRAWER ==================== */
export const DossierDrawer: React.FC = () => {
  const {
    selectedDossierId,
    setSelectedDossierId,
    dossiers,
    documents,
    reminderTemplates,
    getClientById,
    getMemberById,
    updateDossierStatus,
    toggleDossierStep,
    sendDossierReminder,
    openClientDetail,
  } = useGestio();

  const [selectedTemplateId, setSelectedTemplateId] = useState(
    reminderTemplates[0]?.id || 'rem-docs'
  );
  const [sendingReminder, setSendingReminder] = useState(false);

  if (!selectedDossierId) return null;
  const dossier = dossiers.find((d) => d.id === selectedDossierId);
  if (!dossier) return null;

  const client = getClientById(dossier.clientId);
  const owner = getMemberById(dossier.ownerId);
  const docsCheck = areMandatoryDocsValidated(dossier.clientId, documents);
  const doneCount = dossier.steps.filter((s) => s.completed).length;
  const pct = dossier.steps.length > 0 ? Math.round((doneCount / dossier.steps.length) * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
      onClick={() => setSelectedDossierId(null)}
    >
      <div
        className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-[#E2E8F0] flex flex-col animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#E2E8F0] flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <CategoryIconBox category={dossier.category} status={dossier.status} />
            <div className="min-w-0">
              <p className="text-sm text-[#64748B]">
                {dossier.code} · {dossier.category}
              </p>
              <h2 className="text-lg font-bold text-[#0F172A] leading-snug mt-0.5">
                {dossier.title}
              </h2>
            </div>
          </div>
          <button
            onClick={() => setSelectedDossierId(null)}
            className="p-2 rounded-xl text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-[#475569]">Avancement global</span>
            <select
              value={dossier.status}
              onChange={(e) => updateDossierStatus(dossier.id, e.target.value as DossierStatus)}
              className="h-10 px-3.5 rounded-xl border border-[#CBD5E1] text-sm font-medium bg-white"
            >
              <option value="En cours">En cours</option>
              <option value="En attente client">En attente du client</option>
              <option value="En revue">À valider</option>
              <option value="Clôturé">Terminé</option>
            </select>
          </div>

          {client && (
            <button
              onClick={() => {
                setSelectedDossierId(null);
                openClientDetail(client.id);
              }}
              className="w-full p-4 rounded-xl bg-[#F8FAFC] hover:bg-[#EBF6F5] border border-[#E2E8F0] flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <ClientBadge
                  initials={client.initials}
                  bg={client.avatarBg}
                  text={client.avatarText}
                  size="md"
                />
                <div className="text-left">
                  <p className="text-base font-semibold text-[#0F172A]">{client.name}</p>
                  <p className="text-sm text-[#475569]">
                    {docsCheck.valid
                      ? 'Pièces justificatives validées'
                      : `Pièces à vérifier : ${docsCheck.missingLabels.join(', ')}`}
                  </p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-[#0D7377]" />
            </button>
          )}

          {/* Checklist steps */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#0F172A]">
                Étapes à suivre ({doneCount} sur {dossier.steps.length})
              </p>
              <span className="text-sm font-bold text-[#0D7377] tabular-nums">{pct} %</span>
            </div>
            <div className="h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
              <div
                className="h-full bg-[#0D7377] transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="space-y-2 pt-1">
              {dossier.steps.map((step, i) => {
                const locked = Boolean(
                  step.requiresValidatedDocs && !docsCheck.valid && !step.completed
                );
                return (
                  <button
                    key={step.id}
                    onClick={() => toggleDossierStep(dossier.id, step.id)}
                    className={`w-full p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 text-sm cursor-pointer ${
                      step.completed
                        ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                        : locked
                          ? 'bg-[#FEF2F2]/60 border-[#FECACA] text-[#991B1B]'
                          : 'bg-white border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                          step.completed
                            ? 'bg-[#059669] text-white'
                            : locked
                              ? 'bg-[#DC2626] text-white'
                              : 'border-2 border-[#CBD5E1]'
                        }`}
                      >
                        {step.completed ? (
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        ) : locked ? (
                          <Lock className="w-3 h-3" />
                        ) : null}
                      </span>
                      <span className={step.completed ? 'line-through opacity-80' : 'font-medium'}>
                        {i + 1}. {step.label}
                      </span>
                    </span>
                    {locked && (
                      <span className="text-xs font-semibold shrink-0">Pièces requises</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Send reminder */}
          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
            <p className="text-sm font-semibold text-[#0F172A]">Envoyer un rappel au client</p>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <select
                value={selectedTemplateId}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                className="flex-1 h-10 px-3 rounded-xl bg-white border border-[#CBD5E1] text-sm"
              >
                {reminderTemplates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <ActionButton
                loading={sendingReminder}
                loadingLabel="Envoi…"
                onClick={() => {
                  setSendingReminder(true);
                  window.setTimeout(() => {
                    sendDossierReminder(dossier.id, selectedTemplateId);
                    setSendingReminder(false);
                  }, 220);
                }}
              >
                <Send className="w-4 h-4" />
                Envoyer
              </ActionButton>
            </div>
            {dossier.remindersSent.length > 0 && (
              <div className="pt-2 border-t border-[#E2E8F0] space-y-1 text-xs text-[#475569]">
                <p className="font-semibold text-[#0F172A]">Rappels déjà envoyés :</p>
                {dossier.remindersSent.map((r) => (
                  <p key={r.id}>
                    • {r.date} — {r.templateName}
                  </p>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
            <span className="text-sm text-[#475569]">Suivi par</span>
            <div className="flex items-center gap-2.5">
              <TeamAvatar member={owner} size="sm" />
              <span className="text-sm font-semibold text-[#0F172A]">{owner.name}</span>
            </div>
          </div>
        </div>

        <div className="px-5 sm:px-6 py-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between pb-safe">
          <DossierStatusBadge status={dossier.status} />
          <ActionButton variant="secondary" onClick={() => setSelectedDossierId(null)}>
            Fermer
          </ActionButton>
        </div>
      </div>
    </div>
  );
};
