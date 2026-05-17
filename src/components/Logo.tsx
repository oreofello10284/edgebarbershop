import Image from "next/image";
import Link from "next/link";

interface LogoProps {
  showSubtitle?: boolean;
  size?: "sm" | "md" | "lg";
}

const sizes = {
  sm: { width: 120, height: 40, subtitle: "text-xs" },
  md: { width: 160, height: 52, subtitle: "text-sm" },
  lg: { width: 220, height: 72, subtitle: "text-base" },
};

export function Logo({ showSubtitle = true, size = "md" }: LogoProps) {
  const s = sizes[size];

  return (
    <Link href="/" className="flex flex-col items-start gap-0.5">
      <Image
        src="/edge-logo.png"
        alt="Edge Barbershop"
        width={s.width}
        height={s.height}
        className="h-auto w-auto max-h-14 object-contain"
        priority
      />
      {showSubtitle && (
        <span className={`${s.subtitle} font-medium tracking-wide text-ink/60`}>
          Barbershop
        </span>
      )}
    </Link>
  );
}

export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block font-black italic tracking-tight text-edge ${className}`}
      style={{
        textShadow:
          "1px 1px 0 #000, 2px 2px 0 #000, 3px 3px 0 rgba(0,0,0,0.25)",
      }}
      aria-hidden
    >
      EDGE
    </span>
  );
}
