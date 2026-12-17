import Link from "next/link";
import {
  Leaf, Building2, Cpu, Shirt, Briefcase, Plane, UtensilsCrossed,
  Palette, Sparkles, Heart, Car, Dumbbell, Monitor, Camera,
  LayoutGrid, Sofa, PawPrint, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  leaf: Leaf,
  "building-2": Building2,
  cpu: Cpu,
  shirt: Shirt,
  briefcase: Briefcase,
  plane: Plane,
  utensils: UtensilsCrossed,
  "paw-print": PawPrint,
  palette: Palette,
  sparkles: Sparkles,
  heart: Heart,
  car: Car,
  dumbbell: Dumbbell,
  monitor: Monitor,
  camera: Camera,
  sofa: Sofa,
};

interface Category {
  slug: string;
  name: string;
  description?: string | null;
  icon?: string | null;
}

const TINTS = [
  "from-brand-soft to-brand/20",
  "from-surface to-brand-soft",
  "from-white to-brand-soft",
  "from-brand-soft/70 to-white",
];

export function CategoryCards({ categories }: { categories: Category[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-3">
      {categories.map((c, i) => {
        const Icon = ICONS[c.icon || ""] ?? LayoutGrid;
        return (
          <Link
            key={c.slug}
            href={`/categories/${c.slug}`}
            className="group rounded-2xl border border-line bg-white p-4 hover:shadow-soft hover:border-brand/60 transition-all"
          >
            <span
              className={`w-10 h-10 rounded-xl bg-gradient-to-br ${TINTS[i % TINTS.length]} grid place-items-center mb-3 group-hover:scale-110 transition-transform`}
            >
              <Icon size={18} className="text-ink" />
            </span>
            <p className="text-[13.5px] font-bold truncate">{c.name}</p>
            {c.description && (
              <p className="text-[11.5px] text-muted truncate mt-0.5">{c.description}</p>
            )}
          </Link>
        );
      })}
    </div>
  );
}
