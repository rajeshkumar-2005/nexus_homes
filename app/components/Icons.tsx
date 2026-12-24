import type { SVGProps } from "react";

// pathLength={1} lets each line be "drawn" with a dash offset
const Base = ({ children, ...props }: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.3}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    {children}
  </svg>
);
const draw = { pathLength: 1, strokeDasharray: 1, "data-draw": true };

export const PinIcon = (p: SVGProps<SVGSVGElement>) => (
  <Base {...p}>
    <path {...draw} d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.900 12 21 12 21z" />
    <path {...draw} d="M9 11V9l3-2.300L15 9v2.500H9z" />
  </Base>
);
export const PhoneIcon = (p: SVGProps<SVGSVGElement>) => (
  <Base {...p}>
    <path {...draw} d="M6.500 3h3l1.500 4.500-2 1.500a12 12 0 0 0 6 6l1.500-2 4.500 1.500v3a2 2 0 0 1-2.200 2C10.500 18.900 5.100 13.500 4.500 5.200A2 2 0 0 1 6.500 3z" />
  </Base>
);
export const MailIcon = (p: SVGProps<SVGSVGElement>) => (
  <Base {...p}>
    <path {...draw} d="M3 6h18v12H3z" />
    <path {...draw} d="M3 6.500l9 7 9-7" />
  </Base>
);
export const ChatIcon = (p: SVGProps<SVGSVGElement>) => (
  <Base {...p}>
    <path d="M4 5h16v11H10l-5 4v-4H4z" />
    <path d="M8 10.500h.010M12 10.500h.010M16 10.500h.010" />
  </Base>
);
export const WhatsAppIcon = (p: SVGProps<SVGSVGElement>) => (
  <Base {...p} strokeWidth={1.6}>
    <path d="M3.500 20.500l1.300-4.200a8.500 8.500 0 1 1 3 3z" />
    <path d="M9 8c-.800.800-.600 2.600 1.200 4.500S14 15 15.200 14.800l1-1.300-2.200-1.100-.900.900c-1.200-.500-2.100-1.400-2.700-2.600l.800-.900L10.200 7.700z" />
  </Base>
);
export const InstagramIcon = (p: SVGProps<SVGSVGElement>) => (
  <Base {...p}>
    <rect x="3.500" y="3.500" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <path d="M17 7h.010" />
  </Base>
);
export const FacebookIcon = (p: SVGProps<SVGSVGElement>) => (
  <Base {...p}>
    <path d="M15 4h-2a3.500 3.500 0 0 0-3.500 3.500V20M7 12h7" />
  </Base>
);
export const LinkedInIcon = (p: SVGProps<SVGSVGElement>) => (
  <Base {...p}>
    <path d="M6 10v9M6 6h.010M11 19v-9M11 13.500a3.500 3.500 0 0 1 7 0V19" />
  </Base>
);
export const YouTubeIcon = (p: SVGProps<SVGSVGElement>) => (
  <Base {...p}>
    <rect x="3" y="6" width="18" height="12" rx="4" />
    <path d="M10.500 9.500l4.500 2.500-4.500 2.500z" />
  </Base>
);
