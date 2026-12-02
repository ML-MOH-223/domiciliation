import React, { useMemo, useState } from 'react';
import { Columns3, List, Lock, Plus, Search } from 'lucide-react';
import { useGestio } from '../context/GestioContext';
import { DossierCategory, DossierStatus } from '../types/gestio';
import { areMandatoryDocsValidated } from '../utils/riskEngine';
import { ClientBadge, TeamAvatar } from '../components/ui/Avatar';
import { CategoryIconBox, DossierStatusBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/States';

const STATUS_COLUMNS: DossierStatus[] = [
  'En cours',
  'En attente client',
  'En revue',
  'Clôturé',
];

export const DossiersPage: React.FC = () => {
  const {
    dossiers,
    documents,
    metrics,
    openClientDetail,
    openNewDossierModal,
    setSelectedDossierId,
    updateDossierStatus,
    getClientById,
    getMemberById,
  } = useGestio();

  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Tous' | DossierStatus>('Tous');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | DossierCategory>('ALL');

  const filteredDossiers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dossiers.filter((d) => {
      if (statusFilter !== 'Tous' && d.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && d.category !== categoryFilter) return false;
      if (q) {
        const client = getClientById(d.clientId);
        return (
          d.title.toLowerCase().includes(q) ||
          d.code.toLowerCase().includes(q) ||
          (client?.name.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
  }, [dossiers, search, statusFilter, categoryFilter, getClientById]);

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">Dossiers</h1>
          <p className="text-sm sm:text-base text-[#475569] mt-1">
            {metrics.openDossiersCount} dossiers ouverts — ouvrez un dossier pour cocher ses étapes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
          <div className="inline-flex items-center p-1 rounded-xl bg-white border border-[#CBD5E1]">
            <button
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium cursor-pointer ${
                viewMode === 'list' ? 'bg-[#EBF6F5] text-[#0D7377] font-semibold' : 'text-[#475569]'
              }`}
            >
              <List className="w-4 h-4" />
              Liste
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium cursor-pointer ${
                viewMode === 'kanban'
                  ? 'bg-[#EBF6F5] text-[#0D7377] font-semibold'
                  : 'text-[#475569]'
              }`}
            >
              <Columns3 className="w-4 h-4" />
              Tableau
            </button>
          </div>

          <button
            onClick={() => openNewDossierModal(null)}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 h-11 px-4 sm:px-5 rounded-xl bg-[#0D7377] hover:bg-[#0A5D61] text-white text-sm font-semibold shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Créer un dossier
          </button>
        </div>
      </div>

      <div className="gestio-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div className="relative flex-1 lg:max-w-md">
          <Search className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Chercher un dossier ou un client…"
            className="w-full h-11 pl-11 pr-4 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-base focus:outline-none focus:bg-white focus:border-[#0D7377]"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="max-w-full overflow-x-auto no-scrollbar">
            <div className="inline-flex items-center p-1 rounded-2xl bg-[#EEF3F6] border border-[#E2E8F0]">
              {(['Tous', 'En cours', 'En attente client', 'En revue', 'Clôturé'] as const).map(
                (st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3.5 py-1.5 rounded-xl text-sm font-medium whitespace-nowrap cursor-pointer ${
                      statusFilter === st
                        ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {st === 'Clôturé' ? 'Terminés' : st === 'En revue' ? 'À valider' : st}
                  </button>
                )
              )}
            </div>
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | DossierCategory)}
            className="h-11 px-3.5 rounded-xl bg-white border border-[#CBD5E1] text-sm font-medium text-[#334155] w-full sm:w-auto"
          >
            <option value="ALL">Tous les types</option>
            <option value="Nouvelle domiciliation">Nouvelle domiciliation</option>
            <option value="Renouvellement">Renouvellement</option>
            <option value="Résiliation">Résiliation</option>
            <option value="Changement de situation">Changement de situation</option>
          </select>
        </div>
      </div>

      {filteredDossiers.length === 0 ? (
        <div className="gestio-card">
          <EmptyState
            illustration="folder"
            title="Aucun dossier trouvé"
            description="Modifiez vos filtres ou créez un nouveau dossier pour un client."
            actionLabel="Créer un dossier"
            onAction={() => openNewDossierModal(null)}
          />
        </div>
      ) : viewMode === 'list' ? (
        <section className="gestio-card overflow-hidden">
          <div className="gestio-list-well p-3 sm:p-4 space-y-2.5">
            <div className="hidden md:grid md:grid-cols-12 gap-4 px-5 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B]">
              <span className="col-span-6">Dossier &amp; Client</span>
              <span className="col-span-3">Progression</span>
              <span className="col-span-3 text-right">Statut &amp; Responsable</span>
            </div>

            {filteredDossiers.map((dossier) => {
              const client = getClientById(dossier.clientId);
              const owner = getMemberById(dossier.ownerId);
              const done = dossier.steps.filter((s) => s.completed).length;
              const total = dossier.steps.length || 1;
              const pct = Math.round((done / total) * 100);
              const docs = areMandatoryDocsValidated(dossier.clientId, documents);
              const hasLock =
                !docs.valid && dossier.steps.some((s) => s.requiresValidatedDocs && !s.completed);
              const accent =
                dossier.status === 'Clôturé'
                  ? 'bg-[#059669]'
                  : hasLock
                    ? 'bg-[#DC2626]'
                    : dossier.status === 'En attente client'
                      ? 'bg-[#D97706]'
                      : 'bg-[#0D7377]';

              return (
                <div
                  key={dossier.id}
                  onClick={() => setSelectedDossierId(dossier.id)}
                  className="gestio-row-card relative overflow-hidden p-4 md:px-5 md:py-4 grid grid-cols-1 md:grid-cols-12 md:items-center gap-3.5 md:gap-4 cursor-pointer group"
                >
                  <span className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${accent}`} />

                  <div className="md:col-span-6 pl-2 flex items-start gap-3.5 min-w-0">
                    <CategoryIconBox category={dossier.category} status={dossier.status} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-base font-bold text-[#0F172A] group-hover:text-[#0D7377]">
                          {dossier.title}
                        </p>
                        {hasLock && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF2F2] text-[#DC2626] text-xs font-semibold">
                            <Lock className="w-3 h-3" />
                            Pièces requises
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#64748B] mt-1">
                        {client && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openClientDetail(client.id);
                            }}
                            className="font-semibold text-[#0D7377] hover:underline cursor-pointer"
                          >
                            {client.name}
                          </button>
                        )}
                        <span className="mx-2">·</span>
                        <span className={dossier.isUrgent ? 'text-[#DC2626] font-semibold' : ''}>
                          {dossier.dueLabel}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="md:col-span-3 pl-2 md:pl-0">
                    <div className="flex justify-between text-xs text-[#64748B] mb-1.5">
                      <span>Étapes</span>
                      <strong className="text-[#0F172A] tabular-nums">
                        {done}/{total} ({pct} %)
                      </strong>
                    </div>
                    <div className="h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          dossier.status === 'Clôturé' ? 'bg-[#059669]' : 'bg-[#0D7377]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="md:col-span-3 pl-2 md:pl-0 flex items-center justify-between md:justify-end gap-3 shrink-0">
                    <DossierStatusBadge status={dossier.status} />
                    <TeamAvatar member={owner} size="sm" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <div className="flex md:grid md:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 items-start overflow-x-auto pb-2 snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0">
          {STATUS_COLUMNS.map((colStatus) => {
            const colDossiers = filteredDossiers.filter((d) => d.status === colStatus);
            return (
              <div
                key={colStatus}
                className="min-w-[280px] sm:min-w-[300px] md:min-w-0 snap-start bg-[#E7EEF3]/80 rounded-3xl border border-[#CBD5E1]/80 p-3.5 space-y-3"
              >
                <div className="flex items-center justify-between px-1.5">
                  <DossierStatusBadge status={colStatus} />
                  <span className="px-2 py-0.5 rounded-full bg-white text-xs font-bold text-[#475569] tabular-nums shadow-2xs">
                    {colDossiers.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {colDossiers.map((dossier) => {
                    const client = getClientById(dossier.clientId);
                    const done = dossier.steps.filter((s) => s.completed).length;
                    const total = dossier.steps.length || 1;
                    return (
                      <div
                        key={dossier.id}
                        onClick={() => setSelectedDossierId(dossier.id)}
                        className="gestio-row-card p-4 cursor-pointer space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#64748B]">
                            {dossier.code}
                          </span>
                          <select
                            value={dossier.status}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) =>
                              updateDossierStatus(dossier.id, e.target.value as DossierStatus)
                            }
                            className="text-xs text-[#334155] bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg px-2 py-1 cursor-pointer"
                          >
                            {STATUS_COLUMNS.map((s) => (
                              <option key={s} value={s}>
                                {s === 'Clôturé' ? 'Terminé' : s}
                              </option>
                            ))}
                          </select>
                        </div>
                        <p className="text-sm font-semibold text-[#0F172A] leading-snug">
                          {dossier.title}
                        </p>
                        {client && (
                          <div className="flex items-center gap-2">
                            <ClientBadge
                              initials={client.initials}
                              bg={client.avatarBg}
                              text={client.avatarText}
                              size="sm"
                            />
                            <span className="text-sm text-[#475569] truncate">{client.name}</span>
                          </div>
                        )}
                        <p className="text-xs text-[#64748B] tabular-nums">
                          Étapes : {done} sur {total}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
