import { asset } from "@/lib/format";

export function Logo({ name, tone = "light" }: { name: string; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <span className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- static SVG, no resizing needed */}
      <img src={asset("/brand/ksn-logo.svg")} alt="KSN" width={76} height={44} className="h-11 w-auto shrink-0" />
      <span className={`text-base leading-tight font-bold sm:text-lg ${dark ? "text-white" : "text-brand-800"}`}>{name}</span>
    </span>
  );
}
