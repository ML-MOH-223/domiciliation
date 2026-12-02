import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  FileText,
  FolderOpen,
  FolderPlus,
  Mail,
  Receipt,
  Search,
  ShieldAlert,
  UserPlus,
  X,
} from 'lucide-react';
import { useGestio } from '../../context/GestioContext';
import { formatCurrency } from '../../utils/format';
import { ClientBadge } from '../ui/Avatar';
import {
  DossierStatusBadge,
  InvoiceStatusBadge,
  MailStatusBadge,
  RiskLevelBadge,
} from '../ui/Badges';

export const CommandPalette: React.FC = () => {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    clients,
    dossiers,
    invoices,
    mailItems,
    getClientRisk,
    openClientDetail,
    setSelectedDossierId,
    setPreviewInvoiceId,
    navigate,
    setNewClientModalOpen,
    openNewDossierModal,
    setNewInvoiceModalOpen,
  } = useGestio();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [commandPaletteOpen]);

  const q = query.trim().toLowerCase();

  const matchedClients = useMemo(
    () =>
      clients
        .filter(
          (c) =>
            !q ||
            c.name.toLowerCase().includes(q) ||
            c.code.toLowerCase().includes(q) ||
            (c.siren?.toLowerCase().includes(q) ?? false) ||
            c.city.toLowerCase().includes(q) ||
            c.primaryContactName.toLowerCase().includes(q)
        )
        .slice(0, 4),
    [clients, q]
  );

  const matchedMail = useMemo(
    () =>
      mailItems
        .filter(
          (m) =>
            !q ||
            m.reference.toLowerCase().includes(q) ||
            m.sender.toLowerCase().includes(q) ||
            m.type.toLowerCase().includes(q) ||
            m.status.toLowerCase().includes(q)
        )
        .slice(0, 3),
    [mailItems, q]
  );

  const matchedDossiers = useMemo(
    () =>
      dossiers
        .filter(
          (d) =>
            !q ||
            d.title.toLowerCase().includes(q) ||
            d.code.toLowerCase().includes(q) ||
            d.category.toLowerCase().includes(q)
        )
        .slice(0, 3),
    [dossiers, q]
  );

  const matchedInvoices = useMemo(
    () =>
      invoices
        .filter((inv) => {
          if (!q) return false;
          const client = clients.find((c) => c.id === inv.clientId);
          return (
            inv.number.toLowerCase().includes(q) ||
            (client?.name.toLowerCase().includes(q) ?? false)
          );
        })
        .slice(0, 3),
    [invoices, clients, q]
  );

  if (!commandPaletteOpen) return null;

  const close = () => setCommandPaletteOpen(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-4 sm:pt-[10vh] px-3 sm:px-4 bg-slate-900/40 backdrop-blur-[2px]"
      onClick={close}
    >
      <div
        className="w-full max-w-xl bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 h-14 border-b border-[#E8EDF3]">
          <Search className="w-4.5 h-4.5 text-[#0D7377] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Client, SIREN, courrier, dossier, facture…"
            className="flex-1 min-w-0 text-base sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none bg-transparent"
          />
          <button
            onClick={close}
            className="p-2 rounded-lg text-[#94A3B8] hover:text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
            aria-label="Fermer la recherche"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[70dvh] sm:max-h-[62vh] overflow-y-auto p-2 space-y-3">
          {!q && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Actions rapides domiciliation
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mt-1">
                <button
                  onClick={() => {
                    close();
                    navigate('courrier');
                  }}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#EDF7F6] text-left text-[13px] font-medium text-[#0F172A] cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-[#0D7377]" />
                  Enregistrer un courrier
                </button>
                <button
                  onClick={() => {
                    close();
                    setNewClientModalOpen(true);
                  }}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#EDF7F6] text-left text-[13px] font-medium text-[#0F172A] cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 text-[#0D7377]" />
                  Nouveau client
                </button>
                <button
                  onClick={() => {
                    close();
                    openNewDossierModal(null);
                  }}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#EDF7F6] text-left text-[13px] font-medium text-[#0F172A] cursor-pointer"
                >
                  <FolderPlus className="w-4 h-4 text-[#0D7377]" />
                  Nouveau dossier
                </button>
                <button
                  onClick={() => {
                    close();
                    navigate('risque');
                  }}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#FEF2F2] text-left text-[13px] font-medium text-[#0F172A] cursor-pointer"
                >
                  <ShieldAlert className="w-4 h-4 text-[#DC2626]" />
                  Suivi du risque &amp; Barème
                </button>
                <button
                  onClick={() => {
                    close();
                    setNewInvoiceModalOpen(true);
                  }}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#EDF7F6] text-left text-[13px] font-medium text-[#0F172A] cursor-pointer"
                >
                  <Receipt className="w-4 h-4 text-[#0D7377]" />
                  Nouvelle facture
                </button>
              </div>
            </div>
          )}

          {matchedClients.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Clients domiciliés
              </p>
              <div className="space-y-0.5 mt-0.5">
                {matchedClients.map((client) => {
                  const risk = getClientRisk(client.id);
                  return (
                    <button
                      key={client.id}
                      onClick={() => {
                        close();
                        openClientDetail(client.id);
                      }}
                      className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl hover:bg-[#F8FAFC] text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ClientBadge
                          initials={client.initials}
                          bg={client.avatarBg}
                          text={client.avatarText}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="text-[13px] font-medium text-[#0F172A] truncate">
                            {client.name}
                          </p>
                          <p className="text-[11.5px] text-[#64748B] truncate">
                            {client.legalForm} · SIREN {client.siren || '—'} · {client.city}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <RiskLevelBadge level={risk.level} score={risk.score} />
                        <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] opacity-0 group-hover:opacity-100" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {matchedMail.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Courrier
              </p>
              <div className="space-y-0.5 mt-0.5">
                {matchedMail.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      close();
                      navigate('courrier');
                    }}
                    className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl hover:bg-[#F8FAFC] text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-md bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                        <Mail className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-[#0F172A] truncate">
                          {m.reference} — {m.sender}
                        </p>
                        <p className="text-[11.5px] text-[#64748B] truncate">
                          {m.type} · {m.receivedDate}
                        </p>
                      </div>
                    </div>
                    <MailStatusBadge status={m.status} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedDossiers.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Dossiers
              </p>
              <div className="space-y-0.5 mt-0.5">
                {matchedDossiers.map((dossier) => (
                  <button
                    key={dossier.id}
                    onClick={() => {
                      close();
                      setSelectedDossierId(dossier.id);
                    }}
                    className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl hover:bg-[#F8FAFC] text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-md bg-[#F1F5F9] text-[#475569] flex items-center justify-center shrink-0">
                        <FolderOpen className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-[#0F172A] truncate">
                          {dossier.title}
                        </p>
                        <p className="text-[11.5px] text-[#64748B] truncate">
                          {dossier.code} · {dossier.category}
                        </p>
                      </div>
                    </div>
                    <DossierStatusBadge status={dossier.status} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedInvoices.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Factures &amp; Avoirs
              </p>
              <div className="space-y-0.5 mt-0.5">
                {matchedInvoices.map((inv) => {
                  const client = clients.find((c) => c.id === inv.clientId);
                  return (
                    <button
                      key={inv.id}
                      onClick={() => {
                        close();
                        setPreviewInvoiceId(inv.id);
                      }}
                      className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl hover:bg-[#F8FAFC] text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-md bg-[#F1F5F9] text-[#475569] flex items-center justify-center shrink-0">
                          <FileText className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-medium text-[#0F172A] truncate">
                            {inv.number} — {client?.name}
                          </p>
                          <p className="text-[11.5px] text-[#64748B] tabular-nums">
                            {formatCurrency(inv.amount)} · Échéance {inv.dueDate}
                          </p>
                        </div>
                      </div>
                      <InvoiceStatusBadge status={inv.status} />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="px-4 py-2.5 bg-[#F8FAFC] border-t border-[#E8EDF3] flex items-center justify-between text-[11px] text-[#64748B]">
          <span>Recherche multi-modules Gestio</span>
          <span>ESC pour fermer</span>
        </div>
      </div>
    </div>
  );
};
