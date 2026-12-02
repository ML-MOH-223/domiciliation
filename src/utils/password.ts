export interface PasswordStrength {
  score: number; // 0..4
  label: 'Trop faible' | 'Faible' | 'Moyen' | 'Solide' | 'Très solide';
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
  isValid: boolean;
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-ZÀ-ÖØ-Þ]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9À-ÖØ-öø-ÿ\s]/.test(password),
  };

  const score = Object.values(checks).filter(Boolean).length;
  const labels: PasswordStrength['label'][] = [
    'Trop faible',
    'Faible',
    'Moyen',
    'Solide',
    'Très solide',
  ];

  return {
    score,
    label: labels[score],
    checks,
    isValid: checks.minLength && checks.hasUpper && checks.hasNumber,
  };
}
