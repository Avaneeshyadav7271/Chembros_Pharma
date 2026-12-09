import React from 'react';
import { resolveAssetUrl } from '../../utils/formatters.js';

const BrandLogo = ({
  companyName = 'Chembros Pharma',
  subtitle = '',
  logoUrl = '',
  variant = 'dark',
  size = 'md',
  subtitleBreakpoint = 'sm'
}) => {
  const isLight = variant === 'light';
  const resolvedLogo = resolveAssetUrl(logoUrl);
  const displayName = companyName?.trim() || 'Chembros Pharma';
  const isDefaultBrand = displayName.toLowerCase() === 'chembros pharma';

  const subtitleVisibility =
    subtitleBreakpoint === 'xl'
      ? 'hidden xl:block'
      : subtitleBreakpoint === 'lg'
      ? 'hidden lg:block'
      : 'hidden sm:block';

  const iconSizing =
    size === 'sm'
      ? 'h-8 w-8'
      : size === 'lg'
      ? 'h-10 w-10'
      : 'h-8 w-8 sm:h-10 sm:w-10';

  const imgSizing =
    size === 'sm'
      ? 'h-8 max-w-[110px]'
      : size === 'lg'
      ? 'h-10 max-w-[150px]'
      : 'h-8 max-w-[115px] sm:h-10 sm:max-w-[145px]';

  return (
    <div className="inline-flex min-w-0 items-center gap-2.5 sm:gap-3">
      {resolvedLogo ? (
        <img
          src={resolvedLogo}
          alt={displayName}
          className={`${imgSizing} w-auto shrink-0 object-contain`}
        />
      ) : (
        <svg
          width="40"
          height="40"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
          className={`${iconSizing} shrink-0`}
        >
          <rect
            x="0.75"
            y="0.75"
            width="38.5"
            height="38.5"
            rx="8.5"
            fill={isLight ? '#1D3B4D' : '#142B3B'}
            stroke={isLight ? '#25A69A' : '#142B3B'}
            strokeOpacity={isLight ? 0.45 : 1}
            strokeWidth="1.5"
          />
          <polygon
            points="20,7 31.26,13.5 31.26,26.5 20,33 8.74,26.5 8.74,13.5"
            stroke="#25A69A"
            strokeWidth="1.85"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx="31.26" cy="13.5" r="2" fill="#25A69A" />
          <circle cx="8.74" cy="26.5" r="2" fill="#25A69A" />
          <rect x="17.3" y="12.5" width="5.4" height="15" rx="1.35" fill="#FFFFFF" />
          <rect x="12.5" y="17.3" width="15" height="5.4" rx="1.35" fill="#FFFFFF" />
          <circle cx="20" cy="20" r="1.4" fill="#25A69A" />
        </svg>
      )}

      <div className="min-w-0 leading-tight">
        <span
          className={`block whitespace-nowrap font-display text-[15px] font-bold tracking-tight sm:text-[17px] ${
            isLight ? 'text-white' : 'text-[#142B3B]'
          }`}
        >
          {isDefaultBrand ? (
            <>
              Chembros{' '}
              <span className={isLight ? 'text-[#25A69A]' : 'text-[#1D7A72]'}>Pharma</span>
            </>
          ) : (
            displayName
          )}
        </span>
        {subtitle && (
          <span
            className={`mt-0.5 ${subtitleVisibility} text-[11px] font-medium ${
              isLight ? 'text-[#D5DEE5]' : 'text-[#687583]'
            }`}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

export default BrandLogo;
