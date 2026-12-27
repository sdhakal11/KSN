export function Logo({ name, tone = "light" }: { name: string; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <span className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- static SVG, no resizing needed */}
      <img src="/brand/ksn-logo-simple.svg" alt="KSN" width={76} height={44} className="h-11 w-auto shrink-0" />
      <span className={`text-lg leading-tight font-bold ${dark ? "text-white" : "text-brand-800"}`}>{name}</span>
    </span>
  );
}
