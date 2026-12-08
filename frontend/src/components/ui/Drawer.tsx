"use client";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

type Side = "start" | "end" | "bottom" | "top";

export function Drawer({ open, onClose, title, side = "end", closeLabel, children }: {
  open: boolean; onClose: () => void; title: string; side?: Side; closeLabel: string; children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      d.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }} aria-label={title} className={`sheet sheet-${side}`}>
      {open && (
        <div className="flex h-full max-h-[inherit] flex-col">
          <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-3">
            <p className="eyebrow !text-ink">{title}</p>
            <button type="button" className="icon-btn -me-3" onClick={onClose} aria-label={closeLabel}><X size={20} strokeWidth={1.5} /></button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
        </div>
      )}
    </dialog>
  );
}
