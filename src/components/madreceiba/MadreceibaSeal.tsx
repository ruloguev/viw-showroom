interface MadreceibaSealProps {
  /** Extra layout classes for the lockup (alignment, margins). */
  className?: string;
}

/**
 * VIW attribution seal used across the Madreceiba showroom. The wordmark is a
 * compact serif lockup plus the brand mark, followed by the studio credit.
 */
export default function MadreceibaSeal({
  className = "",
}: MadreceibaSealProps) {
  return (
    <div
      className={`flex items-center gap-2.5 text-[#F1E8DD] ${className}`}
      aria-label="viw, una tecnología diseñada por Ultea"
    >
      <span className="flex items-center gap-1.5">
        <svg
          viewBox="0 0 26 26"
          className="h-3.5 w-3.5 shrink-0"
          aria-hidden="true"
        >
          <path
            d="M4 8.5 8.4 20 12 10.7 15.6 20 20 8.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="22.4" cy="7.3" r="1.7" fill="#D33E00" />
        </svg>
        <span className="mrd-serif text-[16px] italic leading-none tracking-[-0.07em] text-[#F1E8DD]/92">
          viw
        </span>
      </span>

      <span className="h-4 w-px bg-[#F1E8DD]/18" />

      <span className="mrd-mono text-[5.5px] uppercase leading-[1.7] tracking-[0.16em] text-[#F1E8DD]/32">
        Una tecnología
        <br />
        <span className="text-[#F1E8DD]/52">diseñada por Ultea</span>
      </span>
    </div>
  );
}
