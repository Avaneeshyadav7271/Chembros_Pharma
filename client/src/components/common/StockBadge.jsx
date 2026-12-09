import React from 'react';
import { useTranslation } from 'react-i18next';

const STATUS_STYLES = {
  in_stock: 'border-[#4D8985]/35 bg-[#4D8985]/10 text-[#336662]',
  low_stock: 'border-amber-300 bg-amber-50 text-amber-800',
  out_of_stock: 'border-[#E3E8ED] bg-[#F5F7F9] text-[#687583]'
};

const StockBadge = ({ status = 'out_of_stock' }) => {
  const { t } = useTranslation();
  const style = STATUS_STYLES[status] || STATUS_STYLES.out_of_stock;
  const label = t(`products.stock.${status}`, { defaultValue: status });

  return (
    <span className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold ${style}`}>
      {label}
    </span>
  );
};

export default StockBadge;
