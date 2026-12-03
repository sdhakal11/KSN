import { Cog, Drill, Package, Shovel, Sprout, Tractor, Wheat, type LucideIcon } from "lucide-react";

/** Icon for a category ID. Unknown categories get a generic box. */
const byCategory: Record<string, LucideIcon> = {
  tractors: Tractor,
  rotavators: Cog,
  cultivators: Shovel,
  threshers: Wheat,
  "power-tools": Drill,
  seeders: Sprout,
};

export function CategoryIcon({ id, className }: { id: string; className?: string }) {
  const Icon = byCategory[id] ?? Package;
  return <Icon className={className} aria-hidden="true" />;
}
