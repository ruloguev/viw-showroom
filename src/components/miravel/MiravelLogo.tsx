"use client";

export const MIRAVEL_TAGLINE =
  "Experiencia residencial temática · En los bosques de la falda del volcán";

export const MIRAVEL_PLACE_LINE =
  "En los bosques de la falda del volcán";

interface MiravelLogoProps {
  className?: string;
  onClick?: () => void;
  compact?: boolean;
}

export default function MiravelLogo({
  className = "",
  onClick,
  compact = false,
}: MiravelLogoProps) {
  return (
    <a
      href="#inicio"
      onClick={(event) => {
        if (!onClick) return;
        event.preventDefault();
        onClick();
      }}
      aria-label="Miravel, ir al inicio"
      className={`group inline-flex flex-col leading-none ${className}`}
    >
      <span className="mv-wordmark text-[1.32rem] text-[#F4EEDF] transition-colors group-hover:text-[#D9B777] sm:text-[1.5rem]">
        Miravel
      </span>
      {!compact ? (
        <span className="mt-1.5 max-w-[250px] text-[0.42rem] font-bold uppercase leading-[1.55] tracking-[0.15em] text-[#D9B777]/82 sm:max-w-none sm:text-[0.46rem] sm:tracking-[0.18em]">
          {MIRAVEL_TAGLINE}
        </span>
      ) : null}
    </a>
  );
}
