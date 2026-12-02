import React from 'react';
import { TeamMember } from '../../types/gestio';

interface TeamAvatarProps {
  member?: TeamMember;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  xs: 'w-6 h-6',
  sm: 'w-7 h-7',
  md: 'w-9 h-9',
  lg: 'w-11 h-11',
};

export const TeamAvatar: React.FC<TeamAvatarProps> = ({
  member,
  name,
  size = 'md',
  className = '',
}) => {
  const bg = member?.avatarBg ?? '#E2E8F0';
  const hair = member?.hairColor ?? '#334155';
  const skin = member?.skinColor ?? '#F1C6A7';
  const shirt = member?.shirtColor ?? '#0D7377';
  const isFemale =
    member?.id === 'camille' || member?.id === 'lea' || member?.id === 'manon';

  return (
    <div
      title={member?.name || name}
      className={`${SIZE_CLASSES[size]} relative shrink-0 rounded-full overflow-hidden ring-2 ring-white shadow-xs select-none ${className}`}
      style={{ backgroundColor: bg }}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <rect width="64" height="64" fill={bg} />
        {/* Hair back for female portraits */}
        {isFemale && (
          <path
            d="M17 30 C17 16, 47 16, 47 30 L49 47 C43 50, 21 50, 15 47 Z"
            fill={hair}
          />
        )}
        {/* Shoulders / Shirt */}
        <path
          d="M10 64 C12 49, 22 45, 32 45 C42 45, 52 49, 54 64 Z"
          fill={shirt}
        />
        {/* Collar accent */}
        <path d="M26 45 L32 52 L38 45 Z" fill="#FFFFFF" fillOpacity="0.85" />
        {/* Neck */}
        <rect x="27.5" y="38" width="9" height="9" rx="4" fill={skin} />
        {/* Head */}
        <ellipse cx="32" cy="29" rx="11.5" ry="13" fill={skin} />
        {/* Hair front */}
        {isFemale ? (
          <path
            d="M20 28 C20 17, 44 17, 44 28 C41 22, 35 20, 29 21 C24 22, 21 25, 20 28 Z"
            fill={hair}
          />
        ) : (
          <path
            d="M20 27 C20 15, 44 15, 44 27 C42 22, 38 20, 32 20 C26 20, 22 22, 20 27 Z"
            fill={hair}
          />
        )}
        {/* Subtle facial features */}
        <circle cx="27.5" cy="29.5" r="1.3" fill="#1E293B" />
        <circle cx="36.5" cy="29.5" r="1.3" fill="#1E293B" />
        <path
          d="M28.5 34.5 Q32 37.2 35.5 34.5"
          fill="none"
          stroke="#9A5B47"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

interface ClientBadgeProps {
  initials: string;
  bg: string;
  text: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ClientBadge: React.FC<ClientBadgeProps> = ({
  initials,
  bg,
  text,
  size = 'md',
  className = '',
}) => {
  const dims =
    size === 'sm'
      ? 'w-7 h-7 text-[11px] rounded-md'
      : size === 'lg'
        ? 'w-14 h-14 text-lg rounded-2xl'
        : 'w-9 h-9 text-xs rounded-lg';

  return (
    <div
      className={`${dims} shrink-0 flex items-center justify-center font-semibold tracking-tight select-none ${className}`}
      style={{ backgroundColor: bg, color: text }}
    >
      {initials}
    </div>
  );
};
