/* Finny's mark: a four-point sparkle with a small plus. It breathes and
   twinkles gently so Finny feels present. The motion is plain CSS
   (fc-finny-* in globals.css) and stops for anyone who prefers reduced
   motion. Drawn in currentColor, so it takes the colour of where it sits. */
export function FinnyLogo({ size = 20, animated = true, className }: { size?: number; animated?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} style={{ overflow: "visible" }}>
      <g className={animated ? "fc-finny-star" : undefined}>
        <path d="M10.5 4.5C11.2 10.2 12.3 11.3 18 12C12.3 12.7 11.2 13.8 10.5 19.5C9.8 13.8 8.7 12.7 3 12C8.7 11.3 9.8 10.2 10.5 4.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </g>
      <g className={animated ? "fc-finny-plus" : undefined}>
        <path d="M19.5 2.5V7M17.25 4.75H21.75" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </svg>
  );
}
