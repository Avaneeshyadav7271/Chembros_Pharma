import React from 'react';
import { useLocation } from 'react-router-dom';
import { useSite } from '../../context/SiteContext.jsx';

const PREFILLED_MESSAGE =
  'Hello Chembros Pharma, I would like to know more about your products and services. Please assist me.';

const normalizeWhatsappDigits = (raw = '') => {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (digits.length < 8 || digits.length > 15) return '';
  if (/^0+$/.test(digits) || digits === '1234567890' || digits === '9876543210') return '';
  return digits;
};

const WhatsAppButton = () => {
  const { content } = useSite();
  const location = useLocation();

  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const configured = content?.companyInfo?.whatsappNumber || import.meta.env.VITE_WHATSAPP_NUMBER || '';
  const digits = normalizeWhatsappDigits(configured);

  if (!digits) {
    return null;
  }

  const href = `https://wa.me/${digits}?text=${encodeURIComponent(PREFILLED_MESSAGE)}`;

  return (
    <div className="group fixed bottom-5 right-5 z-40 sm:bottom-6 sm:right-6">
      <span
        role="tooltip"
        className="pointer-events-none absolute right-full top-1/2 mr-3 hidden -translate-y-1/2 whitespace-nowrap rounded bg-[#1F2430] px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-card transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 sm:block"
      >
        Chat with us
      </span>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        title="Chat with us"
        aria-label="Chat with us"
        data-testid="whatsapp-support-button"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-card transition-colors hover:bg-[#1EBE5D] focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2 sm:h-14 sm:w-14"
      >
        <svg viewBox="0 0 32 32" className="h-6 w-6 fill-current sm:h-7 sm:w-7" aria-hidden="true">
          <path d="M16.04 2.67c-7.35 0-13.33 5.98-13.33 13.33 0 2.35.61 4.64 1.78 6.67L2.6 29.33l6.83-1.79a13.26 13.26 0 0 0 6.61 1.77h.01c7.35 0 13.33-5.98 13.33-13.33S23.39 2.67 16.04 2.67zm7.76 18.92c-.33.92-1.91 1.76-2.66 1.87-.68.1-1.54.15-2.49-.16-.58-.19-1.32-.44-2.27-.85-4-1.73-6.61-5.76-6.81-6.03-.2-.27-1.63-2.17-1.63-4.14 0-1.97 1.03-2.94 1.4-3.34.37-.4.8-.5 1.07-.5.27 0 .53 0 .76.01.24.01.57-.09.89.68.33.79 1.12 2.74 1.22 2.94.1.2.17.43.03.7-.13.27-.2.43-.4.66-.2.24-.42.53-.6.71-.2.2-.41.41-.18.81.23.4 1.04 1.72 2.24 2.79 1.54 1.37 2.84 1.8 3.24 2 .4.2.64.17.87-.1.24-.27 1.01-1.17 1.28-1.58.27-.4.53-.33.9-.2.37.13 2.33 1.1 2.73 1.3.4.2.67.3.77.47.1.17.1.98-.23 1.9z" />
        </svg>
      </a>
    </div>
  );
};

export default WhatsAppButton;
