export type RoutePage =
  | 'dashboard'
  | 'clients'
  | 'client-detail'
  | 'dossiers'
  | 'courrier'
  | 'taches'
  | 'paiements'
  | 'risque'
  | 'parametres';

export type UserRole = 'gerant' | 'collaborateur' | 'client';

export type ClientType = 'Entreprise' | 'Particulier';
export type LegalForm =
  | 'SAS'
  | 'SARL'
  | 'EURL'
  | 'SA'
  | 'SCI'
  | 'Micro-entrepreneur'
  | 'Association';

export type ClientStatus = 'Actif' | 'Prospect' | 'En préavis' | 'Suspendu' | 'Inactif';

export type ContractStatus = 'Actif' | 'En préavis' | 'Résilié' | 'Suspendu' | 'En attente';
export type BillingPeriodicity = 'Mensuel' | 'Trimestriel' | 'Annuel';

export type DocumentType =
  | "Pièce d'identité"
  | 'Justificatif de domicile'
  | 'Kbis'
  | 'Statuts'
  | 'Attestation'
  | 'Contrat signé'
  | 'Autre';

export type DocumentStatus = 'Reçue' | 'Validée' | 'Refusée' | 'Expirée';

export type DossierStatus = 'En cours' | 'En attente client' | 'En revue' | 'Clôturé';
export type DossierCategory =
  | 'Nouvelle domiciliation'
  | 'Renouvellement'
  | 'Résiliation'
  | 'Changement de situation';

export type MailType = 'Lettre' | 'Recommandé' | 'Colis';
export type MailStatus =
  | 'Reçu'
  | 'Notifié'
  | 'En attente de retrait'
  | 'Réexpédié'
  | 'Retiré'
  | 'Archivé'
  | 'Détruit';

export type MailActionChoice = 'Scan numérique' | 'Retrait sur place' | 'Réexpédition';

export type TaskPriority = 'Haute' | 'Moyenne' | 'Basse';
export type InvoiceStatus = 'Payée' | 'En attente' | 'En retard' | 'Avoir';
export type PaymentMethod = 'Stripe (Carte)' | 'Prélèvement SEPA' | 'Virement SEPA' | 'Chèque' | 'Espèces';

export type RiskLevel = 'vert' | 'jaune' | 'orange' | 'rouge';
export type VigilanceDecision =
  | 'Maintien'
  | 'Renforcement des contrôles'
  | 'Demande de pièces'
  | 'Fin de relation';

export type SettingsTab =
  | 'cabinet'
  | 'equipe'
  | 'securite'
  | 'notifications'
  | 'modeles'
  | 'audit'
  | 'rgpd';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  systemRole: 'gerant' | 'collaborateur';
  email: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  hairColor: string;
  skinColor: string;
  shirtColor: string;
  active: boolean;
  twoFactorEnabled: boolean;
  canWriteBilling: boolean;
}

export interface SecondaryContact {
  id: string;
  initials: string;
  name: string;
  role: string;
  detail: string;
  badgeBg: string;
  badgeText: string;
}

export interface ClientNote {
  id: string;
  clientId: string;
  content: string;
  authorId: string;
  dateLabel: string;
  pinned?: boolean;
  isVigilance?: boolean;
  decision?: VigilanceDecision;
}

export interface ClientDocument {
  id: string;
  clientId: string;
  dossierCode?: string;
  name: string;
  docType: DocumentType;
  status: DocumentStatus;
  size: string;
  uploadedAt: string;
  expiresAt?: string;
  uploadedBy: string;
  required?: boolean;
  rejectionReason?: string;
}

export interface Contract {
  id: string;
  number: string;
  clientId: string;
  offerName: string;
  startDate: string;
  endDate: string;
  durationMonths: number;
  priceMonthly: number;
  periodicity: BillingPeriodicity;
  status: ContractStatus;
  specialConditions?: string;
  daysUntilRenewal?: number; // e.g. 7, 28, 54
  autoRenew: boolean;
  signedFileName?: string;
}

export interface MailItem {
  id: string;
  reference: string;
  clientId: string | null; // null = courrier non attribué
  unassignedRecipient?: string;
  sender: string;
  type: MailType;
  receivedDate: string;
  receivedTime: string;
  status: MailStatus;
  actionChoice?: MailActionChoice;
  envelopeScan?: string;
  contentScan?: string;
  clientNotifiedAt?: string;
  // Recommandé tracking
  trackingNumber?: string;
  noticeDate?: string;
  retentionDeadline?: string;
  // Preuve de retrait
  pickupDate?: string;
  pickupBy?: string;
  pickupConfirmed?: boolean;
  // Réexpédition
  forwardingAddress?: string;
  forwardingMode?: 'Courrier simple' | 'Lettre suivie' | 'Chronopost';
  forwardingCost?: number;
  rebilled?: boolean;
  blockedByUnpaid?: boolean;
}

export interface DossierStep {
  id: string;
  label: string;
  completed: boolean;
  requiresValidatedDocs?: boolean;
}

export interface DossierTemplate {
  id: string;
  category: DossierCategory;
  name: string;
  steps: { label: string; requiresValidatedDocs?: boolean }[];
}

export interface ReminderTemplate {
  id: string;
  name: string;
  triggerType: 'Pièces manquantes' | 'Contrat non signé' | 'Paiement en attente' | 'Mise en demeure';
  subject: string;
  body: string;
}

export interface DossierActivity {
  id: string;
  dateLabel: string;
  author: string;
  text: string;
}

export interface Dossier {
  id: string;
  code: string;
  clientId: string;
  title: string;
  category: DossierCategory;
  status: DossierStatus;
  dueLabel: string;
  isUrgent?: boolean;
  steps: DossierStep[];
  amount: number;
  ownerId: string;
  description?: string;
  createdAt: string;
  remindersSent: { id: string; date: string; templateName: string; channel: string }[];
  activityLog: DossierActivity[];
}

export interface TaskComment {
  id: string;
  authorId: string;
  content: string;
  dateLabel: string;
}

export interface TaskItem {
  id: string;
  title: string;
  timeLabel: string;
  dueDateLabel: string;
  overdue?: boolean;
  refLabel: string;
  clientId?: string;
  dossierId?: string;
  priority: TaskPriority;
  completed: boolean;
  isToday?: boolean;
  assigneeId: string;
  comments: TaskComment[];
}

export interface ServiceCatalogItem {
  id: string;
  code: string;
  name: string;
  category: 'Abonnement' | 'Courrier' | 'Frais' | 'Compensation';
  unitPriceHT: number;
  vatRate: number;
  recurring: boolean;
  description: string;
}

export interface Subscription {
  id: string;
  clientId: string;
  contractNumber: string;
  planName: string;
  amountHT: number;
  periodicity: BillingPeriodicity;
  paymentChannel: 'Stripe (Carte)' | 'Prélèvement SEPA' | 'Virement SEPA';
  sepaMandateRef?: string;
  nextBillingDate: string;
  status: 'Actif' | 'Rejet prélèvement' | 'Suspendu' | 'Résilié';
  compensationMonthsRemaining?: number;
}

export interface InvoiceLine {
  label: string;
  quantity: number;
  unitPriceHT: number;
  vatRate: number;
}

export interface Invoice {
  id: string;
  number: string;
  clientId: string;
  contractNumber?: string;
  dossierCode?: string;
  amount: number; // TTC
  issuedDate: string;
  dueDate: string;
  status: InvoiceStatus;
  paymentMethod?: PaymentMethod;
  paidDate?: string;
  reminderLevel?: 0 | 1 | 2 | 3; // 1=Rappel, 2=Relance ferme, 3=Mise en demeure
  isCreditNote?: boolean;
  creditForInvoiceNumber?: string;
  lines?: InvoiceLine[];
}

export interface PaymentRecord {
  id: string;
  reference: string;
  invoiceNumber: string;
  clientId: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  status: 'Confirmé' | 'Rejeté' | 'En cours';
}

export interface RiskCriterion {
  id: string;
  label: string;
  category: 'Profil & Activité' | 'Conformité KYC' | 'Financier' | 'Courrier & Comportement';
  points: number;
  autoRule?: 'expired_or_missing_docs' | 'unpaid_overdue' | 'unusual_mail' | 'missing_ubo';
  active: boolean;
}

export interface RiskScaleVersion {
  version: string;
  effectiveDate: string;
  updatedBy: string;
  thresholds: {
    jaune: number; // default 30
    orange: number; // default 60
    rouge: number; // default 80
  };
  criteria: RiskCriterion[];
}

export interface RiskHistoryEntry {
  id: string;
  clientId: string;
  dateLabel: string;
  previousScore: number;
  newScore: number;
  scaleVersion: string;
  trigger: string;
  reason?: string;
  authorName: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: string;
  action: string;
  category: 'Connexion' | 'Client' | 'Pièce sensible' | 'Courrier' | 'Facturation' | 'Risque' | 'Export';
  target: string;
  details: string;
}

export interface ActivityItem {
  id: string;
  clientId: string;
  type: 'dossier' | 'facture' | 'paiement' | 'note' | 'contact' | 'document' | 'courrier' | 'risque' | 'contrat';
  title: string;
  description: string;
  authorId: string;
  dateLabel: string;
}

export interface Client {
  id: string;
  code: string;
  name: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  type: ClientType;
  legalForm: LegalForm;
  city: string;
  address: string;
  forwardingAddress: string;
  sector: string;
  clientSince: string;
  status: ClientStatus;
  primaryContactName: string;
  primaryContactRole: string;
  legalRepresentative: string;
  beneficialOwners: string[];
  email: string;
  phone: string;
  mobile?: string;
  siren?: string;
  siret?: string;
  tva?: string;
  accountManagerId: string;
  secondaryContacts: SecondaryContact[];
  // Risk fields
  manualRiskCriteriaIds: string[];
  manualRiskAdjustment: number;
  manualRiskReason?: string;
  unusualMailFlag?: boolean;
  // Financial summary
  openDossiersCount: number;
  totalDossiersCount: number;
  totalBilled: number;
  totalCollected: number;
  balanceDue: number;
  unpaidInvoicesCount: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  read: boolean;
  type: 'alert' | 'payment' | 'dossier' | 'task' | 'mail' | 'risk';
  targetPage: RoutePage;
  targetClientId?: string;
  deliveredViaPush?: boolean;
}

export interface PushSettings {
  enabled: boolean;
  soundEnabled: boolean;
  overdueAlerts: boolean;
  dailyDigest: boolean;
  paymentReceived: boolean;
  dossierUpdates: boolean;
  clientPortalUpdates: boolean;
  riskAlerts: boolean;
  mailAlerts: boolean;
}

export interface PushBannerItem {
  id: string;
  title: string;
  subtitle: string;
  type: NotificationItem['type'];
  targetPage: RoutePage;
  targetClientId?: string;
  deliveredToOS: boolean;
  createdAt: string;
}

export interface RetentionSettings {
  kycDocumentsYears: number;
  mailArchiveMonths: number;
  invoicesYears: number;
  requireValidatedDocsForContract: boolean;
  blockForwardingOnUnpaid: boolean;
  unpaidRiskThresholdEur: number;
}

export interface RevenuePoint {
  month: string;
  billed: number;
  collected: number;
}
