import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const Pagination = ({ page, pages, onPageChange }) => {
  const { t } = useTranslation();
  if (!pages || pages <= 1) return null;

  return (
    <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#E4E7EC] pt-5 sm:flex-row">
      <span className="text-xs font-medium text-[#5B6270]">
        {t('common.pageOf', { page, pages })}
      </span>
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#E4E7EC] bg-white px-3 py-1.5 text-xs font-medium text-[#1F2430] transition-colors hover:border-[#D7262E] hover:text-[#D7262E] disabled:cursor-not-allowed disabled:opacity-50"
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
                {showEllipsis && <span className="px-1 text-xs text-[#5B6270]">...</span>}
                <button
                  type="button"
                  onClick={() => onPageChange(p)}
                  className={`min-h-[36px] min-w-[36px] rounded border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    p === page
                      ? 'border-[#D7262E] bg-[#D7262E] text-white'
                      : 'border-[#E4E7EC] bg-white text-[#1F2430] hover:border-[#D7262E] hover:text-[#D7262E]'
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
          className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#E4E7EC] bg-white px-3 py-1.5 text-xs font-medium text-[#1F2430] transition-colors hover:border-[#D7262E] hover:text-[#D7262E] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t('common.next')}
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
