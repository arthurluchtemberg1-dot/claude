import type { SVGProps } from "react";

/** O lucide não traz mais ícones de marca; este segue o mesmo traço (24px, linha). */
export function IconeInstagram({ strokeWidth = 1.8, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.3" />
      <path d="M17.4 6.6h.01" />
    </svg>
  );
}
