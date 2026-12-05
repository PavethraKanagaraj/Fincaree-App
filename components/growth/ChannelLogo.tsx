import { type ChannelId } from "./growth-data";

/* Simple marks for each platform, drawn here so no extra package or download is
   needed. They follow each brand's colours and shapes but are not the official
   artwork. Swap in the official files before launch. */
export function ChannelLogo({ id, size = 20 }: { id: ChannelId; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", "aria-hidden": true as const, className: "shrink-0" };
  switch (id) {
    case "linkedin":
      return (
        <svg {...common}>
          <rect width="24" height="24" rx="5" fill="#0A66C2" />
          <rect x="4.6" y="9.4" width="3" height="9.6" fill="#fff" />
          <circle cx="6.1" cy="6" r="1.8" fill="#fff" />
          <path d="M10.2 9.4h2.9v1.3c.5-.9 1.6-1.6 3.1-1.6 2.7 0 3.3 1.8 3.3 4.1V19h-3v-5c0-1.2 0-2.3-1.5-2.3s-1.8 1.1-1.8 2.3v5h-3V9.4z" fill="#fff" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common}>
          <defs>
            <linearGradient id="ig-grad" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#FEDA75" />
              <stop offset="0.35" stopColor="#FA7E1E" />
              <stop offset="0.6" stopColor="#D62976" />
              <stop offset="1" stopColor="#4F5BD5" />
            </linearGradient>
          </defs>
          <rect width="24" height="24" rx="6" fill="url(#ig-grad)" />
          <rect x="5.5" y="5.5" width="13" height="13" rx="4" fill="none" stroke="#fff" strokeWidth="1.6" />
          <circle cx="12" cy="12" r="3.1" fill="none" stroke="#fff" strokeWidth="1.6" />
          <circle cx="16.1" cy="7.9" r="0.95" fill="#fff" />
        </svg>
      );
    case "youtube":
      return (
        <svg {...common}>
          <rect y="3.5" width="24" height="17" rx="5" fill="#FF0000" />
          <path d="M9.8 8.7v6.6l5.7-3.3-5.7-3.3z" fill="#fff" />
        </svg>
      );
    case "facebook":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="12" fill="#1877F2" />
          <path d="M13.3 24v-8.6h2.8l.5-3.4h-3.3V9.8c0-1 .4-1.8 1.9-1.8h1.5V5.1c-.3 0-1.3-.1-2.4-.1-2.5 0-4.2 1.5-4.2 4.3V12H7.3v3.4h2.8V24h3.2z" fill="#fff" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="12" fill="#25D366" />
          <path d="M12 5.2a6.8 6.8 0 0 0-5.8 10.3L5.2 18.8l3.4-1a6.8 6.8 0 1 0 3.4-12.6z" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M9.6 8.9c.2-.3.6-.3.8 0l.7 1.3c.1.2.1.4 0 .6l-.4.5c.6 1.1 1.4 1.9 2.5 2.5l.5-.4c.2-.2.4-.2.6-.1l1.3.7c.3.2.3.6 0 .9-.5.6-1.2.9-2 .7-2.3-.6-4-2.3-4.6-4.6-.1-.8.2-1.5.6-2.1z" fill="#fff" />
        </svg>
      );
  }
}
