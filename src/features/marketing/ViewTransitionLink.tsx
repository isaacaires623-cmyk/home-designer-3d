"use client";

import Link, { type LinkProps } from "next/link";
import { useRouter, usePathname } from "next/navigation";
import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { runViewTransition } from "@/lib/view-transition";

type ViewTransitionLinkProps = LinkProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps>;

/**
 * Link de navegação que coordena transições suaves com a View Transitions API
 * nativa sem quebrar cliques com modificadores (nova aba) ou âncoras locais.
 */
export function ViewTransitionLink({
  href,
  onClick,
  children,
  ...rest
}: ViewTransitionLinkProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const targetHref = typeof href === "string" ? href : href.pathname || "/";
    if (
      targetHref.startsWith("http") ||
      targetHref.startsWith("mailto:") ||
      targetHref.startsWith("#") ||
      targetHref === pathname
    ) {
      return;
    }

    event.preventDefault();
    runViewTransition(() => {
      router.push(targetHref);
    });
  };

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
