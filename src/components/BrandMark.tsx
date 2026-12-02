import React from 'react';

interface BrandMarkProps {
  size?: 'sm' | 'lg';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 'lg' }) => {
  const dimensions =
    size === 'lg'
      ? 'w-24 h-24 rounded-xl border-2 border-b-4 p-gutter-xs'
      : 'w-10 h-10 rounded-md border-2 border-b-4 p-1';

  return (
    <div
      className={`${dimensions} bg-surface-container-lowest border-on-surface flex items-center justify-center overflow-hidden shrink-0`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Fondo botánico suave */}
        <rect width="64" height="64" rx="12" fill="#ECEDF8" />
        {/* Aura lila */}
        <circle cx="32" cy="30" r="22" fill="#ECDCFF" stroke="#191B23" strokeWidth="2.5" />
        {/* Pin de geolocalización integrado con hoja */}
        <path
          d="M32 54C32 54 48 41.2 48 27.5C48 18.94 40.84 12 32 12C23.16 12 16 18.94 16 27.5C16 41.2 32 54 32 54Z"
          fill="#3C670D"
          stroke="#191B23"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Centro luminoso */}
        <circle cx="32" cy="27" r="10.5" fill="#F9FFEB" stroke="#191B23" strokeWidth="2" />
        {/* Tallo y hojas pixel/botánicas */}
        <path
          d="M32 34V21M32 27C28 27 25.5 24.5 25.5 21.5C28.5 21.5 31.5 23.5 32 27ZM32 24.5C36 24.5 38.5 22 38.5 19C35.5 19 32.5 21 32 24.5Z"
          stroke="#3C670D"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Chispa violeta Stitch */}
        <circle cx="48" cy="15" r="4" fill="#7031D9" stroke="#191B23" strokeWidth="2" />
      </svg>
    </div>
  );
};
