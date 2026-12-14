import Image from "next/image";

export default function MadreceibaLogo({
  className = "h-6 w-auto",
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src="/madreceiba/logo.svg"
      alt="Madreceiba"
      width={328}
      height={72}
      priority={priority}
      className={className}
    />
  );
}
