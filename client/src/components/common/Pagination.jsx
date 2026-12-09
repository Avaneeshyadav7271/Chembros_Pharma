import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const Pagination = ({ page, pages, onPageChange }) => {
  const { t } = useTranslation();
  if (!pages || pages <= 1) return null;

  return (
    <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#E3E8ED] pt-5 sm:flex-row">
      <span className="text-xs font-medium text-[#687583]">
        {t('common.pageOf', { page, pages })}
      </span>
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#E3E8ED] bg-white px-3 py-1.5 text-xs font-medium text-[#183153] transition-colors hover:border-[#315B85] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          {t('common.previous')}
        </button>
        {Array.from({ length: pages }, (_, idx) => idx + 1)
          .filter((p) => p === 1 || p === pages || Math.abs(p - page) <= 1)
          .map((p, idx, arr) => {
            const showEllipsis = idx > 0 && p - arr[idx - 1] > 1;
            return (
              <React.Fragment key={p}>
                {showEllipsis && <span className="px-1 text-xs text-[#687583]">...</span>}
                <button
                  type="button"
                  onClick={() => onPageChange(p)}
                  className={`min-h-[36px] min-w-[36px] rounded border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    p === page
                      ? 'border-[#183153] bg-[#183153] text-white'
                      : 'border-[#E3E8ED] bg-white text-[#303B46] hover:border-[#315B85]'
                  }`}
                >
                  {p}
                </button>
              </React.Fragment>
            );
          })}
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#E3E8ED] bg-white px-3 py-1.5 text-xs font-medium text-[#183153] transition-colors hover:border-[#315B85] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t('common.next')}
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
