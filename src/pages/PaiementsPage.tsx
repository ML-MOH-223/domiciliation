import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Eye,
  FileMinus2,
  Layers,
  Mail,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  Upload,
} from 'lucide-react';
import { useGestio } from '../context/GestioContext';
import { InvoiceStatus, ServiceCatalogItem } from '../types/gestio';
import { exportToCsv, formatCurrency, formatCurrencyShort } from '../utils/format';
import { InvoiceStatusBadge } from '../components/ui/Badges';
import { ActionButton, EmptyState } from '../components/ui/States';

type BillingTab = 'factures' | 'abonnements' | 'catalogue' | 'encaissements';

export const PaiementsPage: React.FC = () => {
  const {
    invoices,
    payments,
    subscriptions,
    catalog,
    metrics,
    openClientDetail,
    setNewInvoiceModalOpen,
    setPreviewInvoiceId,
    markInvoicePaid,
    createCreditNote,
    sendInvoiceReminder,
    generateRecurringInvoices,
    addServiceCatalogItem,
    getClientById,
    logAudit,
    pushToast,
  } = useGestio();

  const [viewTab, setViewTab] = useState<BillingTab>('factures');
  const [statusFilter, setStatusFilter] = useState<'Toutes' | InvoiceStatus>('Toutes');
  const [search, setSearch] = useState('');
  const [generating, setGenerating] = useState(false);

  const [catName, setCatName] = useState('');
  const [catPrice, setCatPrice] = useState('25');
  const [catCategory, setCatCategory] = useState<ServiceCatalogItem['category']>('Courrier');

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== 'Toutes' && inv.status !== statusFilter) return false;
      if (q) {
        const client = getClientById(inv.clientId);
        return (
          inv.number.toLowerCase().includes(q) ||
          (client?.name.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
  }, [invoices, statusFilter, search, getClientById]);

  const paidTotal = useMemo(
    () => invoices.filter((i) => i.status === 'Payée').reduce((s, i) => s + i.amount, 0),
    [invoices]
  );
  const monthlyRecurring = useMemo(
    () =>
      subscriptions
        .filter((s) => s.status === 'Actif')
        .reduce(
          (sum, s) =>
            sum +
            (s.periodicity === 'Mensuel'
              ? s.amountHT
              : s.periodicity === 'Trimestriel'
                ? s.amountHT / 3
                : s.amountHT / 12),
          0
        ),
    [subscriptions]
  );

  const handleExport = () => {
    exportToCsv(
      'gestio-factures.csv',
      ['Numéro', 'Client', 'Montant TTC', 'Échéance', 'Statut'],
      filteredInvoices.map((inv) => [
        inv.number,
        getClientById(inv.clientId)?.name ?? '',
        inv.amount,
        inv.dueDate,
        inv.status,
      ])
    );
    logAudit('Export CSV factures', 'Export', `${filteredInvoices.length} lignes`, 'Comptabilité');
    pushToast('Export CSV téléchargé', `${filteredInvoices.length} factures enregistrées.`);
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (catName.trim().length < 2) return;
    addServiceCatalogItem({
      code: `TAR-${Date.now().toString().slice(-4)}`,
      name: catName.trim(),
      category: catCategory,
      unitPriceHT: Number(catPrice) || 0,
      vatRate: 20,
      recurring: catCategory === 'Abonnement',
      description: 'Tarif ajouté au catalogue',
    });
    setCatName('');
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Header — One single primary CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">Factures</h1>
          <p className="text-sm sm:text-base text-[#475569] mt-1">
            Suivez les abonnements, les paiements reçus et les factures en retard.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
          <button
            onClick={handleExport}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] text-sm font-medium text-[#334155] cursor-pointer"
          >
            <Upload className="w-4 h-4 text-[#64748B]" />
            Exporter CSV
          </button>
          <button
            onClick={() => setNewInvoiceModalOpen(true)}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#0D7377] hover:bg-[#0A5D61] text-white text-sm font-semibold shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Créer une facture
          </button>
        </div>
      </div>

      {/* 3 Simple Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        <div className="gestio-card p-5 sm:p-6">
          <p className="text-xs sm:text-sm font-semibold text-[#475569]">Revenus mensuels prévus</p>
          <p className="text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums mt-2">
            {formatCurrency(monthlyRecurring)}{' '}
            <span className="text-sm font-normal text-[#64748B]">HT</span>
          </p>
        </div>
        <div className="gestio-card p-5 sm:p-6">
          <p className="text-xs sm:text-sm font-semibold text-[#475569]">Déjà encaissé</p>
          <p className="text-2xl sm:text-3xl font-bold text-[#059669] tabular-nums mt-2">
            {formatCurrencyShort(paidTotal)}
          </p>
        </div>
        <div className="gestio-card p-5 sm:p-6">
          <p className="text-xs sm:text-sm font-semibold text-[#475569]">Reste à encaisser</p>
          <p className="text-2xl sm:text-3xl font-bold text-[#DC2626] tabular-nums mt-2">
            {formatCurrency(metrics.unpaidAmount)}
          </p>
        </div>
      </div>

      {/* Main Card */}
      <section className="gestio-card overflow-hidden">
        <div className="px-4 sm:px-5 border-b border-[#E2E8F0] flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'factures', label: 'Factures', icon: Receipt, count: invoices.length },
              {
                id: 'abonnements',
                label: 'Abonnements',
                icon: RefreshCw,
                count: subscriptions.length,
              },
              { id: 'catalogue', label: 'Tarifs', icon: Layers, count: catalog.length },
              { id: 'encaissements', label: 'Paiements', icon: CreditCard, count: payments.length },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = viewTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setViewTab(t.id)}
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

        {/* TAB 1: FACTURES */}
        {viewTab === 'factures' && (
          <>
            <div className="p-4 sm:p-5 border-b border-[#F1F5F9] flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
              <div className="relative flex-1 md:max-w-md">
                <Search className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Chercher un numéro ou un client…"
                  className="w-full h-11 pl-11 pr-4 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-base focus:outline-none focus:bg-white focus:border-[#0D7377]"
                />
              </div>

              <div className="max-w-full overflow-x-auto no-scrollbar">
                <div className="inline-flex items-center p-1 rounded-2xl bg-[#EEF3F6] border border-[#E2E8F0]">
                  {(['Toutes', 'Payée', 'En attente', 'En retard', 'Avoir'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(st)}
                      className={`px-3.5 py-1.5 rounded-xl text-sm font-medium whitespace-nowrap cursor-pointer ${
                        statusFilter === st
                          ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {st === 'Payée' ? 'Payées' : st === 'Avoir' ? 'Avoirs' : st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {filteredInvoices.length > 0 ? (
              <div className="gestio-list-well p-3 sm:p-4 space-y-2.5">
                {/* Desktop Column Header Bar */}
                <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-5 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B]">
                  <span className="col-span-2">Numéro</span>
                  <span className="col-span-3">Client</span>
                  <span className="col-span-2 text-right">Montant</span>
                  <span className="col-span-2">Statut</span>
                  <span className="col-span-3 text-right">Actions</span>
                </div>

                {/* Floating Card-Row Invoices */}
                {filteredInvoices.map((inv) => {
                  const client = getClientById(inv.clientId);
                  const accent =
                    inv.status === 'Payée'
                      ? 'bg-[#059669]'
                      : inv.status === 'En retard'
                        ? 'bg-[#DC2626]'
                        : inv.status === 'Avoir'
                          ? 'bg-[#64748B]'
                          : 'bg-[#D97706]';

                  return (
                    <div
                      key={inv.id}
                      className="gestio-row-card relative overflow-hidden p-4 lg:px-5 lg:py-4 grid grid-cols-1 lg:grid-cols-12 lg:items-center gap-3 lg:gap-4"
                    >
                      <span className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${accent}`} />

                      {/* Invoice Number + Mobile Badge */}
                      <div className="lg:col-span-2 flex items-start justify-between lg:block pl-2">
                        <div>
                          <button
                            onClick={() => setPreviewInvoiceId(inv.id)}
                            className="text-base font-bold text-[#0F172A] hover:text-[#0D7377] tabular-nums cursor-pointer"
                          >
                            {inv.number}
                          </button>
                          <p className="text-xs text-[#64748B] mt-0.5">Échéance {inv.dueDate}</p>
                        </div>
                        <span className="lg:hidden">
                          <InvoiceStatusBadge status={inv.status} />
                        </span>
                      </div>

                      {/* Client */}
                      <div className="lg:col-span-3 pl-2 lg:pl-0 min-w-0">
                        {client && (
                          <button
                            onClick={() => openClientDetail(client.id)}
                            className="font-semibold text-[#334155] hover:text-[#0D7377] truncate max-w-full cursor-pointer"
                          >
                            {client.name}
                          </button>
                        )}
                      </div>

                      {/* Amount */}
                      <div className="lg:col-span-2 flex items-center justify-between lg:justify-end pl-2 lg:pl-0">
                        <span className="lg:hidden text-xs text-[#64748B]">Montant TTC</span>
                        <span className="text-base font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                          {formatCurrency(inv.amount)}
                        </span>
                      </div>

                      {/* Status (Desktop) */}
                      <div className="hidden lg:block lg:col-span-2 whitespace-nowrap">
                        <InvoiceStatusBadge status={inv.status} />
                      </div>

                      {/* Actions */}
                      <div className="lg:col-span-3 pl-2 lg:pl-0 flex flex-wrap items-center lg:justify-end gap-2">
                        <button
                          onClick={() => setPreviewInvoiceId(inv.id)}
                          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#334155] cursor-pointer"
                          title="Voir le PDF"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span className="lg:hidden">PDF</span>
                        </button>
                        {!inv.isCreditNote && (
                          <button
                            onClick={() => createCreditNote(inv.id, 'Correction demandée')}
                            className="p-2 rounded-xl border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
                            title="Créer un avoir"
                          >
                            <FileMinus2 className="w-4 h-4" />
                          </button>
                        )}
                        {inv.status !== 'Payée' && !inv.isCreditNote && (
                          <>
                            <button
                              onClick={() => sendInvoiceReminder(inv.id)}
                              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#334155] cursor-pointer"
                              title="Relancer par e-mail"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span className="lg:hidden">Relancer</span>
                            </button>
                            <button
                              onClick={() => markInvoicePaid(inv.id, 'Stripe (Carte)')}
                              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#EBF6F5] hover:bg-[#D8ECEA] text-[#0D7377] text-xs sm:text-sm font-semibold cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              Marquer payée
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                illustration="receipt"
                title="Aucune facture trouvée"
                description="Essayez un autre filtre ou créez une nouvelle facture."
                actionLabel="Créer une facture"
                onAction={() => setNewInvoiceModalOpen(true)}
              />
            )}
          </>
        )}

        {/* TAB 2: ABONNEMENTS */}
        {viewTab === 'abonnements' && (
          <div className="p-6 space-y-5">
            <div className="p-5 rounded-2xl bg-[#EBF6F5] border border-[#CBE5E3] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">Facturation automatique</h3>
                <p className="text-sm text-[#334155] mt-0.5">
                  Générez en 1 clic les factures de tous les abonnements actifs (incluant les mois
                  offerts).
                </p>
              </div>
              <ActionButton
                variant="secondary"
                loading={generating}
                loadingLabel="Génération…"
                onClick={() => {
                  setGenerating(true);
                  window.setTimeout(() => {
                    generateRecurringInvoices();
                    setGenerating(false);
                  }, 280);
                }}
              >
                <RefreshCw className="w-4 h-4" />
                Générer les factures du mois
              </ActionButton>
            </div>

            <div className="gestio-list-well rounded-2xl p-3 space-y-2.5">
              {subscriptions.map((sub) => {
                const client = getClientById(sub.clientId);
                return (
                  <div
                    key={sub.id}
                    className="gestio-row-card p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-base font-semibold text-[#0F172A]">
                          {client?.name}
                        </span>
                        {sub.status === 'Rejet prélèvement' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FEF2F2] text-[#DC2626]">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Paiement refusé par la banque
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#059669]">
                            Actif
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#475569] mt-1">
                        {sub.planName} · Prochaine facture le <strong>{sub.nextBillingDate}</strong>
                        {sub.compensationMonthsRemaining
                          ? ` · ${sub.compensationMonthsRemaining} mois offerts restants`
                          : ''}
                      </p>
                    </div>
                    <p className="text-base font-bold text-[#0F172A] tabular-nums">
                      {formatCurrency(sub.amountHT)} HT / {sub.periodicity.toLowerCase()}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: TARIFS */}
        {viewTab === 'catalogue' && (
          <div className="p-6 space-y-5">
            <form
              onSubmit={handleAddService}
              className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row gap-3"
            >
              <input
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Ex. Location salle de réunion (2 heures)"
                className="flex-1 h-11 px-4 rounded-xl bg-white border border-[#CBD5E1] text-base"
              />
              <select
                value={catCategory}
                onChange={(e) => setCatCategory(e.target.value as ServiceCatalogItem['category'])}
                className="h-11 px-3 rounded-xl bg-white border border-[#CBD5E1] text-sm"
              >
                <option value="Abonnement">Abonnement</option>
                <option value="Courrier">Courrier</option>
                <option value="Frais">Frais</option>
                <option value="Compensation">Mois offert</option>
              </select>
              <input
                type="number"
                step="0.5"
                value={catPrice}
                onChange={(e) => setCatPrice(e.target.value)}
                placeholder="€ HT"
                className="w-full sm:w-28 h-11 px-3 rounded-xl bg-white border border-[#CBD5E1] text-base tabular-nums"
              />
              <ActionButton type="submit" variant="secondary" disabled={catName.trim().length < 2}>
                Ajouter
              </ActionButton>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {catalog.map((srv) => (
                <div
                  key={srv.id}
                  className="gestio-row-card p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-base font-semibold text-[#0F172A]">{srv.name}</p>
                    <p className="text-sm text-[#475569] mt-1">{srv.description}</p>
                  </div>
                  <p className="text-base font-bold text-[#0F172A] tabular-nums shrink-0">
                    {formatCurrency(srv.unitPriceHT)} HT
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: PAIEMENTS */}
        {viewTab === 'encaissements' && (
          <div className="gestio-list-well p-3 sm:p-4 space-y-2.5">
            {payments.map((pay) => {
              const client = getClientById(pay.clientId);
              return (
                <div
                  key={pay.id}
                  className="gestio-row-card p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-base font-semibold text-[#0F172A]">{client?.name}</p>
                    <p className="text-sm text-[#475569] mt-0.5">
                      {pay.invoiceNumber} · {pay.method} · {pay.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        pay.status === 'Rejeté'
                          ? 'bg-[#FEF2F2] text-[#DC2626]'
                          : 'bg-[#ECFDF5] text-[#059669]'
                      }`}
                    >
                      {pay.status === 'Rejeté' ? 'Refusé' : 'Reçu'}
                    </span>
                    <span className="text-base font-bold tabular-nums">
                      {formatCurrency(pay.amount)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
