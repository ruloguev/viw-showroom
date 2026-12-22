"use client";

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
        <span className="mt-1.5 text-[0.46rem] font-bold uppercase tracking-[0.22em] text-[#D9B777]/82">
          Residencial campestre · Frente al volcán
        </span>
      ) : null}
    </a>
  );
}
