import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  showClose?: boolean;
}

export default function BottomSheet({ open, onClose, title, children, showClose = true }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button
        aria-label="Close sheet"
        className="absolute inset-0 bg-ink-900/40 animate-fade-in"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-md bg-white rounded-t-3xl shadow-sheet animate-sheet-up flex flex-col max-h-[92vh]"
      >
        <div className="pt-2 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-ink-200" />
        </div>
        {(title || showClose) && (
          <div className="px-5 pt-1 pb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink-900">{title}</h2>
            {showClose && (
              <button
                aria-label="Close"
                onClick={onClose}
                className="w-9 h-9 rounded-full hover:bg-ink-100 flex items-center justify-center text-ink-500"
              >
                <X size={20} />
              </button>
            )}
          </div>
        )}
        <div className="overflow-y-auto px-5 pb-6 safe-bottom">{children}</div>
      </div>
    </div>
  );
}
