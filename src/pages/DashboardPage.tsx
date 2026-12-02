import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Euro,
  Mail,
  Plus,
  RefreshCw,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useGestio } from '../context/GestioContext';
import { REVENUE_BY_PERIOD } from '../data/mockData';
import { InvoiceStatus } from '../types/gestio';
import { formatCurrency, formatCurrencyShort, formatPercent } from '../utils/format';
import { ClientBadge } from '../components/ui/Avatar';
import { InvoiceStatusBadge, PriorityBadge, RiskLevelBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/States';

export const DashboardPage: React.FC = () => {
  const {
    metrics,
    clients,
    contracts,
    tasks,
    invoices,
    riskDistribution,
    riskMap,
    currentRole,
    toggleTask,
    navigate,
    openClientDetail,
    openNewDossierModal,
    setNewTaskModalOpen,
    setPreviewInvoiceId,
    getClientById,
  } = useGestio();

  const [periodKey, setPeriodKey] = useState<'6m' | '12m' | 'q4'>('6m');
  const [periodMenuOpen, setPeriodMenuOpen] = useState(false);
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);
  const [invoiceFilter, setInvoiceFilter] = useState<'Toutes' | InvoiceStatus>('Toutes');

  const periodConfig = REVENUE_BY_PERIOD[periodKey];

  const chartStats = useMemo(() => {
    const totalBilled = periodConfig.data.reduce((s, p) => s + p.billed, 0);
    const totalCollected = periodConfig.data.reduce((s, p) => s + p.collected, 0);
    const rate = totalBilled > 0 ? (totalCollected / totalBilled) * 100 : 0;
    return { totalBilled, totalCollected, rate };
  }, [periodConfig]);

  const todayTasks = useMemo(() => tasks.filter((t) => t.isToday).slice(0, 5), [tasks]);
  const completedTodayCount = todayTasks.filter((t) => t.completed).length;

  const urgentRenewals = useMemo(
    () =>
      contracts
        .filter(
          (ctr) =>
            (ctr.status === 'Actif' || ctr.status === 'En préavis') &&
            ctr.daysUntilRenewal !== undefined &&
            ctr.daysUntilRenewal <= 60
        )
        .sort((a, b) => (a.daysUntilRenewal ?? 999) - (b.daysUntilRenewal ?? 999))
        .slice(0, 3),
    [contracts]
  );

  const highRiskClients = useMemo(
    () =>
      clients
        .filter((c) => {
          const lvl = riskMap[c.id]?.level;
          return lvl === 'orange' || lvl === 'rouge';
        })
        .sort((a, b) => (riskMap[b.id]?.score ?? 0) - (riskMap[a.id]?.score ?? 0)),
    [clients, riskMap]
  );

  const filteredInvoices = useMemo(() => {
    const base = invoices.filter((i) => !i.isCreditNote);
    if (invoiceFilter === 'Toutes') return base.slice(0, 5);
    return base.filter((inv) => inv.status === invoiceFilter).slice(0, 5);
  }, [invoices, invoiceFilter]);

  const maxChartVal = 30000;
  const yTicks = [30, 20, 10, 0];
  const totalRiskClients = clients.length || 1;

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Page Header — Single clear primary CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs sm:text-sm font-medium text-[#64748B]">Mercredi 2 décembre 2026</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] mt-1">
            Bonjour {currentRole === 'collaborateur' ? 'Thomas' : 'Camille'} 👋
          </h1>
          <p className="text-sm sm:text-base text-[#475569] mt-1">
            L&apos;essentiel de votre bureau de domiciliation aujourd&apos;hui.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <button
              onClick={() => setPeriodMenuOpen((v) => !v)}
              className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-center gap-2 h-11 px-4 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] text-sm font-medium text-[#334155] cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#64748B] shrink-0" />
                <span className="truncate">{periodConfig.label}</span>
              </span>
              <ChevronDown className="w-4 h-4 text-[#64748B] shrink-0" />
            </button>
            {periodMenuOpen && (
              <div className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-52 bg-white rounded-2xl border border-[#E2E8F0] shadow-xl py-1.5 z-30 animate-modal-in">
                {(
                  [
                    ['6m', '6 derniers mois'],
                    ['12m', '12 derniers mois'],
                    ['q4', 'Trimestre en cours'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => {
                      setPeriodKey(key);
                      setPeriodMenuOpen(false);
                    }}
                    className={`w-full px-4 py-2.5 text-left text-sm flex items-center justify-between hover:bg-[#F8FAFC] cursor-pointer ${
                      periodKey === key ? 'text-[#0D7377] font-semibold bg-[#EBF6F5]' : 'text-[#334155]'
                    }`}
                  >
                    <span>{label}</span>
                    {periodKey === key && <Check className="w-4 h-4 text-[#0D7377]" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => openNewDossierModal(null)}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 h-11 px-4 sm:px-5 rounded-xl bg-[#0D7377] hover:bg-[#0A5D61] text-white text-sm font-semibold shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="whitespace-nowrap">Créer un dossier</span>
          </button>
        </div>
      </div>

      {/* 4 Clear KPI Cards (2x2 on mobile, 4x1 on xl) */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-5">
        <button
          onClick={() => navigate('clients')}
          className="text-left gestio-card-interactive p-4 sm:p-6 cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-semibold text-[#475569]">Clients actifs</span>
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-[#EBF6F5] text-[#0D7377] flex items-center justify-center shrink-0">
              <Users className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums mt-2.5 sm:mt-3">
            {metrics.activeClientsCount}
          </p>
          <p className="text-xs sm:text-sm text-[#059669] font-semibold mt-1.5 sm:mt-2">+6 ce mois-ci</p>
        </button>

        <button
          onClick={() => navigate('courrier')}
          className="text-left gestio-card-interactive p-4 sm:p-6 cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-semibold text-[#475569]">Courriers</span>
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-[#EBF6F5] text-[#0D7377] flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums mt-2.5 sm:mt-3">
            {metrics.pendingMailCount}
          </p>
          <p className="text-xs sm:text-sm text-[#475569] mt-1.5 sm:mt-2">
            {metrics.unassignedMailCount > 0 ? (
              <span className="text-[#DC2626] font-semibold">
                {metrics.unassignedMailCount} à attribuer
              </span>
            ) : (
              'Tous attribués'
            )}
          </p>
        </button>

        <button
          onClick={() => navigate('clients')}
          className="text-left gestio-card-interactive p-4 sm:p-6 cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-semibold text-[#475569]">À renouveler</span>
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-[#EBF6F5] text-[#0D7377] flex items-center justify-center shrink-0">
              <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums mt-2.5 sm:mt-3">
            {metrics.renewalsDueCount}
          </p>
          <p className="text-xs sm:text-sm text-[#475569] mt-1.5 sm:mt-2">Sous 60 jours</p>
        </button>

        <button
          onClick={() => navigate('paiements')}
          className="text-left gestio-card-interactive p-4 sm:p-6 cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-semibold text-[#475569]">En attente</span>
            <div
              className={`w-9 h-9 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                metrics.unpaidAmount > 0
                  ? 'bg-[#FEF2F2] text-[#DC2626]'
                  : 'bg-[#ECFDF5] text-[#059669]'
              }`}
            >
              <Euro className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums mt-2.5 sm:mt-3">
            {formatCurrencyShort(metrics.unpaidAmount)}
          </p>
          <p className="text-xs sm:text-sm text-[#DC2626] font-semibold mt-1.5 sm:mt-2">
            {metrics.unpaidInvoicesCount} facture{metrics.unpaidInvoicesCount > 1 ? 's' : ''}
          </p>
        </button>
      </div>

      {/* Main 2-Column Overview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Revenue + Risk summary */}
        <div className="xl:col-span-8 space-y-6">
          <section className="gestio-card p-5 sm:p-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">Revenus facturés et encaissés</h2>
                <p className="text-sm text-[#64748B] mt-0.5">{periodConfig.subtitle}</p>
              </div>
              <div className="flex items-center gap-4 text-sm font-medium text-[#475569]">
                <span className="inline-flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-[#92CECA]" />
                  Facturé
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-[#0D7377]" />
                  Encaissé
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              <div className="rounded-xl bg-[#F8FAFC] p-4">
                <p className="text-sm text-[#64748B]">Facturé</p>
                <p className="text-xl font-bold text-[#0F172A] tabular-nums mt-1">
                  {formatCurrencyShort(chartStats.totalBilled)}
                </p>
              </div>
              <div className="rounded-xl bg-[#F8FAFC] p-4">
                <p className="text-sm text-[#64748B]">Encaissé</p>
                <p className="text-xl font-bold text-[#0F172A] tabular-nums mt-1">
                  {formatCurrencyShort(chartStats.totalCollected)}
                </p>
              </div>
              <div className="rounded-xl bg-[#EBF6F5] p-4">
                <p className="text-sm text-[#0D7377]">Taux d&apos;encaissement</p>
                <p className="text-xl font-bold text-[#0D7377] tabular-nums mt-1">
                  {formatPercent(chartStats.rate)}
                </p>
              </div>
            </div>

            <div className="mt-7 overflow-x-auto no-scrollbar -mx-2 px-2">
              <div className={`relative flex ${periodKey === '12m' ? 'min-w-[480px]' : 'min-w-[300px]'}`}>
                <div className="w-10 sm:w-11 pr-2 h-[200px] flex flex-col justify-between text-xs text-[#64748B] tabular-nums text-right leading-none shrink-0">
                  {yTicks.map((tick) => (
                    <span key={tick}>{tick} k</span>
                  ))}
                </div>
                <div className="relative flex-1 flex flex-col">
                  <div className="relative h-[200px]">
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                      {yTicks.map((tick) => (
                        <div
                          key={tick}
                          className={`w-full border-t ${
                            tick === 0 ? 'border-[#CBD5E1]' : 'border-dashed border-[#E2E8F0]'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="absolute inset-0 z-10 flex items-end justify-around px-1 sm:px-2">
                      {periodConfig.data.map((point) => {
                        const billedPct = Math.min(100, (point.billed / maxChartVal) * 100);
                        const collectedPct = Math.min(100, (point.collected / maxChartVal) * 100);
                        const isHovered = hoveredMonth === point.month;
                        const barWidth = periodKey === '12m' ? 'w-2.5 sm:w-3.5' : 'w-4 sm:w-7';

                        return (
                          <div
                            key={point.month}
                            onMouseEnter={() => setHoveredMonth(point.month)}
                            onMouseLeave={() => setHoveredMonth(null)}
                            onClick={() =>
                              setHoveredMonth((prev) => (prev === point.month ? null : point.month))
                            }
                            className="relative flex-1 h-full flex items-end justify-center px-0.5 sm:px-1 cursor-pointer"
                          >
                            {isHovered && (
                              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full mb-2 z-20 w-40 sm:w-44 bg-[#0F172A] text-white rounded-xl px-3 py-2.5 shadow-xl pointer-events-none text-xs">
                                <p className="font-semibold mb-1">{point.month}</p>
                                <div className="flex justify-between">
                                  <span className="text-[#CBD5E1]">Facturé</span>
                                  <span className="font-semibold tabular-nums">
                                    {formatCurrencyShort(point.billed)}
                                  </span>
                                </div>
                                <div className="flex justify-between mt-1">
                                  <span className="text-[#CBD5E1]">Encaissé</span>
                                  <span className="font-semibold text-[#5EEAD4] tabular-nums">
                                    {formatCurrencyShort(point.collected)}
                                  </span>
                                </div>
                              </div>
                            )}
                            <div className="flex items-end gap-1 sm:gap-1.5 h-full">
                              <div
                                className={`${barWidth} rounded-t-md bg-[#92CECA]`}
                                style={{ height: `${billedPct}%` }}
                              />
                              <div
                                className={`${barWidth} rounded-t-md bg-[#0D7377]`}
                                style={{ height: `${collectedPct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="h-8 flex items-center justify-around px-1 sm:px-2 pt-2">
                    {periodConfig.data.map((point) => (
                      <span
                        key={point.month}
                        className={`flex-1 text-center text-xs ${
                          hoveredMonth === point.month
                            ? 'text-[#0D7377] font-semibold'
                            : 'text-[#64748B]'
                        }`}
                      >
                        {point.month}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Risk Vigilance Summary */}
          <section className="gestio-card p-5 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-[#DC2626]" />
                  Clients à surveiller
                </h2>
                <p className="text-sm text-[#64748B] mt-0.5">
                  Répartition des niveaux de risque sur votre portefeuille.
                </p>
              </div>
              <button
                onClick={() => navigate('risque')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D7377] hover:underline cursor-pointer shrink-0"
              >
                Voir tout
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="h-3 w-full rounded-full overflow-hidden flex bg-[#F1F5F9]">
              <div
                className="bg-[#059669]"
                style={{ width: `${(riskDistribution.vert / totalRiskClients) * 100}%` }}
              />
              <div
                className="bg-[#CA8A04]"
                style={{ width: `${(riskDistribution.jaune / totalRiskClients) * 100}%` }}
              />
              <div
                className="bg-[#EA580C]"
                style={{ width: `${(riskDistribution.orange / totalRiskClients) * 100}%` }}
              />
              <div
                className="bg-[#DC2626]"
                style={{ width: `${(riskDistribution.rouge / totalRiskClients) * 100}%` }}
              />
            </div>

            {highRiskClients.length > 0 ? (
              <div className="space-y-2.5">
                {highRiskClients.map((c) => {
                  const r = riskMap[c.id];
                  return (
                    <button
                      key={c.id}
                      onClick={() => openClientDetail(c.id)}
                      className="w-full gestio-row-card p-4 flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <ClientBadge
                          initials={c.initials}
                          bg={c.avatarBg}
                          text={c.avatarText}
                          size="md"
                        />
                        <div className="text-left min-w-0">
                          <p className="text-base font-semibold text-[#0F172A] truncate">
                            {c.name}
                          </p>
                          <p className="text-sm text-[#475569] truncate">
                            {r.triggeredCriteria[0]?.label || 'Vigilance renforcée'}
                          </p>
                        </div>
                      </div>
                      <RiskLevelBadge level={r.level} score={r.score} />
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-base text-[#059669] font-medium">
                Aucun client en alerte Orange ou Rouge pour le moment.
              </p>
            )}
          </section>
        </div>

        {/* Right: Tasks + Upcoming Renewals */}
        <div className="xl:col-span-4 space-y-6">
          <section className="gestio-card p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">À faire aujourd&apos;hui</h2>
                <p className="text-sm text-[#64748B] mt-0.5 tabular-nums">
                  {completedTodayCount} sur {todayTasks.length} terminée
                  {completedTodayCount > 1 ? 's' : ''}
                </p>
              </div>
              <button
                onClick={() => setNewTaskModalOpen(true)}
                className="w-9 h-9 rounded-xl border border-[#CBD5E1] hover:bg-[#F8FAFC] flex items-center justify-center text-[#334155] cursor-pointer"
                aria-label="Ajouter une tâche"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-[#F1F5F9]">
              {todayTasks.map((task) => (
                <div key={task.id} className="py-3.5 first:pt-1 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      onClick={() => toggleTask(task.id)}
                      className={`mt-1 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 cursor-pointer ${
                        task.completed
                          ? 'bg-[#0D7377] border-[#0D7377] text-white'
                          : 'border-[#CBD5E1] hover:border-[#0D7377] bg-white'
                      }`}
                    >
                      {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>
                    <div className="min-w-0">
                      <p
                        onClick={() => toggleTask(task.id)}
                        className={`text-[15px] font-medium leading-snug cursor-pointer ${
                          task.completed ? 'line-through text-[#94A3B8]' : 'text-[#0F172A]'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-xs text-[#64748B] mt-1 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span className={task.overdue && !task.completed ? 'text-[#DC2626] font-semibold' : ''}>
                          {task.overdue && !task.completed ? 'En retard' : task.timeLabel}
                        </span>
                      </p>
                    </div>
                  </div>
                  <PriorityBadge priority={task.priority} />
                </div>
              ))}
            </div>

            <button
              onClick={() => navigate('taches')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D7377] hover:underline pt-2 cursor-pointer"
            >
              Voir toutes les tâches
              <ArrowRight className="w-4 h-4" />
            </button>
          </section>

          <section className="gestio-card p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F172A]">Contrats à renouveler</h2>
            <div className="space-y-3">
              {urgentRenewals.map((ctr) => {
                const client = getClientById(ctr.clientId);
                const d = ctr.daysUntilRenewal ?? 60;
                return (
                  <button
                    key={ctr.id}
                    onClick={() => client && openClientDetail(client.id)}
                    className="w-full gestio-row-card p-3.5 flex items-center justify-between gap-2 text-left cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A] truncate">
                        {client?.name}
                      </p>
                      <p className="text-xs text-[#64748B] mt-0.5">Fin le {ctr.endDate}</p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold tabular-nums shrink-0 ${
                        d <= 7
                          ? 'bg-[#FEF2F2] text-[#DC2626]'
                          : 'bg-[#EBF6F5] text-[#0D7377]'
                      }`}
                    >
                      Dans {d} j
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Latest Invoices — Floating Card-Row Table */}
      <section className="gestio-card overflow-hidden">
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <h2 className="text-lg font-bold text-[#0F172A]">Dernières factures</h2>
          <div className="max-w-full overflow-x-auto no-scrollbar">
            <div className="inline-flex items-center p-1 rounded-2xl bg-[#EEF3F6] border border-[#E2E8F0]">
              {(['Toutes', 'Payée', 'En attente', 'En retard'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setInvoiceFilter(tab)}
                  className={`px-3.5 py-1.5 rounded-xl text-sm font-medium whitespace-nowrap cursor-pointer ${
                    invoiceFilter === tab
                      ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {tab === 'Payée' ? 'Payées' : tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredInvoices.length > 0 ? (
          <div className="gestio-list-well p-3 sm:p-4 space-y-2.5">
            {/* Desktop Column Header Bar */}
            <div className="hidden md:grid md:grid-cols-12 gap-4 px-5 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B]">
              <span className="col-span-3">Numéro</span>
              <span className="col-span-3">Client</span>
              <span className="col-span-2 text-right">Montant</span>
              <span className="col-span-2">Échéance</span>
              <span className="col-span-2 text-right">Statut</span>
            </div>

            {filteredInvoices.map((inv) => {
              const client = getClientById(inv.clientId);
              const accentColor =
                inv.status === 'Payée'
                  ? 'bg-[#059669]'
                  : inv.status === 'En retard'
                    ? 'bg-[#DC2626]'
                    : 'bg-[#D97706]';

              return (
                <button
                  key={inv.id}
                  type="button"
                  onClick={() => setPreviewInvoiceId(inv.id)}
                  className="w-full text-left gestio-row-card relative overflow-hidden p-4 md:px-5 md:py-4 grid grid-cols-1 md:grid-cols-12 md:items-center gap-3 md:gap-4 cursor-pointer group"
                >
                  <span className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${accentColor}`} />

                  {/* Mobile + Desktop Number */}
                  <div className="md:col-span-3 flex items-center justify-between md:block pl-2">
                    <span className="font-bold text-[#0F172A] group-hover:text-[#0D7377] tabular-nums">
                      {inv.number}
                    </span>
                    <span className="md:hidden">
                      <InvoiceStatusBadge status={inv.status} />
                    </span>
                  </div>

                  {/* Client */}
                  <div className="md:col-span-3 pl-2 md:pl-0 min-w-0">
                    <p className="font-semibold text-[#334155] truncate">{client?.name}</p>
                    <p className="md:hidden text-xs text-[#64748B] mt-0.5">
                      Échéance {inv.dueDate}
                    </p>
                  </div>

                  {/* Amount */}
                  <div className="md:col-span-2 flex items-center justify-between md:justify-end pl-2 md:pl-0">
                    <span className="md:hidden text-xs text-[#64748B]">Montant TTC</span>
                    <span className="font-bold text-[#0F172A] tabular-nums">
                      {formatCurrency(inv.amount)}
                    </span>
                  </div>

                  {/* Due Date (Desktop) */}
                  <div className="hidden md:block md:col-span-2 text-sm text-[#475569]">
                    {inv.dueDate}
                  </div>

                  {/* Status + Chevron (Desktop) */}
                  <div className="hidden md:flex md:col-span-2 items-center justify-end gap-2">
                    <InvoiceStatusBadge status={inv.status} />
                    <ChevronRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0D7377] group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <EmptyState
            illustration="receipt"
            title="Aucune facture dans cette catégorie"
            description="Tout est à jour pour ce filtre. Essayez d'afficher toutes les factures."
            actionLabel="Voir toutes les factures"
            onAction={() => setInvoiceFilter('Toutes')}
          />
        )}
      </section>
    </div>
  );
};
