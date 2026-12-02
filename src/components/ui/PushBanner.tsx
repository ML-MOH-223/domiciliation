import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  BellRing,
  CheckSquare,
  CreditCard,
  FolderOpen,
  Mail,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useGestio } from '../../context/GestioContext';

export const PushBanner: React.FC = () => {
  const {
    activePushBanners,
    dismissPushBanner,
    markNotificationRead,
    navigate,
    openClientDetail,
  } = useGestio();

  if (activePushBanners.length === 0) return null;

  return (
    <div className="fixed top-[70px] sm:top-20 left-3 right-3 sm:left-auto sm:right-6 z-50 flex flex-col gap-2.5 sm:w-[375px] pointer-events-none">
      {activePushBanners.map((banner) => {
        const handleOpen = () => {
          markNotificationRead(banner.id);
          dismissPushBanner(banner.id);
          if (banner.targetClientId) {
            openClientDetail(banner.targetClientId);
          } else {
            navigate(banner.targetPage);
          }
        };

        return (
          <div
            key={banner.id}
            className="pointer-events-auto animate-push-in bg-white/98 backdrop-blur-md border border-[#D8ECEA] rounded-2xl shadow-xl shadow-slate-900/10 overflow-hidden"
          >
            <div className="px-3.5 py-2 bg-[#F4FAFA] border-b border-[#E6F2F1] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-5 h-5 rounded-md bg-[#0D7377] flex items-center justify-center shrink-0">
                  <BellRing className="w-3 h-3 text-white" />
                </div>
                <span className="text-[11px] font-bold tracking-wider uppercase text-[#0D7377]">
                  Gestio Push
                </span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-[#D8ECEA] text-[#0D7377]">
                  {banner.deliveredToOS ? 'Bureau + App' : 'En direct'}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10.5px] text-[#64748B]">{banner.createdAt}</span>
                <button
                  onClick={() => dismissPushBanner(banner.id)}
                  className="p-0.5 rounded text-[#94A3B8] hover:text-[#475569] hover:bg-white cursor-pointer"
                  aria-label="Fermer la notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-3.5 flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  banner.type === 'alert' || banner.type === 'risk'
                    ? 'bg-[#FEF2F2] text-[#DC2626]'
                    : banner.type === 'payment'
                      ? 'bg-[#ECFDF5] text-[#059669]'
                      : banner.type === 'mail'
                        ? 'bg-[#EFF6FF] text-[#2563EB]'
                        : banner.type === 'dossier'
                          ? 'bg-[#FFFBEB] text-[#D97706]'
                          : 'bg-[#F3E8FF] text-[#7C3AED]'
                }`}
              >
                {banner.type === 'risk' ? (
                  <ShieldAlert className="w-4.5 h-4.5" />
                ) : banner.type === 'mail' ? (
                  <Mail className="w-4.5 h-4.5" />
                ) : banner.type === 'alert' ? (
                  <AlertCircle className="w-4.5 h-4.5" />
                ) : banner.type === 'payment' ? (
                  <CreditCard className="w-4.5 h-4.5" />
                ) : banner.type === 'dossier' ? (
                  <FolderOpen className="w-4.5 h-4.5" />
                ) : (
                  <CheckSquare className="w-4.5 h-4.5" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-[13.5px] font-semibold text-[#0F172A] leading-snug">
                  {banner.title}
                </p>
                <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
                  {banner.subtitle}
                </p>
                <div className="mt-2.5 flex items-center justify-end">
                  <button
                    onClick={handleOpen}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D7377] hover:text-[#0A5D61] cursor-pointer"
                  >
                    <span>Ouvrir</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
