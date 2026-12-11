import { useEffect } from "react";
import { X } from "lucide-react";
import { QuotePhotoBrowser } from "@/components/admin/QuotePhotoBrowser";

interface Props {
  open: boolean;
  title: string;
  confirmLabel: string;
  onClose: () => void;
  onConfirm: (urls: string[]) => void;
}

export function QuotePhotoPicker({ open, title, confirmLabel, onClose, onConfirm }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] bg-black/80 flex items-start sm:items-center justify-center p-3 sm:p-8 overflow-y-auto" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-5xl bg-[#0f0f0f] border border-white/10 p-5 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-serif text-2xl">{title}</h3>
          <button onClick={onClose} aria-label="Chiudi" className="p-2 hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        <QuotePhotoBrowser
          actions={[
            {
              label: confirmLabel,
              onRun: (urls) => {
                onConfirm(urls);
                onClose();
              },
            },
          ]}
        />
      </div>
    </div>
  );
}
