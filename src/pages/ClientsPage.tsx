import React, { useMemo, useState } from 'react';
import { ArrowUpDown, ChevronRight, Download, Plus, Search, Upload } from 'lucide-react';
import { useGestio } from '../context/GestioContext';
import { ClientStatus, RiskLevel } from '../types/gestio';
import { exportToCsv, formatCurrency } from '../utils/format';
import { areMandatoryDocsValidated } from '../utils/riskEngine';
import { ClientBadge } from '../components/ui/Avatar';
import { ClientStatusBadge, RiskLevelBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/States';

export const ClientsPage: React.FC = () => {
  const {
    clients,
    contracts,
    documents,
    riskMap,
    metrics,
    openClientDetail,
    setNewClientModalOpen,
    setImportCsvModalOpen,
    logAudit,
    pushToast,
  } = useGestio();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Tous' | ClientStatus>('Tous');
  const [riskFilter, setRiskFilter] = useState<'ALL' | RiskLevel>('ALL');
  const [sortBy, setSortBy] = useState<'default' | 'name' | 'risk'>('default');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const getPrimaryContract = (clientId: string) =>
    contracts.find((c) => c.clientId === clientId && c.status !== 'Résilié') ||
    contracts.find((c) => c.clientId === clientId);

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = clients.filter((c) => {
      if (statusFilter !== 'Tous' && c.status !== statusFilter) return false;
      if (riskFilter !== 'ALL' && riskMap[c.id]?.level !== riskFilter) return false;
      if (q) {
        return (
          c.name.toLowerCase().includes(q) ||
          (c.siren?.toLowerCase().includes(q) ?? false) ||
          c.primaryContactName.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortBy === 'name') {
      return [...list].sort((a, b) =>
        sortDir === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
      );
    }
    if (sortBy === 'risk') {
      return [...list].sort((a, b) =>
        sortDir === 'asc'
          ? (riskMap[a.id]?.score ?? 0) - (riskMap[b.id]?.score ?? 0)
          : (riskMap[b.id]?.score ?? 0) - (riskMap[a.id]?.score ?? 0)
      );
    }
    return list;
  }, [clients, riskMap, search, statusFilter, riskFilter, sortBy, sortDir]);

  const toggleSort = (col: 'name' | 'risk') => {
    if (sortBy === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(col);
      setSortDir(col === 'name' ? 'asc' : 'desc');
    }
  };

  const handleExport = () => {
    exportToCsv(
      'gestio-clients.csv',
      ['Nom', 'Forme', 'SIREN', 'E-mail', 'Score risque', 'Statut'],
      filteredClients.map((c) => [
        c.name,
        c.legalForm,
        c.siren || '',
        c.email,
        riskMap[c.id]?.score ?? 0,
        c.status,
      ])
    );
    logAudit('Export CSV clients', 'Export', `${filteredClients.length} clients`, 'Téléchargement CSV');
    pushToast('Liste téléchargée', `${filteredClients.length} fiches exportées en CSV.`);
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Header — One single primary CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">Clients</h1>
          <p className="text-sm sm:text-base text-[#475569] mt-1">
            {metrics.totalClientsCount} clients domiciliés — ouvrez une fiche pour voir ses contrats,
            pièces et courriers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
          <button
            onClick={() => setImportCsvModalOpen(true)}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 h-11 px-3.5 sm:px-4 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] text-sm font-medium text-[#334155] cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#64748B]" />
            Importer
          </button>
          <button
            onClick={handleExport}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 h-11 px-3.5 sm:px-4 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] text-sm font-medium text-[#334155] cursor-pointer"
          >
            <Upload className="w-4 h-4 text-[#64748B]" />
            Exporter
          </button>
          <button
            onClick={() => setNewClientModalOpen(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#0D7377] hover:bg-[#0A5D61] text-white text-sm font-semibold shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Ajouter un client
          </button>
        </div>
      </div>

      {/* Main Card — Floating Card-Row Table */}
      <section className="gestio-card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          <div className="relative flex-1 lg:max-w-md">
            <Search className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Chercher un nom, un SIREN ou un e-mail…"
              className="w-full h-11 pl-11 pr-4 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-base focus:outline-none focus:bg-white focus:border-[#0D7377]"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="max-w-full overflow-x-auto no-scrollbar">
              <div className="inline-flex items-center p-1 rounded-2xl bg-[#EEF3F6] border border-[#E2E8F0]">
                {(['Tous', 'Actif', 'Prospect', 'En préavis', 'Suspendu'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3.5 py-1.5 rounded-xl text-sm font-medium whitespace-nowrap cursor-pointer ${
                      statusFilter === st
                        ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {st === 'Prospect' ? 'Nouveaux' : st}
                  </button>
                ))}
              </div>
            </div>

            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value as 'ALL' | RiskLevel)}
              className="h-11 px-3.5 rounded-xl bg-white border border-[#CBD5E1] text-sm font-medium text-[#334155] w-full sm:w-auto"
            >
              <option value="ALL">Tous les risques</option>
              <option value="rouge">Risque Rouge</option>
              <option value="orange">Risque Orange</option>
              <option value="jaune">Risque Jaune</option>
              <option value="vert">Risque Vert</option>
            </select>
          </div>
        </div>

        {filteredClients.length > 0 ? (
          <div className="gestio-list-well p-3 sm:p-4 space-y-2.5">
            {/* Desktop Table Column Header Strip */}
            <div className="hidden md:grid md:grid-cols-12 gap-4 px-5 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] items-center">
              <div className="col-span-4">
                <button
                  onClick={() => toggleSort('name')}
                  className={`inline-flex items-center gap-1.5 px-2 py-1 -ml-2 rounded-lg hover:bg-white hover:text-[#0F172A] cursor-pointer ${
                    sortBy === 'name' ? 'text-[#0D7377] bg-white shadow-2xs' : ''
                  }`}
                >
                  Client
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="col-span-3">Contrat &amp; Pièces</div>
              <div className="col-span-2">
                <button
                  onClick={() => toggleSort('risk')}
                  className={`inline-flex items-center gap-1.5 px-2 py-1 -ml-2 rounded-lg hover:bg-white hover:text-[#0F172A] cursor-pointer ${
                    sortBy === 'risk' ? 'text-[#0D7377] bg-white shadow-2xs' : ''
                  }`}
                >
                  Risque
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="col-span-1 text-right">Solde</div>
              <div className="col-span-2 text-right">Statut</div>
            </div>

            {/* Unified Responsive Floating Card Rows */}
            {filteredClients.map((client) => {
              const ctr = getPrimaryContract(client.id);
              const risk = riskMap[client.id];
              const docs = areMandatoryDocsValidated(client.id, documents);
              const statusAccent =
                client.status === 'Actif'
                  ? 'bg-[#059669]'
                  : client.status === 'Suspendu'
                    ? 'bg-[#DC2626]'
                    : client.status === 'En préavis'
                      ? 'bg-[#D97706]'
                      : 'bg-[#0D7377]';

              return (
                <button
                  key={client.id}
                  type="button"
                  onClick={() => openClientDetail(client.id)}
                  className="w-full text-left gestio-row-card relative overflow-hidden p-4 md:px-5 md:py-4 grid grid-cols-1 md:grid-cols-12 md:items-center gap-3 md:gap-4 cursor-pointer group"
                >
                  <span className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${statusAccent}`} />

                  {/* Client Identity */}
                  <div className="md:col-span-4 flex items-center justify-between md:justify-start gap-3 pl-2 min-w-0">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <ClientBadge
                        initials={client.initials}
                        bg={client.avatarBg}
                        text={client.avatarText}
                        size="md"
                      />
                      <div className="min-w-0">
                        <p className="text-base font-bold text-[#0F172A] group-hover:text-[#0D7377] truncate">
                          {client.name}
                        </p>
                        <p className="text-xs sm:text-sm text-[#64748B] truncate">
                          {client.legalForm} · {client.city}
                        </p>
                      </div>
                    </div>
                    <span className="md:hidden shrink-0">
                      <ClientStatusBadge status={client.status} />
                    </span>
                  </div>

                  {/* Contract & Docs */}
                  <div className="md:col-span-3 pl-2 md:pl-0">
                    {ctr ? (
                      <div>
                        <p className="text-sm font-medium text-[#0F172A]">
                          Fin le {ctr.endDate}
                          {ctr.daysUntilRenewal !== undefined && ctr.daysUntilRenewal <= 60 && (
                            <span className="ml-1.5 inline-flex px-2 py-0.5 rounded-full bg-[#EBF6F5] text-xs font-bold text-[#0D7377]">
                              J-{ctr.daysUntilRenewal}
                            </span>
                          )}
                        </p>
                        <p
                          className={`text-xs sm:text-sm mt-0.5 ${
                            docs.valid ? 'text-[#059669] font-medium' : 'text-[#DC2626] font-semibold'
                          }`}
                        >
                          {docs.valid ? 'Pièces validées' : 'Pièces à vérifier'}
                        </p>
                      </div>
                    ) : (
                      <span className="text-sm text-[#64748B]">Pas encore de contrat</span>
                    )}
                  </div>

                  {/* Risk + Mobile Balance Row */}
                  <div className="md:col-span-2 flex items-center justify-between md:block pl-2 md:pl-0">
                    {risk && <RiskLevelBadge level={risk.level} score={risk.score} />}
                    <span className="md:hidden text-sm tabular-nums font-bold">
                      {client.balanceDue > 0 ? (
                        <span className="text-[#DC2626]">{formatCurrency(client.balanceDue)}</span>
                      ) : (
                        <span className="text-[#059669]">À jour</span>
                      )}
                    </span>
                  </div>

                  {/* Balance (Desktop) */}
                  <div className="hidden md:block md:col-span-1 text-right tabular-nums whitespace-nowrap">
                    {client.balanceDue > 0 ? (
                      <span className="font-bold text-[#DC2626]">
                        {formatCurrency(client.balanceDue)}
                      </span>
                    ) : (
                      <span className="text-sm text-[#059669] font-semibold">À jour</span>
                    )}
                  </div>

                  {/* Status + Chevron (Desktop) */}
                  <div className="hidden md:flex md:col-span-2 items-center justify-end gap-2">
                    <ClientStatusBadge status={client.status} />
                    <ChevronRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0D7377] group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <EmptyState
            illustration="users"
            title="Aucun client trouvé"
            description="Aucun client ne correspond à votre recherche. Modifiez vos filtres ou ajoutez un nouveau client."
            actionLabel="Réinitialiser les filtres"
            onAction={() => {
              setSearch('');
              setStatusFilter('Tous');
              setRiskFilter('ALL');
            }}
          />
        )}
      </section>
    </div>
  );
};
