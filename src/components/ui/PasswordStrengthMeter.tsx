import React from 'react';
import { Check, Circle } from 'lucide-react';
import { evaluatePasswordStrength } from '../../utils/password';

interface PasswordStrengthMeterProps {
  password: string;
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({ password }) => {
  if (!password) return null;

  const strength = evaluatePasswordStrength(password);

  const barColors = [
    'bg-[#DC2626]',
    'bg-[#DC2626]',
    'bg-[#D97706]',
    'bg-[#0D7377]',
    'bg-[#059669]',
  ];

  const labelColors = [
    'text-[#DC2626]',
    'text-[#DC2626]',
    'text-[#B45309]',
    'text-[#0D7377]',
    'text-[#059669]',
  ];

  const rules = [
    { key: 'minLength', label: '8 caractères minimum', ok: strength.checks.minLength },
    { key: 'hasUpper', label: 'Une majuscule', ok: strength.checks.hasUpper },
    { key: 'hasNumber', label: 'Un chiffre', ok: strength.checks.hasNumber },
    { key: 'hasSpecial', label: 'Un caractère spécial (!@#…)', ok: strength.checks.hasSpecial },
  ];

  return (
    <div className="mt-2.5 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[#475569]">Solidité du mot de passe</span>
        <span className={`font-semibold ${labelColors[strength.score]}`}>{strength.label}</span>
      </div>

      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded-full transition-colors ${
              strength.score >= step ? barColors[strength.score] : 'bg-[#E2E8F0]'
            }`}
          />
        ))}
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-0.5">
        {rules.map((rule) => (
          <li
            key={rule.key}
            className={`flex items-center gap-1.5 text-xs ${
              rule.ok ? 'text-[#059669] font-medium' : 'text-[#64748B]'
            }`}
          >
            {rule.ok ? (
              <Check className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Circle className="w-3 h-3 shrink-0 opacity-60" />
            )}
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
