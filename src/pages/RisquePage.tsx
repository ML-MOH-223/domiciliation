import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  History,
  Info,
  Lock,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { useGestio } from '../context/GestioContext';
import { RiskCriterion, RiskLevel } from '../types/gestio';
import { ClientBadge } from '../components/ui/Avatar';
import { ClientStatusBadge, RiskLevelBadge } from '../components/ui/Badges';
import { ActionButton, EmptyState, FormField } from '../components/ui/States';

type RiskTab = 'overview' | 'history' | 'scale';

export const RisquePage: React.FC = () => {
  const {
    clients,
    riskMap,
    riskDistribution,
    activeRiskScale,
    riskScales,
    riskHistory,
    currentRole,
    openClientDetail,
    recalculateAllRisks,
    saveNewRiskScaleVersion,
    getClientById,
  } = useGestio();

  const [tab, setTab] = useState<RiskTab>('overview');
  const [levelFilter, setLevelFilter] = useState<'all' | 'high' | RiskLevel>('all');
  const [search, setSearch] = useState('');
  const [recalculating, setRecalculating] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const [draftThresholds, setDraftThresholds] = useState(activeRiskScale.thresholds);
  const [draftCriteria, setDraftCriteria] = useState<RiskCriterion[]>(activeRiskScale.criteria);
  const [newCritLabel, setNewCritLabel] = useState('');
  const [newCritPoints, setNewCritPoints] = useState('15');
  const [newCritCategory, setNewCritCategory] =
    useState<RiskCriterion['category']>('Profil & Activité');

  const totalClients = clients.length || 1;

  const sortedClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...clients]
      .filter((c) => {
        const risk = riskMap[c.id];
        if (!risk) return false;
        if (levelFilter === 'high' && risk.level !== 'orange' && risk.level !== 'rouge') {
          return false;
        }
        if (levelFilter !== 'all' && levelFilter !== 'high' && risk.level !== levelFilter) {
          return false;
        }
        if (q) {
          return (
            c.name.toLowerCase().includes(q) ||
            (c.siren?.toLowerCase().includes(q) ?? false) ||
            c.sector.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => (riskMap[b.id]?.score ?? 0) - (riskMap[a.id]?.score ?? 0));
  }, [clients, riskMap, levelFilter, search]);

  const thresholdsError =
    draftThresholds.jaune >= draftThresholds.orange ||
    draftThresholds.orange >= draftThresholds.rouge
      ? 'Les seuils doivent être croissants (Jaune < Orange < Rouge).'
      : null;

  const handleRecalculate = () => {
    setRecalculating(true);
    window.setTimeout(() => {
      recalculateAllRisks();
      setRecalculating(false);
    }, 240);
  };

  const handlePublishScale = () => {
    if (thresholdsError) return;
    setPublishing(true);
    window.setTimeout(() => {
      saveNewRiskScaleVersion(draftThresholds, draftCriteria);
      setPublishing(false);
    }, 240);
  };

  const handleAddCriterion = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCritLabel.trim().length < 3) return;
    setDraftCriteria((prev) => [
      ...prev,
      {
        id: `crit-custom-${Date.now()}`,
        label: newCritLabel.trim(),
        category: newCritCategory,
        points: Math.max(1, Number(newCritPoints) || 10),
        active: true,
      },
    ]);
    setNewCritLabel('');
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Header — One single primary CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            Suivi des risques
          </h1>
          <p className="text-sm sm:text-base text-[#475569] mt-1">
            Repérez rapidement les clients qui demandent une vérification (barème{' '}
            {activeRiskScale.version}).
          </p>
        </div>

        <ActionButton
          loading={recalculating}
          loadingLabel="Recalcul…"
          onClick={handleRecalculate}
          className="w-full sm:w-auto"
        >
          <RefreshCw className="w-4 h-4" />
          Recalculer les scores
        </ActionButton>
      </div>

      {/* Simple human disclaimer */}
      <div className="gestio-card p-4 sm:p-5 flex items-start gap-3 text-sm text-[#475569]">
        <Info className="w-5 h-5 text-[#0D7377] shrink-0 mt-0.5" />
        <p>
          <strong className="text-[#0F172A]">Outil d&apos;aide uniquement :</strong> aucune
          décision (suspension ou fin de contrat) n&apos;est prise automatiquement. Le gérant garde
          toujours la main et aucune donnée n&apos;est transmise à l&apos;extérieur.
        </p>
      </div>

      {/* 4 Level Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {(
          [
            {
              key: 'vert' as RiskLevel,
              label: 'Vert · Faible',
              range: `0 à ${activeRiskScale.thresholds.jaune - 1}`,
              count: riskDistribution.vert,
              style: 'border-[#6EE7B7] bg-[#ECFDF5] text-[#059669]',
            },
            {
              key: 'jaune' as RiskLevel,
              label: 'Jaune · Modéré',
              range: `${activeRiskScale.thresholds.jaune} à ${activeRiskScale.thresholds.orange - 1}`,
              count: riskDistribution.jaune,
              style: 'border-[#FCD34D] bg-[#FEFCE8] text-[#A16207]',
            },
            {
              key: 'orange' as RiskLevel,
              label: 'Orange · Élevé',
              range: `${activeRiskScale.thresholds.orange} à ${activeRiskScale.thresholds.rouge - 1}`,
              count: riskDistribution.orange,
              style: 'border-[#FDBA74] bg-[#FFF7ED] text-[#C2410C]',
            },
            {
              key: 'rouge' as RiskLevel,
              label: 'Rouge · Urgent',
              range: `${activeRiskScale.thresholds.rouge} à 100`,
              count: riskDistribution.rouge,
              style: 'border-[#FCA5A5] bg-[#FEF2F2] text-[#DC2626]',
            },
          ]
        ).map((card) => (
          <button
            key={card.key}
            onClick={() => {
              setTab('overview');
              setLevelFilter(card.key);
            }}
            className={`text-left rounded-3xl border p-4 sm:p-5 shadow-[0_8px_22px_-10px_rgba(15,23,42,0.14)] hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer ${card.style}`}
          >
            <p className="text-xs sm:text-sm font-bold">{card.label}</p>
            <p className="text-2xl sm:text-3xl font-bold tabular-nums mt-2">{card.count}</p>
            <p className="text-xs text-[#475569] mt-1">
              Score {card.range} · {Math.round((card.count / totalClients) * 100)} %
            </p>
          </button>
        ))}
      </div>

      {/* Main Card */}
      <section className="gestio-card overflow-hidden">
        <div className="px-4 sm:px-5 border-b border-[#E2E8F0] flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setTab('overview')}
            className={`relative py-4 px-3.5 inline-flex items-center gap-2 text-sm font-medium whitespace-nowrap cursor-pointer ${
              tab === 'overview' ? 'text-[#0D7377] font-semibold' : 'text-[#475569]'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            Clients
            {tab === 'overview' && (
              <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#0D7377] rounded-full" />
            )}
          </button>

          <button
            onClick={() => setTab('history')}
            className={`relative py-4 px-3.5 inline-flex items-center gap-2 text-sm font-medium whitespace-nowrap cursor-pointer ${
              tab === 'history' ? 'text-[#0D7377] font-semibold' : 'text-[#475569]'
            }`}
          >
            <History className="w-4 h-4" />
            Historique ({riskHistory.length})
            {tab === 'history' && (
              <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#0D7377] rounded-full" />
            )}
          </button>

          <button
            onClick={() => setTab('scale')}
            className={`relative py-4 px-3.5 inline-flex items-center gap-2 text-sm font-medium whitespace-nowrap cursor-pointer ${
              tab === 'scale' ? 'text-[#0D7377] font-semibold' : 'text-[#475569]'
            }`}
          >
            <Sliders className="w-4 h-4" />
            Barème ({activeRiskScale.version})
            {currentRole !== 'gerant' && <Lock className="w-3.5 h-3.5 text-[#64748B]" />}
            {tab === 'scale' && (
              <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#0D7377] rounded-full" />
            )}
          </button>
        </div>

        {/* TAB 1: CLIENTS */}
        {tab === 'overview' && (
          <div>
            <div className="p-5 border-b border-[#F1F5F9] flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Chercher un client ou une activité…"
                  className="w-full h-11 pl-11 pr-4 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-base focus:outline-none focus:bg-white focus:border-[#0D7377]"
                />
              </div>

              <div className="max-w-full overflow-x-auto no-scrollbar">
                <div className="inline-flex items-center p-1 rounded-2xl bg-[#EEF3F6] border border-[#E2E8F0]">
                  {(
                    [
                      ['all', 'Tous'],
                      ['high', 'À surveiller'],
                      ['rouge', 'Rouge'],
                      ['orange', 'Orange'],
                      ['jaune', 'Jaune'],
                      ['vert', 'Vert'],
                    ] as const
                  ).map(([k, lbl]) => (
                    <button
                      key={k}
                      onClick={() => setLevelFilter(k)}
                      className={`px-3.5 py-1.5 rounded-xl text-sm font-medium whitespace-nowrap cursor-pointer ${
                        levelFilter === k
                          ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {sortedClients.length > 0 ? (
              <div className="gestio-list-well p-3 sm:p-4 space-y-2.5">
                <div className="hidden md:grid md:grid-cols-12 gap-4 px-5 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B]">
                  <span className="col-span-4">Client</span>
                  <span className="col-span-5">Points d&apos;alerte détectés</span>
                  <span className="col-span-3 text-right">Niveau &amp; Score</span>
                </div>

                {sortedClients.map((client) => {
                  const risk = riskMap[client.id];
                  const accent =
                    risk.level === 'rouge'
                      ? 'bg-[#DC2626]'
                      : risk.level === 'orange'
                        ? 'bg-[#EA580C]'
                        : risk.level === 'jaune'
                          ? 'bg-[#CA8A04]'
                          : 'bg-[#059669]';
                  return (
                    <div
                      key={client.id}
                      onClick={() => openClientDetail(client.id)}
                      className="gestio-row-card relative overflow-hidden p-4 md:px-5 md:py-4 grid grid-cols-1 md:grid-cols-12 md:items-center gap-3 md:gap-4 cursor-pointer group"
                    >
                      <span className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${accent}`} />

                      <div className="md:col-span-4 pl-2 flex items-center gap-3.5 min-w-0">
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
                          <div className="mt-0.5">
                            <ClientStatusBadge status={client.status} />
                          </div>
                        </div>
                      </div>

                      <div className="md:col-span-5 pl-2 md:pl-0">
                        <p className="text-sm text-[#475569]">
                          {risk.triggeredCriteria.length > 0
                            ? risk.triggeredCriteria.map((c) => c.label).slice(0, 2).join(' · ')
                            : 'Aucun point d’alerte identifié'}
                        </p>
                      </div>

                      <div className="md:col-span-3 pl-2 md:pl-0 flex items-center justify-between md:justify-end gap-3 shrink-0">
                        <RiskLevelBadge level={risk.level} score={risk.score} />
                        <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0D7377] group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                illustration="shield"
                title="Aucun client dans ce niveau"
                description="Bonne nouvelle ou filtre trop précis : essayez d'afficher tous les clients."
                actionLabel="Afficher tous les clients"
                onAction={() => {
                  setLevelFilter('all');
                  setSearch('');
                }}
              />
            )}
          </div>
        )}

        {/* TAB 2: HISTORY */}
        {tab === 'history' && (
          <div className="gestio-list-well p-3 sm:p-4 space-y-2.5">
            {riskHistory.map((h) => {
              const client = getClientById(h.clientId);
              return (
                <div
                  key={h.id}
                  className="gestio-row-card p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-base font-semibold text-[#0F172A]">
                      {client?.name}{' '}
                      <span className="text-sm font-bold text-[#0D7377] ml-2 tabular-nums">
                        {h.previousScore} → {h.newScore}
                      </span>
                    </p>
                    <p className="text-sm text-[#475569] mt-0.5">{h.trigger}</p>
                    {h.reason && <p className="text-sm text-[#64748B] italic">{h.reason}</p>}
                  </div>
                  <span className="text-xs text-[#64748B] shrink-0">
                    {h.authorName} · {h.dateLabel} ({h.scaleVersion})
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: BARÈME (GÉRANT ONLY) */}
        {tab === 'scale' && (
          <div className="p-6">
            {currentRole !== 'gerant' ? (
              <EmptyState
                illustration="shield"
                title="Réservé au gérant"
                description="Seul le gérant peut consulter et modifier les règles de calcul du barème de risque."
              />
            ) : (
              <div className="space-y-6">
                <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-[#0F172A]">
                        Seuils des 4 niveaux (0 à 100)
                      </h3>
                      <p className="text-sm text-[#475569]">
                        Version en cours : <strong>{activeRiskScale.version}</strong>
                      </p>
                    </div>
                    <ActionButton
                      disabled={Boolean(thresholdsError)}
                      loading={publishing}
                      loadingLabel="Publication…"
                      onClick={handlePublishScale}
                    >
                      <Save className="w-4 h-4" />
                      Enregistrer la nouvelle version
                    </ActionButton>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <FormField label="Début Jaune">
                      <input
                        type="number"
                        min={5}
                        max={80}
                        value={draftThresholds.jaune}
                        onChange={(e) =>
                          setDraftThresholds((t) => ({ ...t, jaune: Number(e.target.value) }))
                        }
                        className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#CBD5E1] text-base font-bold tabular-nums"
                      />
                    </FormField>
                    <FormField label="Début Orange">
                      <input
                        type="number"
                        min={10}
                        max={90}
                        value={draftThresholds.orange}
                        onChange={(e) =>
                          setDraftThresholds((t) => ({ ...t, orange: Number(e.target.value) }))
                        }
                        className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#CBD5E1] text-base font-bold tabular-nums"
                      />
                    </FormField>
                    <FormField label="Début Rouge">
                      <input
                        type="number"
                        min={20}
                        max={99}
                        value={draftThresholds.rouge}
                        onChange={(e) =>
                          setDraftThresholds((t) => ({ ...t, rouge: Number(e.target.value) }))
                        }
                        className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#CBD5E1] text-base font-bold tabular-nums"
                      />
                    </FormField>
                  </div>

                  {thresholdsError && (
                    <p role="alert" className="text-sm font-medium text-[#DC2626]">
                      {thresholdsError}
                    </p>
                  )}
                </div>

                <div className="border border-[#E2E8F0] rounded-2xl divide-y divide-[#F1F5F9]">
                  {draftCriteria.map((crit) => (
                    <div
                      key={crit.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={crit.active}
                          onChange={() =>
                            setDraftCriteria((prev) =>
                              prev.map((c) =>
                                c.id === crit.id ? { ...c, active: !c.active } : c
                              )
                            )
                          }
                          className="w-4.5 h-4.5 rounded text-[#0D7377]"
                        />
                        <span
                          className={`text-sm ${
                            crit.active ? 'font-medium text-[#0F172A]' : 'text-[#94A3B8] line-through'
                          }`}
                        >
                          {crit.label}
                        </span>
                      </label>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-sm text-[#64748B]">Points</span>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={crit.points}
                          onChange={(e) =>
                            setDraftCriteria((prev) =>
                              prev.map((c) =>
                                c.id === crit.id
                                  ? { ...c, points: Math.max(0, Number(e.target.value) || 0) }
                                  : c
                              )
                            )
                          }
                          className="w-20 h-10 px-2 rounded-xl border border-[#CBD5E1] text-sm font-bold text-center tabular-nums"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleAddCriterion}
                  className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row gap-3"
                >
                  <input
                    value={newCritLabel}
                    onChange={(e) => setNewCritLabel(e.target.value)}
                    placeholder="Ajouter un critère (ex. Pays à surveiller)…"
                    className="flex-1 h-11 px-4 rounded-xl bg-white border border-[#CBD5E1] text-base"
                  />
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={newCritPoints}
                    onChange={(e) => setNewCritPoints(e.target.value)}
                    className="w-full sm:w-24 h-11 px-3 rounded-xl bg-white border border-[#CBD5E1] text-base text-center tabular-nums"
                  />
                  <ActionButton
                    type="submit"
                    variant="secondary"
                    disabled={newCritLabel.trim().length < 3}
                  >
                    <Plus className="w-4 h-4" />
                    Ajouter
                  </ActionButton>
                </form>

                <div className="text-sm text-[#64748B]">
                  Versions enregistrées :{' '}
                  {riskScales.map((s) => `${s.version} (${s.effectiveDate})`).join(' · ')}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
