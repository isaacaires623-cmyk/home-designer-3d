import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ViewTransitionLink } from "@/features/marketing/ViewTransitionLink";

type ButtonVariant = "primary" | "silver" | "outline" | "dark" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#FF7518] text-[#16191F] font-semibold hover:bg-[#E8630C] active:bg-[#D55808] shadow-[0_2px_12px_rgba(255,117,24,0.25)]",
  silver:
    "bg-[#DDE1E6] text-[#20242B] font-semibold hover:bg-[#EDF0F4] active:bg-[#D3D8DF]",
  outline:
    "border border-[#DDE1E6]/35 text-[#DDE1E6] bg-transparent hover:bg-[#DDE1E6]/10 hover:border-[#DDE1E6]/65",
  dark:
    "bg-[#20242B] text-[#DDE1E6] font-semibold hover:bg-[#292F38] border border-[#343B47]",
  ghost:
    "text-[#DDE1E6] hover:bg-[#DDE1E6]/10",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm rounded-[6px] gap-1.5",
  md: "h-11 px-5 text-sm rounded-[8px] gap-2",
  lg: "h-12 px-6 text-[15px] rounded-[8px] gap-2.5",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center whitespace-nowrap transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export interface LinkButtonProps {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  id?: string;
  children: ReactNode;
}

export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  className = "",
  id,
  children,
}: LinkButtonProps) {
  return (
    <ViewTransitionLink
      id={id}
      href={href}
      className={`inline-flex items-center justify-center whitespace-nowrap transition-colors duration-200 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
    >
      {children}
    </ViewTransitionLink>
  );
}
