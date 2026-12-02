import React from 'react';
import { CreditCard, Home, Mail, Menu, Users } from 'lucide-react';
import { useGestio } from '../../context/GestioContext';
import { RoutePage } from '../../types/gestio';

interface MobileBottomNavProps {
  onOpenMoreMenu: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ onOpenMoreMenu }) => {
  const { page, navigate, metrics } = useGestio();

  const items: {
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
      id: 'paiements',
      label: 'Factures',
      icon: CreditCard,
      badge: metrics.unpaidInvoicesCount > 0 ? metrics.unpaidInvoicesCount : undefined,
      urgent: metrics.unpaidInvoicesCount > 0,
    },
  ];

  const isMoreActive = ['dossiers', 'taches', 'risque', 'parametres'].includes(page);

  return (
    <nav
      aria-label="Navigation mobile"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] shadow-[0_-4px_20px_rgba(15,23,42,0.06)] pb-safe"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.activeMatch
            ? item.activeMatch.includes(page)
            : page === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] rounded-xl cursor-pointer ${
                isActive ? 'text-[#0D7377]' : 'text-[#64748B] active:bg-[#F1F5F9]'
              }`}
            >
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-[#0D7377]" />
              )}
              <span className="relative">
                <Icon className="w-5 h-5" />
                {item.badge !== undefined && (
                  <span
                    className={`absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center ring-2 ring-white tabular-nums ${
                      item.urgent ? 'bg-[#DC2626] text-white' : 'bg-[#0D7377] text-white'
                    }`}
                  >
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </span>
              <span className={`text-[11px] leading-none ${isActive ? 'font-semibold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenMoreMenu}
          className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] rounded-xl cursor-pointer ${
            isMoreActive ? 'text-[#0D7377]' : 'text-[#64748B] active:bg-[#F1F5F9]'
          }`}
        >
          {isMoreActive && (
            <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-[#0D7377]" />
          )}
          <Menu className="w-5 h-5" />
          <span className={`text-[11px] leading-none ${isMoreActive ? 'font-semibold' : 'font-medium'}`}>
            Menu
          </span>
        </button>
      </div>
    </nav>
  );
};
