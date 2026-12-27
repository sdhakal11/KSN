import { Cog, Drill, Package, Shovel, Sprout, Tractor, Wheat, Wind, Wrench, type LucideIcon } from "lucide-react";

/** Icon for a category ID. Unknown categories get a generic box. */
const byCategory: Record<string, LucideIcon> = {
  tractors: Tractor,
  harvesting: Wheat,
  planting: Sprout,
  tillage: Cog,
  "post-harvest": Wind,
  other: Wrench,
  // older IDs, kept so existing sheets still get icons
  rotavators: Cog,
  cultivators: Shovel,
  threshers: Wheat,
  seeders: Sprout,
  "power-tools": Drill,
};

export function CategoryIcon({ id, className }: { id: string; className?: string }) {
  const Icon = byCategory[id] ?? Package;
  return <Icon className={className} aria-hidden="true" />;
}
