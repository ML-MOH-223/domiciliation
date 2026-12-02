import React from 'react';
import {
  CheckSquare,
  CreditCard,
  Folder,
  Home,
  LogOut,
  Mail,
  Settings,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { useGestio } from '../../context/GestioContext';
import { useAuth } from '../../context/AuthContext';
import { RoutePage } from '../../types/gestio';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const GestioLogo: React.FC = () => (
  <div className="flex items-center gap-3 select-none">
    <div className="w-9 h-9 rounded-xl bg-[#0D7377] flex items-center justify-center shadow-xs">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M12 3L3 7.5L12 12L21 7.5L12 3Z" fill="#FFFFFF" />
        <path
          d="M3 12L12 16.5L21 12"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.88"
        />
        <path
          d="M3 16.5L12 21L21 16.5"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.68"
        />
      </svg>
    </div>
    <div>
      <span className="text-lg font-bold tracking-tight text-[#0F172A] block leading-none">
        Gestio
      </span>
      <span className="text-xs font-medium text-[#64748B]">Domiciliation</span>
    </div>
  </div>
);

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { page, navigate, metrics, teamMembers, firmName, pushToast } = useGestio();
  const { logout } = useAuth();

  const handleNav = (target: RoutePage) => {
    navigate(target);
    onCloseMobile();
  };

  const handleLogout = () => {
    onCloseMobile();
    logout();
    pushToast('Vous êtes déconnecté', 'À bientôt sur Gestio.', 'info');
  };

  // Clear, everyday French navigation labels (max 1–2 words)
  const navItems: {
    id: RoutePage;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
    urgent?: boolean;
    activeMatch?: RoutePage[];
  }[] = [
    { id: 'dashboard', label: 'Accueil', icon: Home },
    {
      id: 'clients',
      label: 'Clients',
      icon: Users,
      badge: metrics.activeClientsCount,
      activeMatch: ['clients', 'client-detail'],
    },
    {
      id: 'courrier',
      label: 'Courrier',
      icon: Mail,
      badge: metrics.pendingMailCount > 0 ? metrics.pendingMailCount : undefined,
      urgent: metrics.unassignedMailCount > 0,
    },
    {
      id: 'dossiers',
      label: 'Dossiers',
      icon: Folder,
      badge: metrics.openDossiersCount > 0 ? metrics.openDossiersCount : undefined,
    },
    {
      id: 'taches',
      label: 'Tâches',
      icon: CheckSquare,
      badge: metrics.overdueTasksCount > 0 ? metrics.overdueTasksCount : undefined,
      urgent: metrics.overdueTasksCount > 0,
    },
    {
      id: 'paiements',
      label: 'Factures',
      icon: CreditCard,
      badge: metrics.unpaidInvoicesCount > 0 ? metrics.unpaidInvoicesCount : undefined,
      urgent: metrics.unpaidInvoicesCount > 0,
    },
    {
      id: 'risque',
      label: 'Risques',
      icon: ShieldAlert,
      badge: metrics.highRiskCount > 0 ? metrics.highRiskCount : undefined,
      urgent: metrics.highRiskCount > 0,
    },
  ];

  const activeCount = teamMembers.filter((m) => m.active).length;

  const content = (
    <aside className="w-[260px] lg:w-[252px] max-w-[85vw] h-full bg-white border-r border-[#E2E8F0] flex flex-col justify-between select-none overflow-hidden">
      <div className="flex-1 min-h-0 flex flex-col">
        <div className="h-16 sm:h-[72px] px-5 flex items-center justify-between border-b border-[#F1F5F9] shrink-0">
          <button onClick={() => handleNav('dashboard')} className="cursor-pointer text-left">
            <GestioLogo />
          </button>
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-2.5 rounded-xl text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
            aria-label="Fermer le menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-3.5 py-4 sm:py-5 flex-1 overflow-y-auto">
          <nav className="space-y-1" aria-label="Menu principal">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.activeMatch
                ? item.activeMatch.includes(page)
                : page === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-[15px] font-medium cursor-pointer ${
                    isActive
                      ? 'bg-[#EBF6F5] text-[#0D7377] font-semibold'
                      : 'text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-[#0D7377]" />
                  )}
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-5 h-5 shrink-0 ${
                        isActive ? 'text-[#0D7377]' : 'text-[#64748B]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold tabular-nums shrink-0 ${
                        item.urgent
                          ? 'bg-[#FEF2F2] text-[#DC2626]'
                          : isActive
                            ? 'bg-white text-[#0D7377]'
                            : 'bg-[#F1F5F9] text-[#475569]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="my-5 border-t border-[#F1F5F9]" />

          <div className="space-y-1">
            <button
              onClick={() => handleNav('parametres')}
              aria-current={page === 'parametres' ? 'page' : undefined}
              className={`relative w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-[15px] font-medium cursor-pointer ${
                page === 'parametres'
                  ? 'bg-[#EBF6F5] text-[#0D7377] font-semibold'
                  : 'text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
              }`}
            >
              {page === 'parametres' && (
                <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-[#0D7377]" />
              )}
              <Settings
                className={`w-5 h-5 shrink-0 ${
                  page === 'parametres' ? 'text-[#0D7377]' : 'text-[#64748B]'
                }`}
              />
              <span>Réglages</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-[15px] font-medium text-[#475569] hover:bg-[#FEF2F2] hover:text-[#DC2626] group cursor-pointer"
            >
              <LogOut className="w-5 h-5 shrink-0 text-[#64748B] group-hover:text-[#DC2626]" />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom concise firm status */}
      <div className="p-4 border-t border-[#F1F5F9] shrink-0 pb-safe">
        <button
          onClick={() => handleNav('parametres')}
          className="w-full text-left p-3.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EBF6F5] border border-[#E2E8F0] cursor-pointer"
        >
          <p className="text-sm font-semibold text-[#0F172A] truncate">{firmName}</p>
          <p className="text-xs text-[#64748B] mt-0.5">{activeCount} membres actifs</p>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block fixed inset-y-0 left-0 z-30 w-[252px]">{content}</div>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
};
