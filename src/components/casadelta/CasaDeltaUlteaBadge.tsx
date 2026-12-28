/**
 * ULTEA signature capsule, replicated from Miravel's badge: viw lockup,
 * "Una tecnología diseñada por / Concepto imaginado por" and Rulo's real
 * ULTEA wordmark SVG, adapted to Casa Delta's charcoal/amber palette.
 */
export default function CasaDeltaUlteaBadge() {
  return (
    <div
      className="pointer-events-none fixed bottom-2 right-4 z-30 hidden select-none items-center gap-2.5 rounded-full border border-[#E3A857]/24 bg-[#171310]/58 px-3.5 py-1.5 text-[#F2ECE3] shadow-[0_10px_30px_rgba(10,8,6,0.28)] backdrop-blur-md md:flex md:right-5"
      aria-label="viw, una tecnología diseñada por ULTEA. Concepto imaginado por ULTEA"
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
          <circle cx="22.4" cy="7.3" r="1.7" fill="#E3A857" />
        </svg>
        <span
          className="text-[17px] font-semibold leading-none tracking-[-0.06em] text-[#F2ECE3]/95"
          style={{ fontFamily: "var(--font-poppins), ui-sans-serif, sans-serif" }}
        >
          viw
        </span>
      </span>

      <span aria-hidden="true" className="h-5 w-px bg-[#F2ECE3]/24" />

      <span className="text-[5.5px] font-medium uppercase leading-[1.7] tracking-[0.16em] text-[#F2ECE3]/58">
        Una tecnología diseñada por
        <br />
        Concepto imaginado por
      </span>

      {/* ULTEA wordmark supplied by Rulo (public/brand/ultea-wordmark.svg) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/ultea-wordmark.svg"
        alt="ULTEA"
        className="h-[13px] w-auto shrink-0 [filter:drop-shadow(0_0_6px_rgba(227,168,87,0.45))]"
      />
    </div>
  );
}
