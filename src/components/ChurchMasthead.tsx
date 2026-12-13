import React from 'react';
import { ChurchSettings } from '../types/church';
import { churchMastheadStyles } from '../styles/ChurchMasthead.styles';

export const MzcafLogo: React.FC<{
  className?: string;
  variant?: 'light' | 'dark';
}> = ({ className = 'w-14 h-12', variant = 'light' }) => {
  const isDark = variant === 'dark';

  return (
    <svg
      viewBox="0 0 120 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="MZCAF Mountain and Cross Emblem"
    >
      {/* Subtle outer rim on dark backgrounds */}
      {isDark && (
        <path
          d="M17 76 A43 43 0 0 1 103 76 Z"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="1.4"
        />
      )}

      {/* Sunrise Arcs */}
      <path d="M18 76 A42 42 0 0 1 102 76 Z" fill="#D92D20" />
      <path d="M27 76 A33 33 0 0 1 93 76 Z" fill="#F26716" />
      <path d="M36 76 A24 24 0 0 1 84 76 Z" fill="#FDB022" />
      <path d="M46 76 A14 14 0 0 1 74 76 Z" fill={isDark ? '#FEF9C3' : '#FDE047'} />

      {/* Cross rising above the sun & mountain */}
      <path
        d="M56 7 H64 V19 H78 V26 H64 V64 H56 V26 H42 V19 H56 Z"
        fill={isDark ? '#071733' : '#101828'}
        stroke={isDark ? '#E2E8F0' : 'none'}
        strokeWidth={isDark ? '1.3' : '0'}
        strokeLinejoin="round"
      />
      {isDark && (
        <rect
          x="59"
          y="9"
          width="2"
          height="50"
          fill="#2563EB"
          fillOpacity="0.35"
        />
      )}

      {/* Mountain Silhouette */}
      <path
        d="M6 88 L22 76 L34 64 L44 69 L60 52 L75 68 L87 63 L100 77 L114 88 L98 84 L82 86 L60 80 L38 86 L22 84 Z"
        fill={isDark ? '#071733' : '#101828'}
        stroke={isDark ? '#E2E8F0' : 'none'}
        strokeWidth={isDark ? '1.2' : '0'}
        strokeLinejoin="round"
      />

      {/* Crisp snow/light ridge accent for dark variant */}
      {isDark && (
        <path
          d="M52 61 L60 53 L68 62 L63 59 L60 63 L57 58 Z"
          fill="#FDE68A"
          fillOpacity="0.85"
        />
      )}

      {/* MZCAF Text on Mountain */}
      <text
        x="60"
        y="76.5"
        textAnchor="middle"
        fill={isDark ? '#FFFBEB' : '#FFFFFF'}
        fontSize="11.5"
        fontWeight="700"
        fontFamily="Georgia, 'Times New Roman', serif"
        letterSpacing="0.8"
      >
        MZCAF
      </text>
    </svg>
  );
};

export const CamacopLogo: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Christian and Missionary Alliance Fourfold Gospel Emblem"
  >
    {/* Cross (Savior) */}
    <path
      d="M45 8 H55 V22 H71 V31 H55 V55 H45 V31 H29 V22 H45 Z"
      stroke="#101828"
      strokeWidth="4.2"
      strokeLinejoin="round"
      fill="#FFFFFF"
    />

    {/* Laver / Pitcher (Sanctifier) */}
    <path
      d="M21 44 C15 44 12 51 16 58 L20 69 H33 L37 52 C38 47 35 44 30 44 Z"
      stroke="#101828"
      strokeWidth="4"
      strokeLinejoin="round"
      fill="#FFFFFF"
    />
    <path
      d="M17 48 C10 47 8 56 15 62"
      stroke="#101828"
      strokeWidth="3.8"
      strokeLinecap="round"
    />
    <path
      d="M35 46 L42 42"
      stroke="#101828"
      strokeWidth="3.8"
      strokeLinecap="round"
    />

    {/* Cup / Chalice (Healer) */}
    <path
      d="M64 42 H87 C87 54 81 60 75.5 60 C70 60 64 54 64 42 Z"
      stroke="#101828"
      strokeWidth="4"
      strokeLinejoin="round"
      fill="#FFFFFF"
    />
    <path d="M75.5 60 V71 M67 72 H84" stroke="#101828" strokeWidth="4" strokeLinecap="round" />

    {/* Crown (Coming King) */}
    <path
      d="M32 88 L28 65 L40 74 L50 61 L60 74 L72 65 L68 88 Z"
      stroke="#101828"
      strokeWidth="4"
      strokeLinejoin="round"
      fill="#FFFFFF"
    />
  </svg>
);

interface ChurchMastheadProps {
  settings: ChurchSettings;
  variant?: 'header' | 'form';
}

export const ChurchMasthead: React.FC<ChurchMastheadProps> = ({
  settings,
  variant = 'header',
}) => {
  const isForm = variant === 'form';
  const churchName =
    settings.churchName || 'Mount Zion Christian Alliance Fellowship';
  const denomination =
    settings.denomination ||
    'Christian and Missionary Alliance Churches of the Philippines';

  return (
    <div className={churchMastheadStyles.container(isForm)}>
      <MzcafLogo className={churchMastheadStyles.leftLogo(isForm)} />

      <div className={churchMastheadStyles.centerBlock}>
        <h2
          style={churchMastheadStyles.serifFont}
          className={churchMastheadStyles.title(isForm)}
        >
          {churchName}
        </h2>
        <p
          style={churchMastheadStyles.serifFont}
          className={churchMastheadStyles.subtitle(isForm)}
        >
          {denomination}
        </p>
      </div>

      <CamacopLogo className={churchMastheadStyles.rightLogo(isForm)} />
    </div>
  );
};
