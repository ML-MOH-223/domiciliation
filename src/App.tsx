import React, { useCallback, useEffect, useState } from 'react';
import { GestioProvider, useGestio } from './context/GestioContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { CommandPalette } from './components/modals/CommandPalette';
import {
  DossierDrawer,
  ImportCsvModal,
  InvoicePreviewModal,
  NewClientModal,
  NewDossierModal,
  NewInvoiceModal,
  NewTaskModal,
} from './components/modals/GestioModals';
import { ToastContainer } from './components/ui/ToastContainer';
import { PushBanner } from './components/ui/PushBanner';
import { AppErrorBoundary, PageSkeleton } from './components/ui/States';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { ClientsPage } from './pages/ClientsPage';
import { ClientDetailPage } from './pages/ClientDetailPage';
import { CourrierPage } from './pages/CourrierPage';
import { DossiersPage } from './pages/DossiersPage';
import { TachesPage } from './pages/TachesPage';
import { PaiementsPage } from './pages/PaiementsPage';
import { RisquePage } from './pages/RisquePage';
import { SettingsPage } from './pages/SettingsPage';
import { ClientPortalView } from './pages/ClientPortalView';
import { UserRole } from './types/gestio';

const AuthBridge: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { logAudit, syncRoleFromAuth } = useGestio();

  const handleAuthEvent = useCallback(
    (event: {
      action: string;
      target: string;
      details: string;
      role?: UserRole;
      clientId?: string;
    }) => {
      logAudit(event.action, 'Connexion', event.target, event.details);
      if (event.role) {
        syncRoleFromAuth(event.role, event.clientId);
      }
    },
    [logAudit, syncRoleFromAuth]
  );

  return <AuthProvider onAuthEvent={handleAuthEvent}>{children}</AuthProvider>;
};

const GestioShell: React.FC = () => {
  const { page, currentRole, syncRoleFromAuth } = useGestio();
  const { isAuthenticated, user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Sync persisted auth role on initial load or account change
  useEffect(() => {
    if (user) {
      syncRoleFromAuth(user.role, user.clientId);
    }
  }, [user?.id, user?.role, user?.clientId, syncRoleFromAuth]);

  // Brief realistic skeleton feedback (< 180ms) so users feel responsive page transitions
  useEffect(() => {
    setIsTransitioning(true);
    const t = window.setTimeout(() => setIsTransitioning(false), 140);
    return () => window.clearTimeout(t);
  }, [page]);

  if (!isAuthenticated) {
    return (
      <>
        <AuthPage />
        <ToastContainer />
      </>
    );
  }

  if (currentRole === 'client') {
    return (
      <>
        <ClientPortalView />
        <InvoicePreviewModal />
        <PushBanner />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#EEF3F6] text-[#0F172A] flex">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex-1 lg:pl-[252px] min-w-0 flex flex-col min-h-[100dvh]">
        <TopHeader onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
          {isTransitioning ? (
            <PageSkeleton variant={page === 'dashboard' ? 'cards' : 'table'} />
          ) : (
            <>
              {page === 'dashboard' && <DashboardPage />}
              {page === 'clients' && <ClientsPage />}
              {page === 'client-detail' && <ClientDetailPage />}
              {page === 'courrier' && <CourrierPage />}
              {page === 'dossiers' && <DossiersPage />}
              {page === 'taches' && <TachesPage />}
              {page === 'paiements' && <PaiementsPage />}
              {page === 'risque' && <RisquePage />}
              {page === 'parametres' && <SettingsPage />}
            </>
          )}
        </main>

        <footer className="py-5 pb-24 lg:pb-6 px-4 sm:px-6 text-center text-xs sm:text-sm text-[#64748B]">
          © 2026 Gestio · Données hébergées en Europe
        </footer>
      </div>

      <MobileBottomNav onOpenMoreMenu={() => setMobileMenuOpen(true)} />
      <CommandPalette />
      <NewClientModal />
      <ImportCsvModal />
      <NewDossierModal />
      <NewTaskModal />
      <NewInvoiceModal />
      <InvoicePreviewModal />
      <DossierDrawer />
      <PushBanner />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppErrorBoundary>
      <GestioProvider>
        <AuthBridge>
          <GestioShell />
        </AuthBridge>
      </GestioProvider>
    </AppErrorBoundary>
  );
}
