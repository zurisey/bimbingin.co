import { X } from "lucide-react";

export default function Modal({ onClose, children, maxWidth = "max-w-md" }) {
  return (
    <div
      className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`bg-white rounded-3xl p-6 md:p-8 w-full ${maxWidth} shadow-2xl relative max-h-[90vh] overflow-y-auto scroll-area animate-scale-in`}
      >
        {onClose && (
          <button
            onClick={onClose}
            className="absolute right-5 top-5 text-slate-400 hover:text-red-500 bg-slate-100 p-2 rounded-full transition-colors"
          >
            <X size={16} />
          </button>
        )}
        {children}
      </div>
    </div>
  );
}