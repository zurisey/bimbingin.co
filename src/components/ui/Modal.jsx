import { createPortal } from "react-dom";
import { X } from "lucide-react";

export default function Modal({ onClose, children, maxWidth = "max-w-lg" }) {
  const modalNode = (
    <div
      className="fixed inset-0 w-screen h-screen bg-[#141310]/55 z-[250] flex items-center justify-center p-4 backdrop-blur-[3px] animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`bg-bimbingin-beige border-[1.5px] border-bimbingin-dark/25 rounded-[20px] p-6 md:p-7 w-full ${maxWidth} shadow-2xl relative max-h-[90vh] overflow-y-auto scroll-area animate-scale-in`}
      >
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="absolute right-4 top-4 text-bimbingin-dark hover:bg-bimbingin-dark/10 p-2 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        )}
        {children}
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modalNode, document.body) : modalNode;
}
