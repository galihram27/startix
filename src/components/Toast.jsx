"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";

const DURATION = 3000;

export default function Toast({ children, onClose }) {
  const [visible, setVisible] = useState(true);

  function close() {
    setVisible(false);
    onClose?.();
  }

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      setVisible(false);
      onClose?.();
    }, DURATION);
    return () => clearTimeout(timer);
  }, [visible, onClose]);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-9 z-50 flex justify-center">
      {visible && (
        <div className="pointer-events-auto flex min-h-14 max-w-full items-center gap-3.5 rounded-xl bg-white py-2 pl-4 pr-2 shadow-[0_16px_48px_rgba(13,27,46,0.18)]">
          <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-success text-white">
            <Check aria-hidden className="size-[18px]" strokeWidth={3} />
          </span>
          <p className="min-w-0 break-words">{children}</p>
          <button type="button" onClick={close} aria-label="Tutup pesan" className="flex size-10 shrink-0 items-center justify-center rounded-lg text-muted hover:text-ink">
            <X aria-hidden className="size-[18px]" />
          </button>
        </div>
      )}
    </div>
  );
}
