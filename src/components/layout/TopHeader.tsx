import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bell,
  BellRing,
  CheckCheck,
  CheckSquare,
  ChevronDown,
  CreditCard,
  FolderOpen,
  KeyRound,
  LogOut,
  Mail,
  Menu,
  RotateCcw,
  Search,
  Send,
  Settings,
  Shield,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { useGestio } from '../../context/GestioContext';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/gestio';
import { TeamAvatar } from '../ui/Avatar';

interface TopHeaderProps {
  onOpenMobileMenu: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ onOpenMobileMenu }) => {
  const {
    setCommandPaletteOpen,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    navigate,
    openSettingsTab,
    openClientDetail,
    getMemberById,
    resetDemoData,
    pushPermission,
    pushSettings,
    enablePushNotifications,
    sendTestPush,
    currentRole,
    setCurrentRole,
    pushToast,
  } = useGestio();
  const { user, logout } = useAuth();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const headerRef = useRef<HTMLDivElement>(null);
  const fallbackMember = getMemberById(
    user?.memberId || (currentRole === 'collaborateur' ? 'thomas' : 'camille')
  );
  const displayName = user?.name || fallbackMember.name;
  const displayEmail = user?.email || fallbackMember.email;
  const displayRoleLabel =
    user?.role === 'gerant' && currentRole !== 'gerant'
      ? `Aperçu : ${currentRole === 'collaborateur' ? 'Équipe' : 'Client'}`
      : user?.roleLabel || (currentRole === 'collaborateur' ? 'Équipe' : 'Gérante');
  const canPreviewRoles = user?.role === 'gerant';
  const unreadCount = notifications.filter((n) => !n.read).length;
  const isBrowserPushActive = pushPermission === 'granted' && pushSettings.enabled;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-20 h-16 sm:h-[72px] bg-white/95 backdrop-blur-xs border-b border-[#E2E8F0] px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2.5 sm:gap-4"
    >
      {/* Search Bar */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 max-w-md">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2.5 -ml-1 rounded-xl text-[#334155] hover:bg-[#F1F5F9] shrink-0 cursor-pointer"
          aria-label="Ouvrir le menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="w-full min-w-0 flex items-center justify-between gap-2 sm:gap-3 h-10 sm:h-11 px-3 sm:px-4 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-left cursor-pointer group"
        >
          <span className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <Search className="w-4 h-4 text-[#64748B] shrink-0" />
            <span className="text-sm text-[#64748B] truncate">
              <span className="sm:hidden">Rechercher…</span>
              <span className="hidden sm:inline">Rechercher un client, courrier ou facture…</span>
            </span>
          </span>
          <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-xs font-medium text-[#64748B] bg-white border border-[#E2E8F0] rounded-md shrink-0">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Clean Role Preview Switcher (Gerant only) */}
        {canPreviewRoles && (
          <div
            className="hidden md:inline-flex items-center p-1 rounded-xl bg-[#F1F5F9] text-xs"
            role="group"
            aria-label="Vue par rôle"
          >
            {(
              [
                ['gerant', 'Gérant'],
                ['collaborateur', 'Équipe'],
                ['client', 'Vue client'],
              ] as [UserRole, string][]
            ).map(([roleKey, label]) => (
              <button
                key={roleKey}
                onClick={() => setCurrentRole(roleKey)}
                className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
                  currentRole === roleKey
                    ? 'bg-white text-[#0D7377] font-semibold shadow-2xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
            className="relative w-10 h-10 rounded-xl flex items-center justify-center text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
            aria-label="Alertes et notifications"
          >
            {isBrowserPushActive ? (
              <BellRing className="w-5 h-5 text-[#0D7377]" />
            ) : (
              <Bell className="w-5 h-5" />
            )}
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-[20px] px-1 rounded-full bg-[#DC2626] text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white tabular-nums">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="fixed left-3 right-3 top-[68px] sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-[420px] bg-white rounded-2xl border border-[#E2E8F0] shadow-xl overflow-hidden animate-modal-in z-40">
              <div className="px-5 py-3.5 border-b border-[#F1F5F9] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-base font-semibold text-[#0F172A]">Alertes</span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-[#FEF2F2] text-[#DC2626] tabular-nums">
                      {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-sm font-medium text-[#0D7377] hover:underline cursor-pointer"
                  >
                    <CheckCheck className="w-4 h-4" />
                    Tout lire
                  </button>
                )}
              </div>

              <div className="px-5 py-3 bg-[#F4FAFA] border-b border-[#E6F2F1] flex items-center justify-between gap-2">
                {isBrowserPushActive ? (
                  <>
                    <span className="text-sm font-medium text-[#059669] flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#059669]" />
                      Alertes bureau actives
                    </span>
                    <button
                      onClick={() => void sendTestPush('mail')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#CBE5E3] text-xs font-semibold text-[#0D7377] cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Tester
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-sm text-[#334155]">Activer les alertes sur l&apos;écran</span>
                    <button
                      onClick={() => void enablePushNotifications()}
                      className="px-3 py-1.5 rounded-lg bg-[#0D7377] hover:bg-[#0A5D61] text-white text-xs font-semibold cursor-pointer"
                    >
                      Activer
                    </button>
                  </>
                )}
              </div>

              <div className="divide-y divide-[#F1F5F9] max-h-80 overflow-y-auto">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => {
                      markNotificationRead(n.id);
                      setNotifOpen(false);
                      if (n.targetClientId) openClientDetail(n.targetClientId);
                      else navigate(n.targetPage);
                    }}
                    className={`w-full text-left px-5 py-3.5 hover:bg-[#F8FAFC] flex items-start gap-3 cursor-pointer ${
                      !n.read ? 'bg-[#EBF6F5]/45' : ''
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        n.type === 'alert' || n.type === 'risk'
                          ? 'bg-[#FEF2F2] text-[#DC2626]'
                          : n.type === 'payment'
                            ? 'bg-[#ECFDF5] text-[#059669]'
                            : 'bg-[#EBF6F5] text-[#0D7377]'
                      }`}
                    >
                      {n.type === 'risk' ? (
                        <ShieldAlert className="w-4.5 h-4.5" />
                      ) : n.type === 'mail' ? (
                        <Mail className="w-4.5 h-4.5" />
                      ) : n.type === 'alert' ? (
                        <AlertCircle className="w-4.5 h-4.5" />
                      ) : n.type === 'payment' ? (
                        <CreditCard className="w-4.5 h-4.5" />
                      ) : n.type === 'dossier' ? (
                        <FolderOpen className="w-4.5 h-4.5" />
                      ) : (
                        <CheckSquare className="w-4.5 h-4.5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A] leading-snug">{n.title}</p>
                      <p className="text-sm text-[#475569] mt-0.5 line-clamp-2">{n.subtitle}</p>
                      <p className="text-xs text-[#64748B] mt-1">{n.time}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#F1F5F9] flex justify-end">
                <button
                  onClick={() => {
                    setNotifOpen(false);
                    openSettingsTab('notifications');
                  }}
                  className="text-sm font-semibold text-[#0D7377] hover:underline cursor-pointer"
                >
                  Régler mes alertes →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile Menu */}
        <div className="relative">
          <button
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 rounded-xl hover:bg-[#F8FAFC] cursor-pointer"
          >
            <TeamAvatar member={fallbackMember} size="md" />
            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold text-[#0F172A] leading-tight">
                {displayName}
              </p>
              <p className="text-xs text-[#64748B] leading-tight mt-0.5">
                {displayRoleLabel}
              </p>
            </div>
            <ChevronDown className="w-4 h-4 text-[#64748B] hidden sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-1.5rem)] bg-white rounded-2xl border border-[#E2E8F0] shadow-xl py-2 animate-modal-in z-40">
              <div className="px-4 py-2.5 border-b border-[#F1F5F9]">
                <p className="text-sm font-semibold text-[#0F172A]">{displayName}</p>
                <p className="text-xs text-[#64748B] truncate">{displayEmail}</p>
              </div>

              {canPreviewRoles && (
                <div className="md:hidden px-3.5 py-2.5 border-b border-[#F1F5F9] space-y-1.5">
                  <p className="text-xs font-semibold text-[#64748B]">Changer de vue</p>
                  <div className="flex gap-1.5">
                    {(['gerant', 'collaborateur', 'client'] as UserRole[]).map((r) => (
                      <button
                        key={r}
                        onClick={() => {
                          setCurrentRole(r);
                          setProfileOpen(false);
                        }}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                          currentRole === r
                            ? 'bg-[#EBF6F5] text-[#0D7377] font-semibold'
                            : 'bg-[#F8FAFC] text-[#475569]'
                        }`}
                      >
                        {r === 'gerant' ? 'Gérant' : r === 'collaborateur' ? 'Équipe' : 'Client'}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={() => {
                  setProfileOpen(false);
                  openSettingsTab('cabinet');
                }}
                className="w-full px-4 py-2.5 text-left text-sm text-[#334155] hover:bg-[#F8FAFC] flex items-center gap-2.5 cursor-pointer"
              >
                <Settings className="w-4 h-4 text-[#64748B]" />
                Réglages du bureau
              </button>
              <button
                onClick={() => {
                  setProfileOpen(false);
                  openSettingsTab('securite');
                }}
                className="w-full px-4 py-2.5 text-left text-sm text-[#334155] hover:bg-[#F8FAFC] flex items-center gap-2.5 cursor-pointer"
              >
                <KeyRound className="w-4 h-4 text-[#0D7377]" />
                Sécurité &amp; mot de passe
              </button>
              {currentRole === 'gerant' && (
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    openSettingsTab('audit');
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm text-[#334155] hover:bg-[#F8FAFC] flex items-center gap-2.5 cursor-pointer"
                >
                  <Shield className="w-4 h-4 text-[#0D7377]" />
                  Historique des actions
                </button>
              )}
              {canPreviewRoles && (
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    setCurrentRole('client');
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm text-[#334155] hover:bg-[#F8FAFC] flex items-center gap-2.5 cursor-pointer"
                >
                  <UserCheck className="w-4 h-4 text-[#0D7377]" />
                  Voir l&apos;espace client
                </button>
              )}
              <button
                onClick={() => {
                  setProfileOpen(false);
                  resetDemoData();
                }}
                className="w-full px-4 py-2.5 text-left text-sm text-[#475569] hover:bg-[#F8FAFC] border-t border-[#F1F5F9] mt-1 flex items-center gap-2.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[#64748B]" />
                Remettre les exemples
              </button>
              <button
                onClick={() => {
                  setProfileOpen(false);
                  logout();
                  pushToast('Vous êtes déconnecté', 'À bientôt sur Gestio.', 'info');
                }}
                className="w-full px-4 py-2.5 text-left text-sm font-semibold text-[#DC2626] hover:bg-[#FEF2F2] border-t border-[#F1F5F9] flex items-center gap-2.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Se déconnecter
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
