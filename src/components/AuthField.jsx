"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function AuthField({ label, name, icon: Icon, type = "text", error, ...props }) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const ToggleIcon = visible ? Eye : EyeOff;

  return (
    <div>
      <label htmlFor={name} className="text-sm font-semibold">{label}</label>
      <div className="relative mt-2">
        <Icon aria-hidden className="pointer-events-none absolute left-[17px] top-1/2 size-[19px] -translate-y-1/2 text-muted" strokeWidth={1.75} />
        <input
          id={name}
          name={name}
          type={isPassword && visible ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`h-[52px] w-full rounded-xl border bg-white pl-12 placeholder:text-faint focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 ${isPassword ? "pr-13" : "pr-4"} ${error ? "border-danger" : "border-line-strong"}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={`${visible ? "Sembunyikan" : "Tampilkan"} ${label.toLowerCase()}`}
            className="absolute right-2 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:text-ink"
          >
            <ToggleIcon aria-hidden className="size-5" strokeWidth={1.75} />
          </button>
        )}
      </div>
      {error && <p id={`${name}-error`} className="mt-2 text-sm text-danger-text">{error}</p>}
    </div>
  );
}
