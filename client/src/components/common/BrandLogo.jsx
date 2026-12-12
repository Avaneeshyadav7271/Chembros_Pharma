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
      ? 'hidden xl:inline-block'
      : subtitleBreakpoint === 'lg'
      ? 'hidden lg:inline-block'
      : 'hidden sm:inline-block';

  const officialSvgSizing =
    size === 'sm'
      ? 'h-8 w-auto max-w-[128px]'
      : size === 'lg'
      ? 'h-12 w-auto max-w-[215px]'
      : 'h-10 w-auto max-w-[175px] sm:h-12 sm:max-w-[215px]';

  const officialLogoSrc = isLight
    ? '/images/brand/cbp-logo-horizontal-light.svg'
    : '/images/brand/cbp-logo-horizontal-dark.svg';

  return (
    <div className="inline-flex min-w-0 items-center gap-3">
      {resolvedLogo ? (
        <>
          <img
            src={resolvedLogo}
            alt={displayName}
            className="h-9 max-w-[140px] w-auto shrink-0 object-contain sm:h-11 sm:max-w-[175px]"
          />
          {!isDefaultBrand && (
            <span
              className={`font-display text-base font-bold tracking-tight ${
                isLight ? 'text-white' : 'text-[#1F2430]'
              }`}
            >
              {displayName}
            </span>
          )}
        </>
      ) : isDefaultBrand ? (
        <img
          src={officialLogoSrc}
          alt={displayName}
          className={`${officialSvgSizing} shrink-0 object-contain object-left`}
        />
      ) : (
        <div className="flex items-center gap-2.5">
          <img
            src="/images/brand/cbp-symbol-colour.svg"
            alt={displayName}
            className="h-9 w-9 shrink-0 object-contain"
          />
          <span
            className={`whitespace-nowrap font-display text-[16px] font-bold tracking-tight ${
              isLight ? 'text-white' : 'text-[#1F2430]'
            }`}
          >
            {displayName}
          </span>
        </div>
      )}

      {subtitle && (
        <span
          className={`${subtitleVisibility} ${
            size === 'sm'
              ? 'whitespace-nowrap border-l pl-2 text-[11px]'
              : 'max-w-[235px] border-l pl-3 text-[11px]'
          } font-medium leading-tight ${
            isLight
              ? 'border-white/20 text-[#D0D5DD]'
              : 'border-[#E4E7EC] text-[#5B6270]'
          }`}
          title={subtitle}
        >
          {subtitle}
        </span>
      )}
    </div>
  );
};

export default BrandLogo;
