"use client";

interface CasaDeltaLogoProps {
  variant?: "lino" | "carbon";
  height?: number;
  className?: string;
  /** Show only the isotype on narrow screens to keep tight headers from overflowing. */
  responsive?: boolean;
  onClick?: () => void;
}

const LOGO_SRC: Record<"lino" | "carbon", string> = {
  lino: "/casadelta/brand/logo-horizontal-lino.svg",
  carbon: "/casadelta/brand/logo-horizontal-carbon.svg",
};

const ISOTIPO_SRC: Record<"lino" | "carbon", string> = {
  lino: "/casadelta/brand/isotipo-lino.svg",
  carbon: "/casadelta/brand/isotipo-carbon.svg",
};

export default function CasaDeltaLogo({
  variant = "lino",
  height = 28,
  className = "",
  responsive = false,
  onClick,
}: CasaDeltaLogoProps) {
  return (
    <a
      href="#inicio"
      onClick={(event) => {
        if (!onClick) return;
        event.preventDefault();
        onClick();
      }}
      aria-label="Casa Delta, ir al inicio"
      className={`inline-flex shrink-0 items-center leading-none transition-opacity hover:opacity-80 ${className}`}
    >
      {responsive ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ISOTIPO_SRC[variant]}
            alt="Casa Delta"
            draggable={false}
            className="min-[480px]:hidden"
            style={{ height: Math.round(height * 1.05), width: "auto" }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={LOGO_SRC[variant]}
            alt="Casa Delta"
            draggable={false}
            className="hidden min-[480px]:block"
            style={{ height, width: "auto" }}
          />
        </>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={LOGO_SRC[variant]}
          alt="Casa Delta"
          draggable={false}
          style={{ height, width: "auto" }}
        />
      )}
    </a>
  );
}
