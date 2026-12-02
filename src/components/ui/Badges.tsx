import React from 'react';
import {
  AlertTriangle,
  Building2,
  Check,
  FileCheck2,
  FileWarning,
  FolderPlus,
  Mail,
  Package,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  User,
  UserCog,
  XCircle,
} from 'lucide-react';
import {
  ClientStatus,
  ClientType,
  ContractStatus,
  DocumentStatus,
  DossierCategory,
  DossierStatus,
  InvoiceStatus,
  MailStatus,
  MailType,
  RiskLevel,
  TaskPriority,
} from '../../types/gestio';

/* Coherent Palette: Primary (#0D7377), Success (#059669), Error (#DC2626), Neutral (#475569), + Warning (#B45309) for pending/risk */

export const InvoiceStatusBadge: React.FC<{ status: InvoiceStatus }> = ({ status }) => {
  if (status === 'Payée') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#ECFDF5] text-[#059669] whitespace-nowrap">
        <span className="w-2 h-2 rounded-full bg-[#059669]" />
        Payée
      </span>
    );
  }
  if (status === 'En attente') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#F1F5F9] text-[#334155] whitespace-nowrap">
        <span className="w-2 h-2 rounded-full bg-[#64748B]" />
        En attente
      </span>
    );
  }
  if (status === 'Avoir') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#EBF6F5] text-[#0D7377] whitespace-nowrap">
        Avoir
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#FEF2F2] text-[#DC2626] whitespace-nowrap">
      <span className="w-2 h-2 rounded-full bg-[#DC2626]" />
      En retard
    </span>
  );
};

export const ClientStatusBadge: React.FC<{ status: ClientStatus }> = ({ status }) => {
  switch (status) {
    case 'Actif':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#ECFDF5] text-[#059669] whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-[#059669]" />
          Actif
        </span>
      );
    case 'Prospect':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#EBF6F5] text-[#0D7377] whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-[#0D7377]" />
          Nouveau contact
        </span>
      );
    case 'En préavis':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#FFFBEB] text-[#B45309] whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-[#D97706]" />
          En préavis
        </span>
      );
    case 'Suspendu':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#FEF2F2] text-[#DC2626] whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-[#DC2626]" />
          Suspendu
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#F1F5F9] text-[#475569] whitespace-nowrap">
          Inactif
        </span>
      );
  }
};

export const ContractStatusBadge: React.FC<{ status: ContractStatus }> = ({ status }) => {
  switch (status) {
    case 'Actif':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#ECFDF5] text-[#059669] whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-[#059669]" />
          Actif
        </span>
      );
    case 'En préavis':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#FFFBEB] text-[#B45309] whitespace-nowrap">
          En préavis
        </span>
      );
    case 'Suspendu':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#FEF2F2] text-[#DC2626] whitespace-nowrap">
          Suspendu
        </span>
      );
    case 'En attente':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#EBF6F5] text-[#0D7377] whitespace-nowrap">
          En attente de pièces
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#F1F5F9] text-[#475569] whitespace-nowrap">
          Terminé
        </span>
      );
  }
};

export const DocumentStatusBadge: React.FC<{ status: DocumentStatus }> = ({ status }) => {
  switch (status) {
    case 'Validée':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#ECFDF5] text-[#059669] whitespace-nowrap">
          <Check className="w-3.5 h-3.5" />
          Validée
        </span>
      );
    case 'Reçue':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#EBF6F5] text-[#0D7377] whitespace-nowrap">
          À vérifier
        </span>
      );
    case 'Refusée':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#FEF2F2] text-[#DC2626] whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5" />
          Refusée
        </span>
      );
    case 'Expirée':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#FEF2F2] text-[#DC2626] whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5" />
          Expirée
        </span>
      );
  }
};

export const RiskLevelBadge: React.FC<{ level: RiskLevel; score?: number }> = ({
  level,
  score,
}) => {
  const styles: Record<RiskLevel, { bg: string; text: string; dot: string; label: string }> = {
    vert: { bg: 'bg-[#ECFDF5]', text: 'text-[#059669]', dot: 'bg-[#059669]', label: 'Vert' },
    jaune: { bg: 'bg-[#FEFCE8]', text: 'text-[#A16207]', dot: 'bg-[#CA8A04]', label: 'Jaune' },
    orange: { bg: 'bg-[#FFF7ED]', text: 'text-[#C2410C]', dot: 'bg-[#EA580C]', label: 'Orange' },
    rouge: { bg: 'bg-[#FEF2F2]', text: 'text-[#DC2626]', dot: 'bg-[#DC2626]', label: 'Rouge' },
  };
  const cfg = styles[level];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold tabular-nums whitespace-nowrap ${cfg.bg} ${cfg.text}`}
    >
      <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
      <span>{cfg.label}</span>
      {score !== undefined && <span>({score})</span>}
    </span>
  );
};

export const MailStatusBadge: React.FC<{ status: MailStatus }> = ({ status }) => {
  switch (status) {
    case 'Reçu':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#FEF2F2] text-[#DC2626] whitespace-nowrap">
          À prévenir
        </span>
      );
    case 'Notifié':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#EBF6F5] text-[#0D7377] whitespace-nowrap">
          Client prévenu
        </span>
      );
    case 'En attente de retrait':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#FFFBEB] text-[#B45309] whitespace-nowrap">
          Prêt au retrait
        </span>
      );
    case 'Réexpédié':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#ECFDF5] text-[#059669] whitespace-nowrap">
          Envoyé par poste
        </span>
      );
    case 'Retiré':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#ECFDF5] text-[#059669] whitespace-nowrap">
          <Check className="w-3.5 h-3.5" />
          Retiré
        </span>
      );
    case 'Archivé':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#F1F5F9] text-[#475569] whitespace-nowrap">
          Archivé
        </span>
      );
    case 'Détruit':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#F1F5F9] text-[#94A3B8] line-through whitespace-nowrap">
          Détruit
        </span>
      );
  }
};

export const MailTypeBadge: React.FC<{ type: MailType }> = ({ type }) => {
  if (type === 'Recommandé') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-[#FEF2F2] text-[#DC2626] whitespace-nowrap">
        <ShieldAlert className="w-3.5 h-3.5" />
        Recommandé
      </span>
    );
  }
  if (type === 'Colis') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-[#F1F5F9] text-[#334155] whitespace-nowrap">
        <Package className="w-3.5 h-3.5" />
        Colis
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-medium bg-[#F1F5F9] text-[#475569] whitespace-nowrap">
      <Mail className="w-3.5 h-3.5" />
      Lettre
    </span>
  );
};

export const ClientTypeBadge: React.FC<{ type: ClientType; legalForm?: string }> = ({
  type,
  legalForm,
}) => (
  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-sm font-medium bg-[#F1F5F9] text-[#334155] whitespace-nowrap">
    {type === 'Entreprise' ? (
      <Building2 className="w-3.5 h-3.5 text-[#64748B]" />
    ) : (
      <User className="w-3.5 h-3.5 text-[#64748B]" />
    )}
    {legalForm || type}
  </span>
);

export const DossierStatusBadge: React.FC<{ status: DossierStatus }> = ({ status }) => {
  switch (status) {
    case 'En cours':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#EBF6F5] text-[#0D7377] whitespace-nowrap">
          En cours
        </span>
      );
    case 'En attente client':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#FFFBEB] text-[#B45309] whitespace-nowrap">
          En attente client
        </span>
      );
    case 'En revue':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#F1F5F9] text-[#334155] whitespace-nowrap">
          À valider
        </span>
      );
    case 'Clôturé':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#ECFDF5] text-[#059669] whitespace-nowrap">
          <Check className="w-3.5 h-3.5" />
          Terminé
        </span>
      );
  }
};

export const PriorityBadge: React.FC<{ priority: TaskPriority }> = ({ priority }) => {
  if (priority === 'Haute') {
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#FEF2F2] text-[#DC2626] shrink-0">
        Urgent
      </span>
    );
  }
  if (priority === 'Moyenne') {
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F1F5F9] text-[#334155] shrink-0">
        Normal
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F8FAFC] text-[#64748B] shrink-0">
      Faible
    </span>
  );
};

export const CategoryIconBox: React.FC<{ category: DossierCategory; status?: DossierStatus }> = ({
  category,
  status,
}) => {
  if (status === 'Clôturé') {
    return (
      <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
        <FileCheck2 className="w-5 h-5" />
      </div>
    );
  }

  switch (category) {
    case 'Nouvelle domiciliation':
      return (
        <div className="w-10 h-10 rounded-xl bg-[#EBF6F5] text-[#0D7377] flex items-center justify-center shrink-0">
          <FolderPlus className="w-5 h-5" />
        </div>
      );
    case 'Renouvellement':
      return (
        <div className="w-10 h-10 rounded-xl bg-[#EBF6F5] text-[#0D7377] flex items-center justify-center shrink-0">
          <RefreshCw className="w-5 h-5" />
        </div>
      );
    case 'Résiliation':
      return (
        <div className="w-10 h-10 rounded-xl bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center shrink-0">
          <FileWarning className="w-5 h-5" />
        </div>
      );
    case 'Changement de situation':
      return (
        <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] text-[#334155] flex items-center justify-center shrink-0">
          <UserCog className="w-5 h-5" />
        </div>
      );
    default:
      return (
        <div className="w-10 h-10 rounded-xl bg-[#EBF6F5] text-[#0D7377] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
      );
  }
};
