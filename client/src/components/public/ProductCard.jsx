import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLocalizedPath } from '../../hooks/useLocalizedPath.js';
import { getLocalizedValue, resolveAssetUrl } from '../../utils/formatters.js';
import StockBadge from '../common/StockBadge.jsx';

const ProductCard = ({ product }) => {
  const { t } = useTranslation();
  const { currentLang, buildPath } = useLocalizedPath();

  const name = getLocalizedValue(product.translations, currentLang, 'name');
  const shortDescription = getLocalizedValue(product.translations, currentLang, 'shortDescription');
  const categoryName = getLocalizedValue(product.category?.translations, currentLang, 'name');
  const primaryImage = resolveAssetUrl(product.images?.[0]?.url || '');
  const showStockBadge = product.stockStatus === 'in_stock' || product.stockStatus === 'low_stock';

  return (
    <article className="card-corporate flex flex-col overflow-hidden transition-shadow hover:shadow-card">
      <Link
        to={buildPath(`/products/${product.slug}`)}
        className="relative flex h-48 items-center justify-center border-b border-[#E4E7EC] bg-white p-4"
      >
        {showStockBadge && (
          <div className="absolute left-3 top-3">
            <StockBadge status={product.stockStatus} />
          </div>
        )}
        {primaryImage ? (
          <img
            src={primaryImage}
            alt={name}
            loading="lazy"
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-[#5B6270]">
            {product.sku}
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-medium text-[#5B6270]">
          <span className="truncate uppercase tracking-wide">{categoryName}</span>
          <span className="shrink-0 font-semibold text-[#D7262E]">{product.sku}</span>
        </div>

        <Link to={buildPath(`/products/${product.slug}`)} className="group">
          <h3 className="line-clamp-2 min-h-[42px] font-display text-[15px] font-semibold leading-snug text-[#1F2430] group-hover:text-[#D7262E]">
            {name}
          </h3>
        </Link>

        {shortDescription && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#5B6270]">{shortDescription}</p>
        )}

        <dl className="mt-3 space-y-1.5 border-t border-[#E4E7EC] pt-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="shrink-0 text-[#5B6270]">{t('products.cas')}</dt>
            <dd className="min-w-0 truncate text-right font-medium text-[#1F2430]">{product.casNumber || '—'}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="shrink-0 text-[#5B6270]">{t('products.formula')}</dt>
            <dd className="min-w-0 truncate text-right font-medium text-[#1F2430]">{product.molecularFormula || '—'}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="shrink-0 text-[#5B6270]">{t('products.mw')}</dt>
            <dd className="min-w-0 truncate text-right font-medium text-[#1F2430]">{product.molecularWeight || '—'}</dd>
          </div>
          {product.purity && (
            <div className="flex items-center justify-between gap-2">
              <dt className="shrink-0 text-[#5B6270]">{t('products.purity')}</dt>
              <dd className="min-w-0 truncate text-right font-medium text-[#1F2430]">{product.purity}</dd>
            </div>
          )}
        </dl>

        <div className="mt-4 grid grid-cols-1 gap-2 pt-2 min-[375px]:grid-cols-2">
          <Link
            to={buildPath(`/products/${product.slug}`)}
            className="btn-outline min-h-[38px] px-2.5 py-2 text-center text-xs"
          >
            {t('products.viewDetails')}
          </Link>
          <Link
            to={`${buildPath('/request-quote')}?product=${encodeURIComponent(product.slug)}`}
            className="btn-primary min-h-[38px] px-2.5 py-2 text-center text-xs"
          >
            {t('products.requestQuote')}
          </Link>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
