import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  BASELINE_OFFSETS,
  INITIAL_ACTIVITIES,
  INITIAL_AUDIT_LOGS,
  INITIAL_CATALOG,
  INITIAL_CLIENTS,
  INITIAL_CONTRACTS,
  INITIAL_DOCUMENTS,
  INITIAL_DOSSIERS,
  INITIAL_DOSSIER_TEMPLATES,
  INITIAL_INVOICES,
  INITIAL_MAIL_ITEMS,
  INITIAL_NOTES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_REMINDER_TEMPLATES,
  INITIAL_RETENTION,
  INITIAL_RISK_HISTORY,
  INITIAL_RISK_SCALES,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_TASKS,
  TEAM_MEMBERS,
} from '../data/mockData';
import {
  ActivityItem,
  AuditLogEntry,
  BillingPeriodicity,
  Client,
  ClientDocument,
  ClientNote,
  ClientStatus,
  ClientType,
  Contract,
  ContractStatus,
  DocumentStatus,
  DocumentType,
  Dossier,
  DossierCategory,
  DossierStatus,
  DossierTemplate,
  Invoice,
  InvoiceStatus,
  LegalForm,
  MailActionChoice,
  MailItem,
  MailStatus,
  MailType,
  NotificationItem,
  PaymentMethod,
  PaymentRecord,
  PushBannerItem,
  PushSettings,
  ReminderTemplate,
  RetentionSettings,
  RiskCriterion,
  RiskHistoryEntry,
  RiskLevel,
  RiskScaleVersion,
  RoutePage,
  ServiceCatalogItem,
  SettingsTab,
  Subscription,
  TaskItem,
  TaskPriority,
  TeamMember,
  UserRole,
  VigilanceDecision,
} from '../types/gestio';
import { formatCurrency, getInitials } from '../utils/format';
import {
  BrowserPushPermission,
  getBrowserPushPermission,
  playNotificationChime,
  registerPushServiceWorker,
  requestBrowserPushPermission,
  showBrowserPushNotification,
} from '../utils/pushNotifications';
import {
  areMandatoryDocsValidated,
  computeClientRisk,
  ComputedClientRisk,
} from '../utils/riskEngine';

interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'success' | 'info' | 'warning';
}

interface PersistedState {
  clients: Client[];
  contracts: Contract[];
  dossiers: Dossier[];
  dossierTemplates: DossierTemplate[];
  reminderTemplates: ReminderTemplate[];
  mailItems: MailItem[];
  tasks: TaskItem[];
  catalog: ServiceCatalogItem[];
  subscriptions: Subscription[];
  invoices: Invoice[];
  payments: PaymentRecord[];
  notes: ClientNote[];
  documents: ClientDocument[];
  riskScales: RiskScaleVersion[];
  riskHistory: RiskHistoryEntry[];
  auditLogs: AuditLogEntry[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  teamMembers: TeamMember[];
  firmName: string;
  firmEmail: string;
  firmAddress: string;
  firmSiret: string;
  firmAgrement: string;
  pushSettings: PushSettings;
  retentionSettings: RetentionSettings;
}

const STORAGE_KEY = 'gestio_domiciliation_state_v2';

const DEFAULT_PUSH_SETTINGS: PushSettings = {
  enabled: true,
  soundEnabled: true,
  overdueAlerts: true,
  dailyDigest: true,
  paymentReceived: true,
  dossierUpdates: true,
  clientPortalUpdates: true,
  riskAlerts: true,
  mailAlerts: true,
};

const DEFAULT_STATE: PersistedState = {
  clients: INITIAL_CLIENTS,
  contracts: INITIAL_CONTRACTS,
  dossiers: INITIAL_DOSSIERS,
  dossierTemplates: INITIAL_DOSSIER_TEMPLATES,
  reminderTemplates: INITIAL_REMINDER_TEMPLATES,
  mailItems: INITIAL_MAIL_ITEMS,
  tasks: INITIAL_TASKS,
  catalog: INITIAL_CATALOG,
  subscriptions: INITIAL_SUBSCRIPTIONS,
  invoices: INITIAL_INVOICES,
  payments: INITIAL_PAYMENTS,
  notes: INITIAL_NOTES,
  documents: INITIAL_DOCUMENTS,
  riskScales: INITIAL_RISK_SCALES,
  riskHistory: INITIAL_RISK_HISTORY,
  auditLogs: INITIAL_AUDIT_LOGS,
  activities: INITIAL_ACTIVITIES,
  notifications: INITIAL_NOTIFICATIONS,
  teamMembers: TEAM_MEMBERS,
  firmName: 'Gestio Domiciliation',
  firmEmail: 'contact@gestio-domiciliation.fr',
  firmAddress: '24 boulevard Haussmann, 75009 Paris',
  firmSiret: '794 112 850 00024',
  firmAgrement: 'Agrément Préfectoral DOM-75-2023-0419',
  pushSettings: DEFAULT_PUSH_SETTINGS,
  retentionSettings: INITIAL_RETENTION,
};

const AVATAR_PALETTES = [
  { bg: '#E6F5F4', text: '#0D7377' },
  { bg: '#E0F2FE', text: '#0369A1' },
  { bg: '#EDE9FE', text: '#6D28D9' },
  { bg: '#FEF3C7', text: '#B45309' },
  { bg: '#FCE7F3', text: '#BE185D' },
  { bg: '#DCFCE7', text: '#15803D' },
];

export type TestPushPreset = 'overdue' | 'payment' | 'dossier' | 'task' | 'mail' | 'risk';

interface TriggerPushPayload {
  title: string;
  subtitle: string;
  type: NotificationItem['type'];
  targetPage: RoutePage;
  targetClientId?: string;
  category?: keyof Omit<PushSettings, 'enabled' | 'soundEnabled'>;
  force?: boolean;
}

interface GestioContextValue extends PersistedState {
  page: RoutePage;
  settingsTab: SettingsTab;
  currentRole: UserRole;
  portalClientId: string;
  loginScreenOpen: boolean;
  selectedClientId: string;
  selectedDossierId: string | null;
  commandPaletteOpen: boolean;
  newClientModalOpen: boolean;
  importCsvModalOpen: boolean;
  newDossierModalOpen: boolean;
  newDossierPresetClientId: string | null;
  newTaskModalOpen: boolean;
  newInvoiceModalOpen: boolean;
  previewInvoiceId: string | null;
  toasts: ToastMessage[];
  pushPermission: BrowserPushPermission;
  swReady: boolean;
  activePushBanners: PushBannerItem[];
  activeRiskScale: RiskScaleVersion;
  riskMap: Record<string, ComputedClientRisk>;
  riskDistribution: Record<RiskLevel, number>;
  metrics: {
    activeClientsCount: number;
    prospectClientsCount: number;
    inactiveClientsCount: number;
    totalClientsCount: number;
    openDossiersCount: number;
    overdueDossiersCount: number;
    overdueTasksCount: number;
    pendingMailCount: number;
    unassignedMailCount: number;
    renewalsDueCount: number;
    expiredDocsCount: number;
    highRiskCount: number;
    unpaidAmount: number;
    unpaidInvoicesCount: number;
    totalInvoicesCount: number;
  };
  // Navigation & Roles
  navigate: (page: RoutePage, clientId?: string) => void;
  setCurrentRole: (role: UserRole) => void;
  syncRoleFromAuth: (role: UserRole, clientId?: string) => void;
  setPortalClientId: (clientId: string) => void;
  setLoginScreenOpen: (open: boolean) => void;
  openSettingsTab: (tab: SettingsTab) => void;
  setSettingsTab: (tab: SettingsTab) => void;
  openClientDetail: (clientId: string) => void;
  setSelectedDossierId: (id: string | null) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setNewClientModalOpen: (open: boolean) => void;
  setImportCsvModalOpen: (open: boolean) => void;
  openNewDossierModal: (presetClientId?: string | null) => void;
  setNewDossierModalOpen: (open: boolean) => void;
  setNewTaskModalOpen: (open: boolean) => void;
  setNewInvoiceModalOpen: (open: boolean) => void;
  setPreviewInvoiceId: (id: string | null) => void;
  pushToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
  logAudit: (
    action: string,
    category: AuditLogEntry['category'],
    target: string,
    details: string
  ) => void;
  // Push notifications
  enablePushNotifications: () => Promise<void>;
  disablePushNotifications: () => void;
  updatePushSettings: (patch: Partial<PushSettings>) => void;
  triggerPushNotification: (payload: TriggerPushPayload) => Promise<void>;
  sendTestPush: (
    preset: TestPushPreset,
    custom?: { title: string; subtitle: string }
  ) => Promise<void>;
  dismissPushBanner: (id: string) => void;
  // Module 1: Clients, Contracts & Documents
  addClient: (payload: {
    name: string;
    type: ClientType;
    legalForm: LegalForm;
    city: string;
    address: string;
    forwardingAddress: string;
    sector: string;
    status: ClientStatus;
    primaryContactName: string;
    primaryContactRole: string;
    legalRepresentative: string;
    beneficialOwners: string[];
    email: string;
    phone: string;
    siren?: string;
    siret?: string;
    tva?: string;
  }) => Client;
  updateClient: (clientId: string, patch: Partial<Client>) => void;
  importClientsFromCsv: (rows: { name: string; legalForm: LegalForm; city: string; email: string; siren: string }[]) => number;
  addContract: (payload: {
    clientId: string;
    offerName: string;
    startDate: string;
    endDate: string;
    durationMonths: number;
    priceMonthly: number;
    periodicity: BillingPeriodicity;
    status: ContractStatus;
    specialConditions?: string;
  }) => boolean;
  updateContractStatus: (contractId: string, status: ContractStatus) => boolean;
  addDocument: (
    clientId: string,
    name: string,
    docType: DocumentType,
    expiresAt?: string,
    required?: boolean
  ) => void;
  updateDocumentStatus: (docId: string, status: DocumentStatus, rejectionReason?: string) => void;
  // Module 2: Dossiers & Tasks
  addDossier: (payload: {
    clientId: string;
    title: string;
    category: DossierCategory;
    status: DossierStatus;
    dueLabel: string;
    amount: number;
    ownerId: string;
    description?: string;
  }) => Dossier;
  updateDossierStatus: (dossierId: string, status: DossierStatus) => void;
  toggleDossierStep: (dossierId: string, stepId: string) => boolean;
  sendDossierReminder: (dossierId: string, templateId: string) => void;
  updateDossierTemplateSteps: (templateId: string, stepLabels: { label: string; requiresValidatedDocs?: boolean }[]) => void;
  updateReminderTemplate: (templateId: string, patch: Partial<ReminderTemplate>) => void;
  toggleTask: (taskId: string) => void;
  addTask: (payload: {
    title: string;
    timeLabel: string;
    dueDateLabel: string;
    refLabel: string;
    priority: TaskPriority;
    clientId?: string;
    dossierId?: string;
    assigneeId: string;
    isToday?: boolean;
  }) => void;
  addTaskComment: (taskId: string, content: string) => void;
  deleteTask: (taskId: string) => void;
  // Module 3: Courrier
  addMailItem: (payload: {
    clientId: string | null;
    unassignedRecipient?: string;
    sender: string;
    type: MailType;
    envelopeScan?: string;
    contentScan?: string;
    trackingNumber?: string;
    retentionDeadline?: string;
    autoNotify: boolean;
  }) => MailItem;
  notifyClientForMail: (mailId: string) => void;
  updateMailStatus: (mailId: string, status: MailStatus) => void;
  setMailActionChoice: (mailId: string, choice: MailActionChoice) => void;
  recordMailPickup: (mailId: string, pickupBy: string) => void;
  requestMailForwarding: (
    mailId: string,
    mode: 'Courrier simple' | 'Lettre suivie' | 'Chronopost',
    cost: number,
    rebill: boolean
  ) => boolean;
  assignUnassignedMail: (mailId: string, clientId: string) => boolean;
  // Module 4: Facturation & Paiements
  markInvoicePaid: (invoiceId: string, method?: PaymentMethod) => void;
  addInvoice: (payload: {
    clientId: string;
    contractNumber?: string;
    dossierCode?: string;
    amount: number;
    dueDate: string;
    status: InvoiceStatus;
    label?: string;
  }) => void;
  createCreditNote: (invoiceId: string, reason: string) => void;
  sendInvoiceReminder: (invoiceId: string) => void;
  generateRecurringInvoices: () => number;
  addServiceCatalogItem: (item: Omit<ServiceCatalogItem, 'id'>) => void;
  // Module 5: Risque & Vigilance
  getClientRisk: (clientId: string) => ComputedClientRisk;
  toggleClientRiskCriterion: (clientId: string, criterionId: string) => void;
  adjustClientRiskManual: (clientId: string, adjustment: number, reason: string) => void;
  addVigilanceDecision: (clientId: string, decision: VigilanceDecision, content: string) => void;
  recalculateAllRisks: () => void;
  saveNewRiskScaleVersion: (
    thresholds: RiskScaleVersion['thresholds'],
    criteria: RiskCriterion[]
  ) => void;
  // Notes, Notifications, Settings & RGPD
  addNote: (clientId: string, content: string, pinned?: boolean) => void;
  togglePinNote: (noteId: string) => void;
  deleteNote: (noteId: string) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  updateFirmSettings: (
    patch: Partial<
      Pick<PersistedState, 'firmName' | 'firmEmail' | 'firmAddress' | 'firmSiret' | 'firmAgrement'>
    >
  ) => void;
  updateRetentionSettings: (patch: Partial<RetentionSettings>) => void;
  toggleMemberActive: (memberId: string) => void;
  toggleMemberBillingWrite: (memberId: string) => void;
  resetDemoData: () => void;
  getClientById: (id: string) => Client | undefined;
  getMemberById: (id: string) => TeamMember;
}

const GestioContext = createContext<GestioContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      pushSettings: {
        ...DEFAULT_PUSH_SETTINGS,
        ...(parsed.pushSettings || {}),
      },
      retentionSettings: {
        ...INITIAL_RETENTION,
        ...(parsed.retentionSettings || {}),
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export const GestioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [page, setPage] = useState<RoutePage>('dashboard');
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('cabinet');
  const [currentRole, setCurrentRoleState] = useState<UserRole>('gerant');
  const [portalClientId, setPortalClientId] = useState<string>('cli-gn');
  const [loginScreenOpen, setLoginScreenOpen] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<string>('cli-gn');
  const [selectedDossierId, setSelectedDossierId] = useState<string | null>(null);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [newClientModalOpen, setNewClientModalOpen] = useState(false);
  const [importCsvModalOpen, setImportCsvModalOpen] = useState(false);
  const [newDossierModalOpen, setNewDossierModalOpen] = useState(false);
  const [newDossierPresetClientId, setNewDossierPresetClientId] = useState<string | null>(null);
  const [newTaskModalOpen, setNewTaskModalOpen] = useState(false);
  const [newInvoiceModalOpen, setNewInvoiceModalOpen] = useState(false);
  const [previewInvoiceId, setPreviewInvoiceId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [pushPermission, setPushPermission] = useState<BrowserPushPermission>(() =>
    getBrowserPushPermission()
  );
  const [swReady, setSwReady] = useState(false);
  const [activePushBanners, setActivePushBanners] = useState<PushBannerItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const activeActor = useMemo(() => {
    if (currentRole === 'collaborateur') {
      return { name: 'Thomas Roux', role: 'Collaborateur' };
    }
    if (currentRole === 'client') {
      const c = state.clients.find((cl) => cl.id === portalClientId);
      return { name: c?.primaryContactName || 'Client domicilié', role: 'Client domicilié' };
    }
    return { name: 'Camille Moreau', role: 'Gérante' };
  }, [currentRole, portalClientId, state.clients]);

  const logAudit = useCallback(
    (
      action: string,
      category: AuditLogEntry['category'],
      target: string,
      details: string
    ) => {
      const entry: AuditLogEntry = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: "2 déc. 2026 · À l'instant",
        actorName: activeActor.name,
        actorRole: activeActor.role,
        action,
        category,
        target,
        details,
      };
      setState((prev) => ({
        ...prev,
        auditLogs: [entry, ...prev.auditLogs].slice(0, 80),
      }));
    },
    [activeActor]
  );

  const navigate = useCallback((nextPage: RoutePage, clientId?: string) => {
    if (clientId) setSelectedClientId(clientId);
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openClientDetail = useCallback((clientId: string) => {
    setSelectedClientId(clientId);
    setPage('client-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openSettingsTab = useCallback((tab: SettingsTab) => {
    setSettingsTab(tab);
    setPage('parametres');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setCurrentRole = useCallback(
    (role: UserRole) => {
      setCurrentRoleState(role);
      // Enforce collaborator restriction if currently on restricted settings tabs
      setSettingsTab((prev) =>
        role === 'collaborateur' && (prev === 'audit' || prev === 'equipe') ? 'cabinet' : prev
      );
      logAudit(
        `Changement de vue rôle → ${role === 'gerant' ? 'Gérant' : role === 'collaborateur' ? 'Collaborateur' : 'Espace client'}`,
        'Connexion',
        'Simulation des droits',
        'Vérification du cloisonnement par rôle (section 3)'
      );
    },
    [logAudit]
  );

  const syncRoleFromAuth = useCallback((role: UserRole, clientId?: string) => {
    setCurrentRoleState(role);
    if (clientId) setPortalClientId(clientId);
    setSettingsTab((prev) =>
      role === 'collaborateur' && (prev === 'audit' || prev === 'equipe') ? 'cabinet' : prev
    );
  }, []);

  // Register Service Worker
  useEffect(() => {
    let mounted = true;
    registerPushServiceWorker().then((reg) => {
      if (mounted && reg) setSwReady(true);
    });
    const onSwMessage = (event: MessageEvent) => {
      if (event.data?.type === 'GESTIO_NOTIFICATION_CLICK') {
        const { targetPage, targetClientId } = event.data;
        if (targetClientId) openClientDetail(targetClientId);
        else if (targetPage) navigate(targetPage as RoutePage);
      }
    };
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', onSwMessage);
    }
    return () => {
      mounted = false;
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', onSwMessage);
      }
    };
  }, [navigate, openClientDetail]);

  // Global Cmd+K / Ctrl+K listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pushToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const dismissPushBanner = useCallback((id: string) => {
    setActivePushBanners((prev) => prev.filter((b) => b.id !== id));
  }, []);

  const triggerPushNotification = useCallback(
    async (payload: TriggerPushPayload) => {
      const settings = state.pushSettings;
      if (!payload.force) {
        if (!settings.enabled) return;
        if (payload.category && !settings[payload.category]) return;
      }

      const id = `push-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const currentPerm = getBrowserPushPermission();
      setPushPermission(currentPerm);

      let deliveredToOS = false;
      if (settings.enabled && currentPerm === 'granted') {
        deliveredToOS = await showBrowserPushNotification({
          title: payload.title,
          body: payload.subtitle,
          tag: id,
          targetPage: payload.targetPage,
          targetClientId: payload.targetClientId,
          onClickFallback: () => {
            if (payload.targetClientId) openClientDetail(payload.targetClientId);
            else navigate(payload.targetPage);
          },
        });
      }

      if (settings.soundEnabled) {
        playNotificationChime();
      }

      const notifItem: NotificationItem = {
        id,
        title: payload.title,
        subtitle: payload.subtitle,
        time: "À l'instant",
        read: false,
        type: payload.type,
        targetPage: payload.targetPage,
        targetClientId: payload.targetClientId,
        deliveredViaPush: deliveredToOS,
      };

      setState((prev) => ({
        ...prev,
        notifications: [notifItem, ...prev.notifications].slice(0, 30),
      }));

      const banner: PushBannerItem = {
        id,
        title: payload.title,
        subtitle: payload.subtitle,
        type: payload.type,
        targetPage: payload.targetPage,
        targetClientId: payload.targetClientId,
        deliveredToOS,
        createdAt: "À l'instant",
      };
      setActivePushBanners((prev) => [banner, ...prev].slice(0, 3));
      window.setTimeout(() => {
        setActivePushBanners((prev) => prev.filter((b) => b.id !== id));
      }, 6500);
    },
    [state.pushSettings, navigate, openClientDetail]
  );

  const enablePushNotifications = useCallback(async () => {
    const perm = await requestBrowserPushPermission();
    setPushPermission(perm);

    if (perm === 'granted') {
      setState((prev) => ({
        ...prev,
        pushSettings: { ...prev.pushSettings, enabled: true },
      }));
      await showBrowserPushNotification({
        title: 'Notifications push activées sur Gestio',
        body: 'Alertes courrier, renouvellements, impayés et seuils de risque actifs en temps réel.',
        targetPage: 'dashboard',
      });
      if (state.pushSettings.soundEnabled) playNotificationChime();
      pushToast('Notifications push activées', 'Alertes bureau et navigateur autorisées.');
    } else if (perm === 'denied') {
      setState((prev) => ({
        ...prev,
        pushSettings: { ...prev.pushSettings, enabled: false },
      }));
      pushToast(
        'Autorisation refusée par le navigateur',
        'Réactivez les notifications depuis l’icône cadenas de la barre d’adresse.',
        'warning'
      );
    } else {
      setState((prev) => ({
        ...prev,
        pushSettings: { ...prev.pushSettings, enabled: true },
      }));
      pushToast(
        'Bannières push intégrées actives',
        'Acceptez la demande navigateur pour recevoir aussi les alertes OS.',
        'info'
      );
    }
  }, [pushToast, state.pushSettings.soundEnabled]);

  const disablePushNotifications = useCallback(() => {
    setState((prev) => ({
      ...prev,
      pushSettings: { ...prev.pushSettings, enabled: false },
    }));
    pushToast('Notifications push en pause', undefined, 'info');
  }, [pushToast]);

  const updatePushSettings = useCallback((patch: Partial<PushSettings>) => {
    setState((prev) => ({
      ...prev,
      pushSettings: { ...prev.pushSettings, ...patch },
    }));
  }, []);

  const sendTestPush = useCallback(
    async (preset: TestPushPreset, custom?: { title: string; subtitle: string }) => {
      if (custom && custom.title.trim()) {
        await triggerPushNotification({
          title: custom.title.trim(),
          subtitle: custom.subtitle.trim() || 'Notification push personnalisée Gestio.',
          type: 'dossier',
          targetPage: 'dashboard',
          force: true,
        });
        return;
      }

      const presets: Record<TestPushPreset, TriggerPushPayload> = {
        mail: {
          title: 'Nouveau recommandé enregistré · CRR-2026-0842',
          subtitle: 'Groupe Néo Bâtiment — DGFiP · Notification sécurisée prête (0 contenu sensible).',
          type: 'mail',
          targetPage: 'courrier',
          force: true,
        },
        risk: {
          title: 'Alerte Risque ROUGE (100/100) · SARL Duval',
          subtitle: 'Pièce expirée + rejet SEPA — validation humaine du gérant requise.',
          type: 'risk',
          targetPage: 'risque',
          force: true,
        },
        overdue: {
          title: 'Relance impayé · FAC-2026-0139',
          subtitle: 'SARL Duval Import-Export — 355,60 € (Rejet prélèvement SEPA).',
          type: 'alert',
          targetPage: 'paiements',
          force: true,
        },
        payment: {
          title: 'Prélèvement SEPA encaissé · + 245,00 €',
          subtitle: 'Groupe Néo Bâtiment · FAC-2026-0141 rapprochée automatiquement.',
          type: 'payment',
          targetPage: 'client-detail',
          targetClientId: 'cli-gn',
          force: true,
        },
        dossier: {
          title: 'Renouvellement J-7 · Atelier Lumière',
          subtitle: 'Contrat CTR-2025-0087 arrive à échéance le 9 déc. 2026.',
          type: 'dossier',
          targetPage: 'client-detail',
          targetClientId: 'cli-al',
          force: true,
        },
        task: {
          title: 'Rappel tâche prioritaire',
          subtitle: 'Valider CNI & statuts Studio Kairos avant activation (DOS-0412).',
          type: 'task',
          targetPage: 'taches',
          force: true,
        },
      };

      await triggerPushNotification(presets[preset]);
    },
    [triggerPushNotification]
  );

  // Active Risk Scale & Live Computed Risks for ALL clients
  const activeRiskScale = state.riskScales[0];

  const riskMap = useMemo(() => {
    const map: Record<string, ComputedClientRisk> = {};
    for (const c of state.clients) {
      map[c.id] = computeClientRisk(
        c,
        activeRiskScale,
        state.documents,
        state.invoices,
        state.retentionSettings
      );
    }
    return map;
  }, [state.clients, activeRiskScale, state.documents, state.invoices, state.retentionSettings]);

  const riskDistribution = useMemo(() => {
    const dist: Record<RiskLevel, number> = { vert: 0, jaune: 0, orange: 0, rouge: 0 };
    Object.values(riskMap).forEach((r) => {
      dist[r.level] += 1;
    });
    return dist;
  }, [riskMap]);

  const getClientRisk = useCallback(
    (clientId: string): ComputedClientRisk => {
      return (
        riskMap[clientId] || {
          score: 0,
          level: 'vert',
          scaleVersion: activeRiskScale.version,
          triggeredCriteria: [],
          manualAdjustment: 0,
        }
      );
    },
    [riskMap, activeRiskScale.version]
  );

  const metrics = useMemo(() => {
    const activeClientsCount =
      state.clients.filter((c) => c.status === 'Actif').length +
      BASELINE_OFFSETS.activeClientsOffset;
    const prospectClientsCount =
      state.clients.filter((c) => c.status === 'Prospect').length +
      BASELINE_OFFSETS.prospectClientsOffset;
    const inactiveClientsCount =
      state.clients.filter(
        (c) => c.status === 'Inactif' || c.status === 'Suspendu' || c.status === 'En préavis'
      ).length + BASELINE_OFFSETS.inactiveClientsOffset;
    const totalClientsCount = activeClientsCount + prospectClientsCount + inactiveClientsCount;

    const openDossiersCount = state.dossiers.filter((d) => d.status !== 'Clôturé').length;
    const overdueDossiersCount = state.dossiers.filter(
      (d) => d.status !== 'Clôturé' && d.isUrgent
    ).length;
    const overdueTasksCount = state.tasks.filter((t) => t.overdue && !t.completed).length;

    const pendingMailCount = state.mailItems.filter(
      (m) => m.status === 'Reçu' || m.status === 'En attente de retrait'
    ).length;
    const unassignedMailCount = state.mailItems.filter((m) => m.clientId === null).length;

    const renewalsDueCount = state.contracts.filter(
      (ctr) =>
        (ctr.status === 'Actif' || ctr.status === 'En préavis') &&
        ctr.daysUntilRenewal !== undefined &&
        ctr.daysUntilRenewal <= 60
    ).length;

    const expiredDocsCount = state.documents.filter(
      (d) => d.status === 'Expirée' || d.status === 'Refusée'
    ).length;

    const highRiskCount = riskDistribution.orange + riskDistribution.rouge;

    const unpaidInvoices = state.invoices.filter(
      (i) => i.status === 'En attente' || i.status === 'En retard'
    );
    const unpaidAmount = unpaidInvoices.reduce((acc, i) => acc + i.amount, 0);
    const unpaidInvoicesCount = unpaidInvoices.length;
    const totalInvoicesCount = state.invoices.length + BASELINE_OFFSETS.totalInvoicesCountOffset;

    return {
      activeClientsCount,
      prospectClientsCount,
      inactiveClientsCount,
      totalClientsCount,
      openDossiersCount,
      overdueDossiersCount,
      overdueTasksCount,
      pendingMailCount,
      unassignedMailCount,
      renewalsDueCount,
      expiredDocsCount,
      highRiskCount,
      unpaidAmount,
      unpaidInvoicesCount,
      totalInvoicesCount,
    };
  }, [
    state.clients,
    state.dossiers,
    state.tasks,
    state.mailItems,
    state.contracts,
    state.documents,
    state.invoices,
    riskDistribution,
  ]);

  /* ==================== MODULE 1: CLIENTS, CONTRATS & PIÈCES ==================== */
  const addClient: GestioContextValue['addClient'] = (payload) => {
    const palette = AVATAR_PALETTES[state.clients.length % AVATAR_PALETTES.length];
    const codeNumber = String(215 + state.clients.length).padStart(4, '0');
    const newClient: Client = {
      id: `cli-${Date.now()}`,
      code: `CLI-${codeNumber}`,
      name: payload.name,
      initials: getInitials(payload.name),
      avatarBg: palette.bg,
      avatarText: palette.text,
      type: payload.type,
      legalForm: payload.legalForm,
      city: payload.city || 'Paris',
      address: payload.address || '24 boulevard Haussmann, 75009 Paris (Domicilié)',
      forwardingAddress: payload.forwardingAddress || `${payload.city || 'Paris'}, France`,
      sector: payload.sector || 'Services aux entreprises',
      clientSince: 'décembre 2026',
      status: payload.status,
      primaryContactName: payload.primaryContactName || payload.email,
      primaryContactRole: payload.primaryContactRole || 'Contact principal',
      legalRepresentative: payload.legalRepresentative || payload.primaryContactName || payload.name,
      beneficialOwners: payload.beneficialOwners,
      email: payload.email,
      phone: payload.phone,
      siren: payload.siren,
      siret: payload.siret,
      tva: payload.tva,
      accountManagerId: 'camille',
      secondaryContacts: [],
      manualRiskCriteriaIds: [],
      manualRiskAdjustment: 0,
      openDossiersCount: 0,
      totalDossiersCount: 0,
      totalBilled: 0,
      totalCollected: 0,
      balanceDue: 0,
      unpaidInvoicesCount: 0,
    };
    const activity: ActivityItem = {
      id: `act-${Date.now()}`,
      clientId: newClient.id,
      type: 'contact',
      title: 'Fiche client créée',
      description: `${newClient.name} (${newClient.legalForm}) ouvert en statut ${newClient.status}.`,
      authorId: 'camille',
      dateLabel: "Aujourd'hui",
    };
    setState((prev) => ({
      ...prev,
      clients: [newClient, ...prev.clients],
      activities: [activity, ...prev.activities],
    }));
    logAudit(
      'Création fiche client',
      'Client',
      `${newClient.name} (${newClient.code})`,
      `Forme : ${newClient.legalForm} · Statut : ${newClient.status}`
    );
    pushToast('Client créé', `${newClient.name} (${newClient.code}) ajouté.`);
    return newClient;
  };

  const updateClient: GestioContextValue['updateClient'] = (clientId, patch) => {
    const existing = state.clients.find((c) => c.id === clientId);
    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) =>
        c.id === clientId
          ? {
              ...c,
              ...patch,
              initials: patch.name ? getInitials(patch.name) : c.initials,
            }
          : c
      ),
    }));
    logAudit(
      'Modification fiche client',
      'Client',
      existing?.name || clientId,
      `Champs mis à jour : ${Object.keys(patch).join(', ')}`
    );
    pushToast('Fiche client mise à jour');
  };

  const importClientsFromCsv: GestioContextValue['importClientsFromCsv'] = (rows) => {
    const newClients: Client[] = rows.map((row, idx) => {
      const palette = AVATAR_PALETTES[(state.clients.length + idx) % AVATAR_PALETTES.length];
      return {
        id: `cli-imp-${Date.now()}-${idx}`,
        code: `CLI-${String(230 + state.clients.length + idx).padStart(4, '0')}`,
        name: row.name,
        initials: getInitials(row.name),
        avatarBg: palette.bg,
        avatarText: palette.text,
        type: row.legalForm === 'Micro-entrepreneur' || row.legalForm === 'Association' ? 'Particulier' : 'Entreprise',
        legalForm: row.legalForm,
        city: row.city || 'Paris',
        address: '24 boulevard Haussmann, 75009 Paris (Domicilié)',
        forwardingAddress: `${row.city || 'Paris'}, France`,
        sector: 'Import CSV',
        clientSince: 'décembre 2026',
        status: 'Prospect',
        primaryContactName: row.email,
        primaryContactRole: 'Contact importé',
        legalRepresentative: row.name,
        beneficialOwners: [row.name],
        email: row.email,
        phone: '01 40 00 00 00',
        siren: row.siren,
        accountManagerId: 'camille',
        secondaryContacts: [],
        manualRiskCriteriaIds: [],
        manualRiskAdjustment: 0,
        openDossiersCount: 0,
        totalDossiersCount: 0,
        totalBilled: 0,
        totalCollected: 0,
        balanceDue: 0,
        unpaidInvoicesCount: 0,
      };
    });

    setState((prev) => ({
      ...prev,
      clients: [...newClients, ...prev.clients],
    }));
    logAudit(
      'Import initial clients CSV',
      'Client',
      `${newClients.length} clients importés`,
      'Reprise des données via fichier CSV (section 4.1)'
    );
    pushToast('Import CSV réussi', `${newClients.length} fiches clients importées.`);
    return newClients.length;
  };

  const addContract: GestioContextValue['addContract'] = (payload) => {
    if (
      payload.status === 'Actif' &&
      state.retentionSettings.requireValidatedDocsForContract
    ) {
      const check = areMandatoryDocsValidated(payload.clientId, state.documents);
      if (!check.valid) {
        pushToast(
          "Impossible d'activer ce contrat",
          `Validez d'abord les pièces manquantes du client : ${check.missingLabels.join(', ')}.`,
          'warning'
        );
        return false;
      }
    }

    const num = `CTR-2026-0${210 + state.contracts.length}`;
    const newContract: Contract = {
      id: `ctr-${Date.now()}`,
      number: num,
      clientId: payload.clientId,
      offerName: payload.offerName,
      startDate: payload.startDate,
      endDate: payload.endDate,
      durationMonths: payload.durationMonths,
      priceMonthly: payload.priceMonthly,
      periodicity: payload.periodicity,
      status: payload.status,
      specialConditions: payload.specialConditions,
      autoRenew: true,
      daysUntilRenewal: payload.durationMonths * 30,
    };

    const activity: ActivityItem = {
      id: `act-${Date.now()}`,
      clientId: payload.clientId,
      type: 'contrat',
      title: `Contrat ${num} créé (${payload.status})`,
      description: `${payload.offerName} — ${formatCurrency(payload.priceMonthly)} HT/mois (${payload.periodicity}).`,
      authorId: 'camille',
      dateLabel: "Aujourd'hui",
    };

    setState((prev) => ({
      ...prev,
      contracts: [newContract, ...prev.contracts],
      activities: [activity, ...prev.activities],
    }));
    logAudit('Création contrat domiciliation', 'Client', num, payload.offerName);
    pushToast('Contrat enregistré', `${num} (${payload.status})`);
    return true;
  };

  const updateContractStatus = (contractId: string, status: ContractStatus): boolean => {
    const ctr = state.contracts.find((c) => c.id === contractId);
    if (!ctr) return false;

    if (status === 'Actif' && state.retentionSettings.requireValidatedDocsForContract) {
      const check = areMandatoryDocsValidated(ctr.clientId, state.documents);
      if (!check.valid) {
        pushToast(
          "Impossible d'activer ce contrat",
          `Il reste des pièces à valider avant l'activation : ${check.missingLabels.join(', ')}.`,
          'warning'
        );
        return false;
      }
    }

    setState((prev) => ({
      ...prev,
      contracts: prev.contracts.map((c) => (c.id === contractId ? { ...c, status } : c)),
      clients: prev.clients.map((cl) =>
        cl.id === ctr.clientId
          ? {
              ...cl,
              status:
                status === 'Actif'
                  ? 'Actif'
                  : status === 'En préavis'
                    ? 'En préavis'
                    : status === 'Suspendu'
                      ? 'Suspendu'
                      : cl.status,
            }
          : cl
      ),
    }));
    logAudit(
      `Statut contrat → ${status}`,
      'Client',
      ctr.number,
      `Ancien statut : ${ctr.status}`
    );
    pushToast('Statut du contrat mis à jour', `${ctr.number} est désormais « ${status} ».`);
    return true;
  };

  const addDocument: GestioContextValue['addDocument'] = (
    clientId,
    name,
    docType,
    expiresAt,
    required = true
  ) => {
    const client = state.clients.find((c) => c.id === clientId);
    const newDoc: ClientDocument = {
      id: `doc-${Date.now()}`,
      clientId,
      name,
      docType,
      status: 'Reçue',
      size: '1,2 Mo',
      uploadedAt: '2 déc. 2026',
      expiresAt: expiresAt || undefined,
      uploadedBy: activeActor.name,
      required,
    };
    const activity: ActivityItem = {
      id: `act-${Date.now()}`,
      clientId,
      type: 'document',
      title: `Pièce déposée (${docType})`,
      description: `${name} — statut « Reçue » en attente de validation.`,
      authorId: 'camille',
      dateLabel: "Aujourd'hui",
    };
    setState((prev) => ({
      ...prev,
      documents: [newDoc, ...prev.documents],
      activities: [activity, ...prev.activities],
    }));
    logAudit('Dépôt pièce justificative', 'Pièce sensible', name, `Client : ${client?.name}`);
    void triggerPushNotification({
      title: `Pièce déposée · ${docType}`,
      subtitle: `${client?.name ?? 'Client'} — ${name} (à valider)`,
      type: 'dossier',
      targetPage: 'client-detail',
      targetClientId: clientId,
      category: 'clientPortalUpdates',
    });
  };

  const updateDocumentStatus = (
    docId: string,
    status: DocumentStatus,
    rejectionReason?: string
  ) => {
    const doc = state.documents.find((d) => d.id === docId);
    if (!doc) return;
    const client = state.clients.find((c) => c.id === doc.clientId);
    const prevRisk = getClientRisk(doc.clientId);

    const nextDocs = state.documents.map((d) =>
      d.id === docId ? { ...d, status, rejectionReason } : d
    );
    const nextRisk = client
      ? computeClientRisk(
          client,
          activeRiskScale,
          nextDocs,
          state.invoices,
          state.retentionSettings
        )
      : prevRisk;

    const riskChanged = nextRisk.score !== prevRisk.score;
    const historyEntry: RiskHistoryEntry | null = riskChanged
      ? {
          id: `rh-${Date.now()}`,
          clientId: doc.clientId,
          dateLabel: '2 déc. 2026',
          previousScore: prevRisk.score,
          newScore: nextRisk.score,
          scaleVersion: activeRiskScale.version,
          trigger: `Pièce ${doc.docType} passée en « ${status} »`,
          authorName: activeActor.name,
        }
      : null;

    setState((prev) => ({
      ...prev,
      documents: nextDocs,
      riskHistory: historyEntry ? [historyEntry, ...prev.riskHistory] : prev.riskHistory,
    }));

    logAudit(
      `Pièce justificative → ${status}`,
      'Pièce sensible',
      `${doc.name} (${client?.name})`,
      rejectionReason || 'Contrôle conformité KYC'
    );

    if (riskChanged && (nextRisk.level === 'orange' || nextRisk.level === 'rouge')) {
      void triggerPushNotification({
        title: `Changement risque (${nextRisk.level.toUpperCase()} · ${nextRisk.score}/100)`,
        subtitle: `${client?.name} — ${doc.docType} passée en ${status}`,
        type: 'risk',
        targetPage: 'client-detail',
        targetClientId: doc.clientId,
        category: 'riskAlerts',
      });
    } else {
      pushToast(`Pièce ${status.toLowerCase()}`, `${doc.docType} · score risque recalculé (${nextRisk.score}/100).`);
    }
  };

  /* ==================== MODULE 2: DOSSIERS & TÂCHES ==================== */
  const addDossier: GestioContextValue['addDossier'] = (payload) => {
    const template =
      state.dossierTemplates.find((t) => t.category === payload.category) ||
      state.dossierTemplates[0];
    const nextNum = 413 + state.dossiers.length;
    const newDossier: Dossier = {
      id: `dos-${Date.now()}`,
      code: `DOS-0${nextNum}`,
      clientId: payload.clientId,
      title: payload.title,
      category: payload.category,
      status: payload.status,
      dueLabel: payload.dueLabel || 'Échéance 20 déc. 2026',
      steps: template.steps.map((s, idx) => ({
        id: `st-${Date.now()}-${idx}`,
        label: s.label,
        completed: idx === 0,
        requiresValidatedDocs: s.requiresValidatedDocs,
      })),
      amount: payload.amount,
      ownerId: payload.ownerId,
      description: payload.description || `Créé depuis le modèle « ${template.name} ».`,
      createdAt: '2 déc. 2026',
      remindersSent: [],
      activityLog: [
        {
          id: `da-${Date.now()}`,
          dateLabel: "Aujourd'hui",
          author: activeActor.name,
          text: `Dossier ouvert à partir du modèle « ${template.name} ».`,
        },
      ],
    };
    const client = state.clients.find((c) => c.id === payload.clientId);
    setState((prev) => ({
      ...prev,
      dossiers: [newDossier, ...prev.dossiers],
      clients: prev.clients.map((c) =>
        c.id === payload.clientId
          ? {
              ...c,
              openDossiersCount: c.openDossiersCount + 1,
              totalDossiersCount: c.totalDossiersCount + 1,
            }
          : c
      ),
    }));
    void triggerPushNotification({
      title: `Nouveau dossier · ${newDossier.code}`,
      subtitle: `${client?.name ?? 'Client'} — ${newDossier.title}`,
      type: 'dossier',
      targetPage: 'dossiers',
      category: 'dossierUpdates',
    });
    return newDossier;
  };

  const updateDossierStatus = (dossierId: string, status: DossierStatus) => {
    const target = state.dossiers.find((d) => d.id === dossierId);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      dossiers: prev.dossiers.map((d) =>
        d.id === dossierId
          ? {
              ...d,
              status,
              dueLabel: status === 'Clôturé' ? 'Clôturé le 2 déc. 2026' : d.dueLabel,
              activityLog: [
                {
                  id: `da-${Date.now()}`,
                  dateLabel: "Aujourd'hui",
                  author: activeActor.name,
                  text: `Statut changé : ${d.status} → ${status}.`,
                },
                ...d.activityLog,
              ],
            }
          : d
      ),
    }));
    pushToast('Statut du dossier mis à jour', `${target.code} → ${status}`);
  };

  const toggleDossierStep = (dossierId: string, stepId: string): boolean => {
    const dossier = state.dossiers.find((d) => d.id === dossierId);
    if (!dossier) return false;
    const step = dossier.steps.find((s) => s.id === stepId);
    if (!step) return false;

    // Enforce section 4.2 prerequisite lock!
    if (
      !step.completed &&
      step.requiresValidatedDocs &&
      state.retentionSettings.requireValidatedDocsForContract
    ) {
      const check = areMandatoryDocsValidated(dossier.clientId, state.documents);
      if (!check.valid) {
        pushToast(
          'Étape bloquée pour le moment',
          `Validez d'abord les pièces du client (${check.missingLabels.join(', ')}) pour débloquer « ${step.label} ».`,
          'warning'
        );
        return false;
      }
    }

    setState((prev) => ({
      ...prev,
      dossiers: prev.dossiers.map((d) => {
        if (d.id !== dossierId) return d;
        const nextSteps = d.steps.map((s) =>
          s.id === stepId ? { ...s, completed: !s.completed } : s
        );
        const allDone = nextSteps.every((s) => s.completed);
        return {
          ...d,
          steps: nextSteps,
          status: allDone ? 'Clôturé' : d.status === 'Clôturé' ? 'En cours' : d.status,
          activityLog: [
            {
              id: `da-${Date.now()}`,
              dateLabel: "Aujourd'hui",
              author: activeActor.name,
              text: `Étape « ${step.label} » ${!step.completed ? 'validée' : 'rouverte'}.`,
            },
            ...d.activityLog,
          ],
        };
      }),
    }));
    return true;
  };

  const sendDossierReminder = (dossierId: string, templateId: string) => {
    const dossier = state.dossiers.find((d) => d.id === dossierId);
    const tpl = state.reminderTemplates.find((t) => t.id === templateId);
    if (!dossier || !tpl) return;
    const client = state.clients.find((c) => c.id === dossier.clientId);

    setState((prev) => ({
      ...prev,
      dossiers: prev.dossiers.map((d) =>
        d.id === dossierId
          ? {
              ...d,
              remindersSent: [
                {
                  id: `rs-${Date.now()}`,
                  date: "2 déc. 2026 · À l'instant",
                  templateName: tpl.name,
                  channel: 'E-mail',
                },
                ...d.remindersSent,
              ],
              activityLog: [
                {
                  id: `da-${Date.now()}`,
                  dateLabel: "Aujourd'hui",
                  author: activeActor.name,
                  text: `Relance envoyée : « ${tpl.name} » (${client?.email}).`,
                },
                ...d.activityLog,
              ],
            }
          : d
      ),
    }));
    pushToast('Relance e-mail envoyée et tracée', `${tpl.name} → ${client?.name}`);
  };

  const updateDossierTemplateSteps: GestioContextValue['updateDossierTemplateSteps'] = (
    templateId,
    steps
  ) => {
    setState((prev) => ({
      ...prev,
      dossierTemplates: prev.dossierTemplates.map((t) =>
        t.id === templateId ? { ...t, steps } : t
      ),
    }));
    pushToast('Modèle de dossier mis à jour');
  };

  const updateReminderTemplate: GestioContextValue['updateReminderTemplate'] = (
    templateId,
    patch
  ) => {
    setState((prev) => ({
      ...prev,
      reminderTemplates: prev.reminderTemplates.map((t) =>
        t.id === templateId ? { ...t, ...patch } : t
      ),
    }));
    pushToast('Modèle de relance enregistré');
  };

  const toggleTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
    }));
  };

  const addTask: GestioContextValue['addTask'] = (payload) => {
    const newTask: TaskItem = {
      id: `tsk-${Date.now()}`,
      title: payload.title,
      timeLabel: payload.timeLabel || '15:00',
      dueDateLabel: payload.dueDateLabel || "Aujourd'hui",
      overdue: false,
      refLabel: payload.refLabel || 'Bureau',
      clientId: payload.clientId,
      dossierId: payload.dossierId,
      priority: payload.priority,
      completed: false,
      isToday: payload.isToday ?? true,
      assigneeId: payload.assigneeId || 'camille',
      comments: [],
    };
    setState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
    if (payload.priority === 'Haute') {
      void triggerPushNotification({
        title: `Nouvelle tâche prioritaire (${newTask.timeLabel})`,
        subtitle: `${newTask.title} · ${newTask.refLabel}`,
        type: 'task',
        targetPage: 'taches',
        category: 'overdueAlerts',
      });
    } else {
      pushToast('Tâche ajoutée', newTask.title);
    }
  };

  const addTaskComment = (taskId: string, content: string) => {
    if (!content.trim()) return;
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              comments: [
                ...t.comments,
                {
                  id: `tc-${Date.now()}`,
                  authorId: currentRole === 'collaborateur' ? 'thomas' : 'camille',
                  content: content.trim(),
                  dateLabel: "À l'instant",
                },
              ],
            }
          : t
      ),
    }));
  };

  const deleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    pushToast('Tâche supprimée', undefined, 'info');
  };

  /* ==================== MODULE 3: COURRIER ==================== */
  const addMailItem: GestioContextValue['addMailItem'] = (payload) => {
    const nextNum = 843 + state.mailItems.length;
    const ref = `CRR-2026-0${nextNum}`;
    const client = payload.clientId
      ? state.clients.find((c) => c.id === payload.clientId)
      : undefined;

    // Business rule L103: Mail can only attach to a client with an Actif or En préavis contract!
    const hasEligibleContract = client
      ? state.contracts.some(
          (ctr) =>
            ctr.clientId === client.id &&
            (ctr.status === 'Actif' || ctr.status === 'En préavis')
        )
      : false;

    const isSuspended = client?.status === 'Suspendu';
    const assignedClientId = client && hasEligibleContract ? client.id : null;

    const newItem: MailItem = {
      id: `mail-${Date.now()}`,
      reference: ref,
      clientId: assignedClientId,
      unassignedRecipient: !assignedClientId
        ? payload.unassignedRecipient ||
          (client ? `${client.name} (aucun contrat actif/en préavis)` : 'Destinataire non identifié')
        : undefined,
      sender: payload.sender,
      type: payload.type,
      receivedDate: "Aujourd'hui",
      receivedTime: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      status: assignedClientId && payload.autoNotify ? 'Notifié' : 'Reçu',
      envelopeScan: payload.envelopeScan || `Scan_Enveloppe_${ref}.jpg`,
      contentScan: payload.contentScan,
      clientNotifiedAt:
        assignedClientId && payload.autoNotify ? "Aujourd'hui · À l'instant" : undefined,
      trackingNumber: payload.trackingNumber || undefined,
      noticeDate: payload.type === 'Recommandé' ? '2 déc. 2026' : undefined,
      retentionDeadline:
        payload.type === 'Recommandé' ? payload.retentionDeadline || '17 déc. 2026 (15 j)' : undefined,
      blockedByUnpaid: isSuspended && state.retentionSettings.blockForwardingOnUnpaid,
    };

    const act: ActivityItem | null = assignedClientId
      ? {
          id: `act-${Date.now()}`,
          clientId: assignedClientId,
          type: 'courrier',
          title: `${payload.type} enregistré (${ref})`,
          description: `Expéditeur : ${payload.sender}${payload.autoNotify ? ' · Client notifié sans contenu confidentiel' : ''}.`,
          authorId: 'lea',
          dateLabel: "Aujourd'hui",
        }
      : null;

    setState((prev) => ({
      ...prev,
      mailItems: [newItem, ...prev.mailItems],
      activities: act ? [act, ...prev.activities] : prev.activities,
    }));

    logAudit(
      `Enregistrement courrier (${payload.type})`,
      'Courrier',
      `${ref} — ${assignedClientId ? client?.name : 'File non attribuée'}`,
      `Expéditeur : ${payload.sender}`
    );

    if (!assignedClientId && client) {
      pushToast(
        'Courrier mis en attente de vérification',
        `${client.name} n'a pas encore de contrat actif. Retrouvez ce courrier dans « À attribuer ».`,
        'warning'
      );
    } else {
      void triggerPushNotification({
        title: `${payload.type} enregistré · ${ref}`,
        subtitle: assignedClientId
          ? `${client?.name} (${payload.sender})${payload.autoNotify ? ' — e-mail sécurisé envoyé' : ''}`
          : `Placé en file non attribuée (${payload.sender})`,
        type: 'mail',
        targetPage: 'courrier',
        category: 'mailAlerts',
      });
    }

    return newItem;
  };

  const notifyClientForMail = (mailId: string) => {
    const item = state.mailItems.find((m) => m.id === mailId);
    if (!item || !item.clientId) return;
    const client = state.clients.find((c) => c.id === item.clientId);
    setState((prev) => ({
      ...prev,
      mailItems: prev.mailItems.map((m) =>
        m.id === mailId
          ? {
              ...m,
              status: m.status === 'Reçu' ? 'Notifié' : m.status,
              clientNotifiedAt: "2 déc. 2026 · À l'instant",
            }
          : m
      ),
    }));
    pushToast(
      'Notification sécurisée envoyée au client',
      `E-mail envoyé à ${client?.email} avec lien vers l’espace client (aucun contenu confidentiel dans le corps).`
    );
  };

  const updateMailStatus = (mailId: string, status: MailStatus) => {
    setState((prev) => ({
      ...prev,
      mailItems: prev.mailItems.map((m) => (m.id === mailId ? { ...m, status } : m)),
    }));
    pushToast('Statut courrier mis à jour', `Passé en « ${status} ».`);
  };

  const setMailActionChoice = (mailId: string, choice: MailActionChoice) => {
    const nextStatus: MailStatus =
      choice === 'Retrait sur place'
        ? 'En attente de retrait'
        : choice === 'Scan numérique'
          ? 'Notifié'
          : 'Notifié';
    setState((prev) => ({
      ...prev,
      mailItems: prev.mailItems.map((m) =>
        m.id === mailId
          ? {
              ...m,
              actionChoice: choice,
              status: m.status === 'Reçu' || m.status === 'Notifié' ? nextStatus : m.status,
              contentScan:
                choice === 'Scan numérique' && !m.contentScan
                  ? `Scan_Contenu_${m.reference}.pdf`
                  : m.contentScan,
            }
          : m
      ),
    }));
    pushToast('Option courrier enregistrée', choice);
  };

  const recordMailPickup = (mailId: string, pickupBy: string) => {
    const item = state.mailItems.find((m) => m.id === mailId);
    if (!item) return;
    setState((prev) => ({
      ...prev,
      mailItems: prev.mailItems.map((m) =>
        m.id === mailId
          ? {
              ...m,
              status: 'Retiré',
              pickupDate: "2 déc. 2026 · À l'instant",
              pickupBy: pickupBy.trim() || 'Représentant légal',
              pickupConfirmed: true,
            }
          : m
      ),
    }));
    logAudit(
      'Preuve de retrait enregistrée',
      'Courrier',
      item.reference,
      `Retiré par : ${pickupBy}`
    );
    pushToast('Preuve de retrait enregistrée', `${item.reference} remis à ${pickupBy}.`);
  };

  const requestMailForwarding = (
    mailId: string,
    mode: 'Courrier simple' | 'Lettre suivie' | 'Chronopost',
    cost: number,
    rebill: boolean
  ): boolean => {
    const item = state.mailItems.find((m) => m.id === mailId);
    if (!item || !item.clientId) return false;
    const client = state.clients.find((c) => c.id === item.clientId);

    // Business rule L104: Block forwarding if suspended for unpaid!
    if (client?.status === 'Suspendu' && state.retentionSettings.blockForwardingOnUnpaid) {
      pushToast(
        'Envoi postal bloqué pour ce client',
        `Des factures sont encore impayées pour ${client.name}. Régularisez le paiement ou ajustez la règle dans Réglages.`,
        'warning'
      );
      return false;
    }

    setState((prev) => ({
      ...prev,
      mailItems: prev.mailItems.map((m) =>
        m.id === mailId
          ? {
              ...m,
              status: 'Réexpédié',
              actionChoice: 'Réexpédition',
              forwardingAddress: client?.forwardingAddress,
              forwardingMode: mode,
              forwardingCost: cost,
              rebilled: rebill,
            }
          : m
      ),
    }));

    if (rebill && cost > 0) {
      const ttc = Math.round(cost * 1.2 * 100) / 100;
      addInvoice({
        clientId: item.clientId,
        amount: ttc,
        dueDate: '31 déc. 2026',
        status: 'En attente',
        label: `Réexpédition ${item.reference} (${mode})`,
      });
    } else {
      pushToast('Réexpédition enregistrée', `${item.reference} via ${mode} → ${client?.forwardingAddress}`);
    }
    return true;
  };

  const assignUnassignedMail = (mailId: string, clientId: string): boolean => {
    const client = state.clients.find((c) => c.id === clientId);
    const hasContract = state.contracts.some(
      (ctr) => ctr.clientId === clientId && (ctr.status === 'Actif' || ctr.status === 'En préavis')
    );
    if (!client || !hasContract) {
      pushToast(
        'Attribution refusée',
        'Ce client ne dispose pas d’un contrat Actif ou En préavis.',
        'warning'
      );
      return false;
    }
    setState((prev) => ({
      ...prev,
      mailItems: prev.mailItems.map((m) =>
        m.id === mailId
          ? { ...m, clientId, unassignedRecipient: undefined, status: 'Reçu' }
          : m
      ),
    }));
    pushToast('Courrier attribué', `Rattaché à ${client.name}.`);
    return true;
  };

  /* ==================== MODULE 4: FACTURATION & PAIEMENTS ==================== */
  const markInvoicePaid = (invoiceId: string, method: PaymentMethod = 'Virement SEPA') => {
    const inv = state.invoices.find((i) => i.id === invoiceId);
    if (!inv || inv.status === 'Payée' || inv.isCreditNote) return;
    const client = state.clients.find((c) => c.id === inv.clientId);

    const newPayment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      reference: `${method.startsWith('Stripe') ? 'STR' : 'SEPA'}-2026-${Math.floor(1100 + Math.random() * 800)}`,
      invoiceNumber: inv.number,
      clientId: inv.clientId,
      amount: inv.amount,
      date: '2 déc. 2026',
      method,
      status: 'Confirmé',
    };

    const nextInvoices = state.invoices.map((i) =>
      i.id === invoiceId
        ? { ...i, status: 'Payée' as InvoiceStatus, paymentMethod: method, paidDate: '2 déc. 2026' }
        : i
    );

    const prevRisk = getClientRisk(inv.clientId);
    const nextRisk = client
      ? computeClientRisk(
          client,
          activeRiskScale,
          state.documents,
          nextInvoices,
          state.retentionSettings
        )
      : prevRisk;

    const riskHistoryEntry: RiskHistoryEntry | null =
      nextRisk.score !== prevRisk.score
        ? {
            id: `rh-${Date.now()}`,
            clientId: inv.clientId,
            dateLabel: '2 déc. 2026',
            previousScore: prevRisk.score,
            newScore: nextRisk.score,
            scaleVersion: activeRiskScale.version,
            trigger: `Régularisation facture ${inv.number}`,
            authorName: 'Système (Recalcul auto)',
          }
        : null;

    setState((prev) => ({
      ...prev,
      invoices: nextInvoices,
      payments: [newPayment, ...prev.payments],
      riskHistory: riskHistoryEntry ? [riskHistoryEntry, ...prev.riskHistory] : prev.riskHistory,
      clients: prev.clients.map((c) =>
        c.id === inv.clientId
          ? {
              ...c,
              totalCollected: c.totalCollected + inv.amount,
              balanceDue: Math.max(0, c.balanceDue - inv.amount),
              unpaidInvoicesCount: Math.max(0, c.unpaidInvoicesCount - 1),
            }
          : c
      ),
    }));

    logAudit(
      'Encaissement facture',
      'Facturation',
      `${inv.number} (${client?.name})`,
      `${formatCurrency(inv.amount)} via ${method}`
    );

    void triggerPushNotification({
      title: `Paiement encaissé · ${formatCurrency(inv.amount)}`,
      subtitle: `${client?.name ?? 'Client'} · ${inv.number} (${method})`,
      type: 'payment',
      targetPage: 'paiements',
      category: 'paymentReceived',
    });
  };

  const addInvoice: GestioContextValue['addInvoice'] = (payload) => {
    const num = 143 + state.invoices.length - INITIAL_INVOICES.length;
    const invNumber = `FAC-2026-0${num}`;
    const client = state.clients.find((c) => c.id === payload.clientId);
    const ht = Math.round((payload.amount / 1.2) * 100) / 100;
    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      number: invNumber,
      clientId: payload.clientId,
      contractNumber: payload.contractNumber,
      dossierCode: payload.dossierCode,
      amount: payload.amount,
      issuedDate: '2 déc. 2026',
      dueDate: payload.dueDate || '31 déc. 2026',
      status: payload.status,
      reminderLevel: 0,
      paymentMethod: payload.status === 'Payée' ? 'Virement SEPA' : undefined,
      paidDate: payload.status === 'Payée' ? '2 déc. 2026' : undefined,
      lines: [
        {
          label: payload.label || 'Abonnement domiciliation & services courrier',
          quantity: 1,
          unitPriceHT: ht,
          vatRate: 20,
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      invoices: [newInvoice, ...prev.invoices],
      clients: prev.clients.map((c) =>
        c.id === payload.clientId
          ? {
              ...c,
              totalBilled: c.totalBilled + payload.amount,
              totalCollected:
                payload.status === 'Payée' ? c.totalCollected + payload.amount : c.totalCollected,
              balanceDue:
                payload.status !== 'Payée' ? c.balanceDue + payload.amount : c.balanceDue,
              unpaidInvoicesCount:
                payload.status !== 'Payée' ? c.unpaidInvoicesCount + 1 : c.unpaidInvoicesCount,
            }
          : c
      ),
    }));

    logAudit('Émission facture', 'Facturation', invNumber, `${client?.name} · ${formatCurrency(payload.amount)}`);
    pushToast('Facture émise', `${invNumber} (${formatCurrency(payload.amount)})`);
  };

  const createCreditNote = (invoiceId: string, reason: string) => {
    const orig = state.invoices.find((i) => i.id === invoiceId);
    if (!orig || orig.isCreditNote) return;
    const creditCount = state.invoices.filter((i) => i.isCreditNote).length + 1;
    const avoNumber = `AVO-2026-000${creditCount}`;
    const creditNote: Invoice = {
      id: `avo-${Date.now()}`,
      number: avoNumber,
      clientId: orig.clientId,
      contractNumber: orig.contractNumber,
      amount: -Math.abs(orig.amount),
      issuedDate: '2 déc. 2026',
      dueDate: '2 déc. 2026',
      status: 'Avoir',
      isCreditNote: true,
      creditForInvoiceNumber: orig.number,
      lines: [
        {
          label: `Avoir d’annulation / correction sur ${orig.number} — ${reason}`,
          quantity: 1,
          unitPriceHT: -Math.round((orig.amount / 1.2) * 100) / 100,
          vatRate: 20,
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      invoices: [creditNote, ...prev.invoices],
      clients: prev.clients.map((c) =>
        c.id === orig.clientId
          ? {
              ...c,
              totalBilled: Math.max(0, c.totalBilled - orig.amount),
              balanceDue:
                orig.status !== 'Payée' ? Math.max(0, c.balanceDue - orig.amount) : c.balanceDue,
            }
          : c
      ),
    }));
    logAudit(
      'Émission d’un avoir (numérotation continue)',
      'Facturation',
      `${avoNumber} pour ${orig.number}`,
      `Motif : ${reason}`
    );
    pushToast('Avoir émis', `${avoNumber} créé sans supprimer ${orig.number} (conformité légale).`);
  };

  const sendInvoiceReminder = (invoiceId: string) => {
    const inv = state.invoices.find((i) => i.id === invoiceId);
    if (!inv) return;
    const client = state.clients.find((c) => c.id === inv.clientId);
    const nextLevel = Math.min(3, (inv.reminderLevel || 0) + 1) as 1 | 2 | 3;
    const levelLabel =
      nextLevel === 1
        ? 'Niveau 1 · Rappel amiable'
        : nextLevel === 2
          ? 'Niveau 2 · Relance ferme'
          : 'Niveau 3 · Mise en demeure amiable';

    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((i) =>
        i.id === invoiceId ? { ...i, reminderLevel: nextLevel } : i
      ),
    }));

    void triggerPushNotification({
      title: `Relance graduée (${levelLabel})`,
      subtitle: `${inv.number} · ${client?.name ?? 'Client'} (${formatCurrency(inv.amount)})`,
      type: 'alert',
      targetPage: 'paiements',
      category: 'overdueAlerts',
    });
  };

  const generateRecurringInvoices = (): number => {
    const activeSubs = state.subscriptions.filter((s) => s.status === 'Actif');
    const created: Invoice[] = [];
    let counter = 143 + state.invoices.length - INITIAL_INVOICES.length;

    for (const sub of activeSubs) {
      counter += 1;
      const isCompensated = (sub.compensationMonthsRemaining || 0) > 0;
      const netHT = isCompensated ? 0 : sub.amountHT;
      const ttc = Math.round(netHT * 1.2 * 100) / 100;
      const lines = [
        {
          label: `${sub.planName} (${sub.periodicity})`,
          quantity: 1,
          unitPriceHT: sub.amountHT,
          vatRate: 20,
        },
      ];
      if (isCompensated) {
        lines.push({
          label: 'Compensation — Mois de domiciliation offert (section 9.2)',
          quantity: 1,
          unitPriceHT: -sub.amountHT,
          vatRate: 20,
        });
      }

      created.push({
        id: `inv-rec-${Date.now()}-${counter}`,
        number: `FAC-2026-0${counter}`,
        clientId: sub.clientId,
        contractNumber: sub.contractNumber,
        amount: ttc,
        issuedDate: '2 déc. 2026',
        dueDate: '2 janv. 2027',
        status: isCompensated ? 'Payée' : 'En attente',
        paymentMethod: isCompensated ? 'Virement SEPA' : undefined,
        paidDate: isCompensated ? '2 déc. 2026' : undefined,
        reminderLevel: 0,
        lines,
      });
    }

    setState((prev) => ({
      ...prev,
      invoices: [...created, ...prev.invoices],
      subscriptions: prev.subscriptions.map((s) =>
        s.status === 'Actif' && (s.compensationMonthsRemaining || 0) > 0
          ? { ...s, compensationMonthsRemaining: (s.compensationMonthsRemaining || 1) - 1 }
          : s
      ),
    }));

    logAudit(
      'Facturation récurrente générée',
      'Facturation',
      `${created.length} factures créées`,
      'Génération automatique du cycle abonnements (incluant lignes de compensation)'
    );
    pushToast(
      'Facturation récurrente générée',
      `${created.length} factures créées et envoyées automatiquement.`
    );
    return created.length;
  };

  const addServiceCatalogItem: GestioContextValue['addServiceCatalogItem'] = (item) => {
    setState((prev) => ({
      ...prev,
      catalog: [{ ...item, id: `srv-${Date.now()}` }, ...prev.catalog],
    }));
    pushToast('Prestation ajoutée au catalogue', item.name);
  };

  /* ==================== MODULE 5: SUIVI DU RISQUE ==================== */
  const toggleClientRiskCriterion = (clientId: string, criterionId: string) => {
    const client = state.clients.find((c) => c.id === clientId);
    const crit = activeRiskScale.criteria.find((cr) => cr.id === criterionId);
    if (!client || !crit) return;

    const prevRisk = getClientRisk(clientId);
    const hasIt = client.manualRiskCriteriaIds.includes(criterionId);
    const nextIds = hasIt
      ? client.manualRiskCriteriaIds.filter((id) => id !== criterionId)
      : [...client.manualRiskCriteriaIds, criterionId];

    const updatedClient = { ...client, manualRiskCriteriaIds: nextIds };
    const nextRisk = computeClientRisk(
      updatedClient,
      activeRiskScale,
      state.documents,
      state.invoices,
      state.retentionSettings
    );

    const hist: RiskHistoryEntry = {
      id: `rh-${Date.now()}`,
      clientId,
      dateLabel: '2 déc. 2026',
      previousScore: prevRisk.score,
      newScore: nextRisk.score,
      scaleVersion: activeRiskScale.version,
      trigger: `${hasIt ? 'Retrait' : 'Ajout'} critère : ${crit.label}`,
      authorName: activeActor.name,
    };

    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => (c.id === clientId ? updatedClient : c)),
      riskHistory: [hist, ...prev.riskHistory],
    }));

    if (
      (nextRisk.level === 'orange' || nextRisk.level === 'rouge') &&
      nextRisk.level !== prevRisk.level
    ) {
      void triggerPushNotification({
        title: `Passage en risque ${nextRisk.level.toUpperCase()} (${nextRisk.score}/100)`,
        subtitle: `${client.name} — ${crit.label}`,
        type: 'risk',
        targetPage: 'client-detail',
        targetClientId: clientId,
        category: 'riskAlerts',
      });
    }
  };

  const adjustClientRiskManual = (clientId: string, adjustment: number, reason: string) => {
    const client = state.clients.find((c) => c.id === clientId);
    if (!client || !reason.trim()) return;
    const prevRisk = getClientRisk(clientId);
    const updatedClient = {
      ...client,
      manualRiskAdjustment: adjustment,
      manualRiskReason: reason.trim(),
    };
    const nextRisk = computeClientRisk(
      updatedClient,
      activeRiskScale,
      state.documents,
      state.invoices,
      state.retentionSettings
    );

    const hist: RiskHistoryEntry = {
      id: `rh-${Date.now()}`,
      clientId,
      dateLabel: '2 déc. 2026',
      previousScore: prevRisk.score,
      newScore: nextRisk.score,
      scaleVersion: activeRiskScale.version,
      trigger: `Ajustement manuel (${adjustment >= 0 ? `+${adjustment}` : adjustment} pts)`,
      reason: reason.trim(),
      authorName: activeActor.name,
    };

    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => (c.id === clientId ? updatedClient : c)),
      riskHistory: [hist, ...prev.riskHistory],
    }));

    logAudit(
      `Ajustement manuel risque (${adjustment >= 0 ? `+${adjustment}` : adjustment} pts)`,
      'Risque',
      client.name,
      `Motif : ${reason.trim()} · Nouveau score : ${nextRisk.score}/100`
    );

    if (nextRisk.level === 'orange' || nextRisk.level === 'rouge') {
      void triggerPushNotification({
        title: `Score risque ajusté · ${nextRisk.score}/100 (${nextRisk.level.toUpperCase()})`,
        subtitle: `${client.name} — ${reason.trim()}`,
        type: 'risk',
        targetPage: 'client-detail',
        targetClientId: clientId,
        category: 'riskAlerts',
      });
    } else {
      pushToast('Score ajusté et tracé', `Nouveau score : ${nextRisk.score}/100.`);
    }
  };

  const addVigilanceDecision = (
    clientId: string,
    decision: VigilanceDecision,
    content: string
  ) => {
    if (!content.trim()) return;
    const client = state.clients.find((c) => c.id === clientId);
    const newNote: ClientNote = {
      id: `note-vig-${Date.now()}`,
      clientId,
      content: content.trim(),
      authorId: 'camille',
      dateLabel: '2 déc. 2026',
      pinned: true,
      isVigilance: true,
      decision,
    };
    const act: ActivityItem = {
      id: `act-${Date.now()}`,
      clientId,
      type: 'risque',
      title: `Décision de vigilance : ${decision}`,
      description: content.trim(),
      authorId: 'camille',
      dateLabel: "Aujourd'hui",
    };
    setState((prev) => ({
      ...prev,
      notes: [newNote, ...prev.notes],
      activities: [act, ...prev.activities],
    }));
    logAudit(
      `Décision de vigilance (${decision})`,
      'Risque',
      client?.name || clientId,
      content.trim()
    );
    pushToast('Décision de vigilance enregistrée', `${decision} — ${client?.name}`);
  };

  const recalculateAllRisks = () => {
    logAudit(
      'Recalcul global des scores de risque',
      'Risque',
      `${state.clients.length} clients évalués`,
      `Barème utilisé : ${activeRiskScale.version}`
    );
    pushToast(
      'Recalcul global terminé',
      `${state.clients.length} fiches réévaluées selon le barème ${activeRiskScale.version}.`
    );
  };

  const saveNewRiskScaleVersion = (
    thresholds: RiskScaleVersion['thresholds'],
    criteria: RiskCriterion[]
  ) => {
    const currentNum = Number(activeRiskScale.version.replace('v', '')) || 1.2;
    const nextVersion = `v${(currentNum + 0.1).toFixed(1)}`;
    const newScale: RiskScaleVersion = {
      version: nextVersion,
      effectiveDate: '2 déc. 2026',
      updatedBy: activeActor.name,
      thresholds,
      criteria,
    };
    setState((prev) => ({
      ...prev,
      riskScales: [newScale, ...prev.riskScales],
    }));
    logAudit(
      `Nouvelle version du barème → ${nextVersion}`,
      'Risque',
      `Seuils ${thresholds.jaune}/${thresholds.orange}/${thresholds.rouge}`,
      `${criteria.filter((c) => c.active).length} critères actifs · version précédente archivée`
    );
    pushToast(
      `Barème ${nextVersion} publié`,
      'Tous les scores clients ont été recalculés automatiquement.'
    );
  };

  /* ==================== NOTES, NOTIFS & SETTINGS ==================== */
  const addNote = (clientId: string, content: string, pinned = false) => {
    const trimmed = content.trim();
    if (!trimmed) return;
    const newNote: ClientNote = {
      id: `note-${Date.now()}`,
      clientId,
      content: trimmed,
      authorId: currentRole === 'collaborateur' ? 'thomas' : 'camille',
      dateLabel: '2 déc. 2026',
      pinned,
    };
    setState((prev) => ({
      ...prev,
      notes: [newNote, ...prev.notes],
    }));
    pushToast('Note interne enregistrée');
  };

  const togglePinNote = (noteId: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === noteId ? { ...n, pinned: !n.pinned } : n)),
    }));
  };

  const deleteNote = (noteId: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
    }));
    pushToast('Note supprimée', undefined, 'info');
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const updateFirmSettings: GestioContextValue['updateFirmSettings'] = (patch) => {
    setState((prev) => ({ ...prev, ...patch }));
    pushToast('Paramètres enregistrés');
  };

  const updateRetentionSettings: GestioContextValue['updateRetentionSettings'] = (patch) => {
    setState((prev) => ({
      ...prev,
      retentionSettings: { ...prev.retentionSettings, ...patch },
    }));
    pushToast('Règles RGPD & gestion mises à jour');
  };

  const toggleMemberActive = (memberId: string) => {
    setState((prev) => ({
      ...prev,
      teamMembers: prev.teamMembers.map((m) =>
        m.id === memberId ? { ...m, active: !m.active } : m
      ),
    }));
    logAudit('Activation/désactivation compte', 'Connexion', memberId, 'Historique conservé');
  };

  const toggleMemberBillingWrite = (memberId: string) => {
    setState((prev) => ({
      ...prev,
      teamMembers: prev.teamMembers.map((m) =>
        m.id === memberId ? { ...m, canWriteBilling: !m.canWriteBilling } : m
      ),
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    setCurrentRoleState('gerant');
    pushToast('Données réinitialisées', 'Jeu de démonstration domiciliation restauré.', 'info');
  };

  const getClientById = (id: string) => state.clients.find((c) => c.id === id);
  const getMemberById = (id: string) =>
    state.teamMembers.find((m) => m.id === id) || state.teamMembers[0];

  const openNewDossierModal = (presetClientId: string | null = null) => {
    setNewDossierPresetClientId(presetClientId);
    setNewDossierModalOpen(true);
  };

  return (
    <GestioContext.Provider
      value={{
        ...state,
        page,
        settingsTab,
        currentRole,
        portalClientId,
        loginScreenOpen,
        selectedClientId,
        selectedDossierId,
        commandPaletteOpen,
        newClientModalOpen,
        importCsvModalOpen,
        newDossierModalOpen,
        newDossierPresetClientId,
        newTaskModalOpen,
        newInvoiceModalOpen,
        previewInvoiceId,
        toasts,
        pushPermission,
        swReady,
        activePushBanners,
        activeRiskScale,
        riskMap,
        riskDistribution,
        metrics,
        navigate,
        setCurrentRole,
        syncRoleFromAuth,
        setPortalClientId,
        setLoginScreenOpen,
        openSettingsTab,
        setSettingsTab,
        openClientDetail,
        setSelectedDossierId,
        setCommandPaletteOpen,
        setNewClientModalOpen,
        setImportCsvModalOpen,
        openNewDossierModal,
        setNewDossierModalOpen,
        setNewTaskModalOpen,
        setNewInvoiceModalOpen,
        setPreviewInvoiceId,
        pushToast,
        dismissToast,
        logAudit,
        enablePushNotifications,
        disablePushNotifications,
        updatePushSettings,
        triggerPushNotification,
        sendTestPush,
        dismissPushBanner,
        addClient,
        updateClient,
        importClientsFromCsv,
        addContract,
        updateContractStatus,
        addDocument,
        updateDocumentStatus,
        addDossier,
        updateDossierStatus,
        toggleDossierStep,
        sendDossierReminder,
        updateDossierTemplateSteps,
        updateReminderTemplate,
        toggleTask,
        addTask,
        addTaskComment,
        deleteTask,
        addMailItem,
        notifyClientForMail,
        updateMailStatus,
        setMailActionChoice,
        recordMailPickup,
        requestMailForwarding,
        assignUnassignedMail,
        markInvoicePaid,
        addInvoice,
        createCreditNote,
        sendInvoiceReminder,
        generateRecurringInvoices,
        addServiceCatalogItem,
        getClientRisk,
        toggleClientRiskCriterion,
        adjustClientRiskManual,
        addVigilanceDecision,
        recalculateAllRisks,
        saveNewRiskScaleVersion,
        addNote,
        togglePinNote,
        deleteNote,
        markAllNotificationsRead,
        markNotificationRead,
        updateFirmSettings,
        updateRetentionSettings,
        toggleMemberActive,
        toggleMemberBillingWrite,
        resetDemoData,
        getClientById,
        getMemberById,
      }}
    >
      {children}
    </GestioContext.Provider>
  );
};

export function useGestio() {
  const ctx = useContext(GestioContext);
  if (!ctx) throw new Error('useGestio must be used inside GestioProvider');
  return ctx;
}
