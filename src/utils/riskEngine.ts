import {
  Client,
  ClientDocument,
  Invoice,
  RetentionSettings,
  RiskCriterion,
  RiskLevel,
  RiskScaleVersion,
} from '../types/gestio';

export interface ComputedClientRisk {
  score: number;
  level: RiskLevel;
  scaleVersion: string;
  triggeredCriteria: (RiskCriterion & { source: 'auto' | 'manuel' })[];
  manualAdjustment: number;
  manualReason?: string;
}

export function areMandatoryDocsValidated(
  clientId: string,
  documents: ClientDocument[]
): { valid: boolean; missingLabels: string[] } {
  const clientDocs = documents.filter((d) => d.clientId === clientId);
  const requiredTypes: ClientDocument['docType'][] = [
    "Pièce d'identité",
    'Justificatif de domicile',
    'Kbis',
  ];

  const missingLabels: string[] = [];
  for (const reqType of requiredTypes) {
    const hasValid = clientDocs.some((d) => d.docType === reqType && d.status === 'Validée');
    if (!hasValid) {
      missingLabels.push(reqType);
    }
  }
  const hasExpiredOrRefused = clientDocs.some(
    (d) => d.required && (d.status === 'Expirée' || d.status === 'Refusée')
  );
  if (hasExpiredOrRefused && missingLabels.length === 0) {
    missingLabels.push('Pièce expirée ou refusée');
  }

  return {
    valid: missingLabels.length === 0,
    missingLabels,
  };
}

export function getRiskLevelFromScore(
  score: number,
  thresholds: RiskScaleVersion['thresholds']
): RiskLevel {
  if (score >= thresholds.rouge) return 'rouge';
  if (score >= thresholds.orange) return 'orange';
  if (score >= thresholds.jaune) return 'jaune';
  return 'vert';
}

export function computeClientRisk(
  client: Client,
  scale: RiskScaleVersion,
  documents: ClientDocument[],
  invoices: Invoice[],
  retention: RetentionSettings
): ComputedClientRisk {
  const triggeredCriteria: (RiskCriterion & { source: 'auto' | 'manuel' })[] = [];

  const docCheck = areMandatoryDocsValidated(client.id, documents);
  const overdueAmount = invoices
    .filter((i) => i.clientId === client.id && i.status === 'En retard')
    .reduce((sum, i) => sum + i.amount, 0);

  for (const crit of scale.criteria) {
    if (!crit.active) continue;

    if (crit.autoRule) {
      let matches = false;
      if (crit.autoRule === 'expired_or_missing_docs' && !docCheck.valid) {
        matches = true;
      }
      if (
        crit.autoRule === 'unpaid_overdue' &&
        overdueAmount >= retention.unpaidRiskThresholdEur
      ) {
        matches = true;
      }
      if (crit.autoRule === 'missing_ubo' && client.beneficialOwners.length === 0) {
        matches = true;
      }
      if (crit.autoRule === 'unusual_mail' && Boolean(client.unusualMailFlag)) {
        matches = true;
      }
      if (matches) {
        triggeredCriteria.push({ ...crit, source: 'auto' });
      }
    } else if (client.manualRiskCriteriaIds.includes(crit.id)) {
      triggeredCriteria.push({ ...crit, source: 'manuel' });
    }
  }

  const rawPoints =
    triggeredCriteria.reduce((acc, c) => acc + c.points, 0) + (client.manualRiskAdjustment || 0);
  const score = Math.max(0, Math.min(100, rawPoints));
  const level = getRiskLevelFromScore(score, scale.thresholds);

  return {
    score,
    level,
    scaleVersion: scale.version,
    triggeredCriteria,
    manualAdjustment: client.manualRiskAdjustment || 0,
    manualReason: client.manualRiskReason,
  };
}
