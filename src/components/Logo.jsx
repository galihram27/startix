import { Zap } from "lucide-react";

export default function Logo() {
  return (
    <span className="flex items-center gap-2 text-[26px] font-extrabold leading-none tracking-tight text-ink">
      <Zap aria-hidden className="size-7 fill-primary text-primary" />
      Startix
    </span>
  );
}
