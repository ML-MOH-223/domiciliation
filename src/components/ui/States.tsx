import React from 'react';
import { AlertCircle, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';

/* ==================== 1. EMPTY STATE (Illustration + Message + Action) ==================== */
interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  illustration?: 'inbox' | 'users' | 'folder' | 'receipt' | 'shield' | 'check';
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  illustration = 'inbox',
}) => {
  return (
    <div className="py-14 px-6 text-center flex flex-col items-center justify-center max-w-md mx-auto">
      <div className="w-20 h-20 rounded-3xl bg-[#EBF6F5] flex items-center justify-center mb-5">
        <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="6" y="10" width="36" height="28" rx="6" fill="#FFFFFF" stroke="#0D7377" strokeWidth="2.2" />
          {illustration === 'users' ? (
            <>
              <circle cx="24" cy="21" r="5" fill="#EBF6F5" stroke="#0D7377" strokeWidth="2" />
              <path d="M15 33C16.5 29 19.5 27.5 24 27.5C28.5 27.5 31.5 29 33 33" stroke="#0D7377" strokeWidth="2" strokeLinecap="round" />
            </>
          ) : illustration === 'receipt' ? (
            <>
              <path d="M16 19H32M16 25H28M16 31H24" stroke="#0D7377" strokeWidth="2.2" strokeLinecap="round" />
            </>
          ) : illustration === 'shield' ? (
            <path d="M24 15L32 18.5V24.5C32 29 28.5 32.5 24 34C19.5 32.5 16 29 16 24.5V18.5L24 15Z" fill="#EBF6F5" stroke="#0D7377" strokeWidth="2" />
          ) : illustration === 'check' ? (
            <path d="M17 24.5L22 29.5L31.5 19.5" stroke="#059669" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          ) : illustration === 'folder' ? (
            <path d="M13 18H21L23.5 21H35V31H13V18Z" fill="#EBF6F5" stroke="#0D7377" strokeWidth="2" strokeLinejoin="round" />
          ) : (
            <>
              <path d="M8 14L24 25L40 14" stroke="#0D7377" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="36" cy="14" r="4" fill="#0D7377" />
            </>
          )}
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-[#0F172A]">{title}</h3>
      <p className="text-base text-[#475569] mt-2 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#0D7377] hover:bg-[#0A5D61] text-white text-sm font-semibold shadow-xs cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

/* ==================== 2. LOADING SKELETON (Matches final UI) ==================== */
export const PageSkeleton: React.FC<{ variant?: 'cards' | 'table' }> = ({ variant = 'table' }) => {
  return (
    <div className="space-y-6 animate-pulse" role="status" aria-label="Chargement en cours">
      <div className="flex items-center justify-between">
        <div className="space-y-2.5">
          <div className="h-7 w-56 bg-[#E2E8F0] rounded-lg" />
          <div className="h-4 w-80 bg-[#EEF2F6] rounded-md" />
        </div>
        <div className="h-11 w-44 bg-[#E2E8F0] rounded-xl" />
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="gestio-card p-5 sm:p-6 space-y-3">
            <div className="h-4 w-28 bg-[#EEF2F6] rounded" />
            <div className="h-8 w-20 bg-[#E2E8F0] rounded-lg" />
            <div className="h-3.5 w-36 bg-[#F1F5F9] rounded" />
          </div>
        ))}
      </div>

      {variant === 'table' && (
        <div className="gestio-card overflow-hidden">
          <div className="p-5 border-b border-[#E2E8F0] flex gap-3">
            <div className="h-10 flex-1 max-w-sm bg-[#F1F5F9] rounded-xl" />
            <div className="h-10 w-52 bg-[#F1F5F9] rounded-xl" />
          </div>
          <div className="gestio-list-well p-4 space-y-3">
            {[1, 2, 3, 4, 5].map((row) => (
              <div key={row} className="gestio-row-card p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-[#E2E8F0]" />
                  <div className="space-y-2 flex-1 max-w-xs">
                    <div className="h-4 w-44 bg-[#E2E8F0] rounded" />
                    <div className="h-3.5 w-28 bg-[#F1F5F9] rounded" />
                  </div>
                </div>
                <div className="h-6 w-24 bg-[#EEF2F6] rounded-full" />
                <div className="h-4 w-20 bg-[#E2E8F0] rounded" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* ==================== 3. ERROR STATE (Empathetic message + Réessayer) ==================== */
interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Un petit souci est survenu',
  message = 'Impossible de charger cette page pour le moment. Vos données restent enregistrées.',
  onRetry,
}) => {
  return (
    <div
      role="alert"
      className="bg-white rounded-2xl border border-[#FECACA] p-8 text-center max-w-lg mx-auto my-8 shadow-2xs"
    >
      <div className="w-12 h-12 rounded-2xl bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center mx-auto mb-4">
        <AlertCircle className="w-6 h-6" />
      </div>
      <h3 className="text-lg font-semibold text-[#0F172A]">{title}</h3>
      <p className="text-base text-[#475569] mt-2 leading-relaxed">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-[#0D7377] hover:bg-[#0A5D61] text-white text-sm font-semibold cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Réessayer
        </button>
      )}
    </div>
  );
};

/* ==================== 4. SUCCESS BANNER ==================== */
export const SuccessBanner: React.FC<{ title: string; description?: string; onDismiss?: () => void }> = ({
  title,
  description,
  onDismiss,
}) => (
  <div
    role="status"
    className="p-4 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-start justify-between gap-3 animate-fade-in"
  >
    <div className="flex items-start gap-3">
      <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
      <div>
        <p className="text-sm font-semibold text-[#065F46]">{title}</p>
        {description && <p className="text-sm text-[#047857] mt-0.5">{description}</p>}
      </div>
    </div>
    {onDismiss && (
      <button
        type="button"
        onClick={onDismiss}
        className="text-xs font-medium text-[#047857] hover:underline cursor-pointer shrink-0"
      >
        Fermer
      </button>
    )}
  </div>
);

/* ==================== 5. ASYNC ACTION BUTTON WITH SPINNER ==================== */
interface ActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingLabel?: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
}

export const ActionButton: React.FC<ActionButtonProps> = ({
  loading = false,
  loadingLabel,
  variant = 'primary',
  disabled,
  children,
  className = '',
  ...rest
}) => {
  const styles = {
    primary:
      'bg-[#0D7377] hover:bg-[#0A5D61] text-white shadow-xs disabled:bg-[#94A3B8] disabled:cursor-not-allowed',
    secondary:
      'bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] text-[#0F172A] disabled:opacity-50 disabled:cursor-not-allowed',
    danger:
      'bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-xs disabled:opacity-50 disabled:cursor-not-allowed',
    ghost:
      'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] disabled:opacity-50 disabled:cursor-not-allowed',
  };

  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 h-11 px-4 sm:px-5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer ${styles[variant]} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      <span className="inline-flex items-center gap-2">{loading && loadingLabel ? loadingLabel : children}</span>
    </button>
  );
};

/* ==================== 6. INLINE FORM FIELD WITH REAL-TIME ERROR ==================== */
interface FormFieldProps {
  label: string;
  htmlFor?: string;
  error?: string | null;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
}) => (
  <div>
    <label htmlFor={htmlFor} className="block text-sm font-semibold text-[#0F172A] mb-1.5">
      {label}
      {required && <span className="text-[#DC2626] ml-1">*</span>}
    </label>
    {children}
    {error ? (
      <p role="alert" className="mt-1.5 text-sm text-[#DC2626] flex items-center gap-1.5">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>{error}</span>
      </p>
    ) : hint ? (
      <p className="mt-1.5 text-sm text-[#64748B]">{hint}</p>
    ) : null}
  </div>
);

/* ==================== 7. ERROR BOUNDARY ==================== */
interface ErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
          <ErrorState
            title="L'écran n'a pas pu s'afficher"
            message="Une erreur inattendue s'est produite. Cliquez sur « Réessayer » pour relancer l'application."
            onRetry={() => {
              this.setState({ hasError: false });
              window.location.reload();
            }}
          />
        </div>
      );
    }
    return this.props.children;
  }
}
