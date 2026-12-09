import React from 'react';
import { useTranslation } from 'react-i18next';

const LoadingSpinner = ({ label }) => {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E3E8ED] border-t-[#315B85]" />
      <p className="mt-3 text-sm text-[#687583]">{label || t('common.loading')}</p>
    </div>
  );
};

export default LoadingSpinner;
