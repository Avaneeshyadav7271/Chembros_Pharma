import React from 'react';
import { X } from 'lucide-react';

const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-2xl' }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#183153]/50 p-4">
      <div className={`w-full ${maxWidth} rounded border border-[#E3E8ED] bg-white shadow-lg`}>
        <div className="flex items-center justify-between border-b border-[#E3E8ED] px-5 py-4">
          <h3 className="text-base font-semibold text-[#183153]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#687583] hover:bg-[#F5F7F9] hover:text-[#183153]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[80vh] overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
