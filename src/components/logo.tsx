import { Wheat } from "lucide-react";

export function Logo({ name, tone = "light" }: { name: string; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <span className="flex items-center gap-3">
      <span
        className={`grid size-11 shrink-0 place-items-center rounded-2xl ${
          dark ? "neu-dark text-harvest-400" : "neu-sm text-brand-700"
        }`}
      >
        <Wheat className="size-6" aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className={`text-lg font-bold ${dark ? "text-white" : "text-brand-800"}`}>{name}</span>
        <span className={`text-xs font-semibold tracking-[0.2em] ${dark ? "text-brand-200" : "text-muted"}`}>KSN</span>
      </span>
    </span>
  );
}
