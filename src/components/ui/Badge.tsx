import type { ReactNode } from "react";

type BadgeTone = "orange" | "silver" | "dark";

const TONE_CLASSES: Record<BadgeTone, string> = {
  orange:
    "bg-[#FF7518]/15 text-[#FF7518] border border-[#FF7518]/35",
  silver:
    "bg-[#DDE1E6] text-[#20242B] border border-[#BCC3CE]",
  dark:
    "bg-[#292F38] text-[#DDE1E6] border border-[#343B47]",
};

interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = "dark", className = "", children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-[4px] px-2.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-medium tracking-[0.06em] uppercase ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
