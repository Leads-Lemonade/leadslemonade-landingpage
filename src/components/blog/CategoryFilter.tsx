import type { Category } from "@/lib/blog-data";

interface CategoryFilterProps {
  categories: readonly Category[];
  active: string;
  onSelect: (category: string) => void;
  counts: Record<string, number>;
}

export default function CategoryFilter({ categories, active, onSelect, counts }: CategoryFilterProps) {
  const items = ["All", ...categories];

  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((item) => {
        const isActive = active === item;
        return (
          <button
            key={item}
            aria-pressed={isActive}
            onClick={() => onSelect(item)}
            aria-pressed={isActive}
            className="shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors"
            style={
              isActive
                ? {
                    background: "var(--color-accent)",
                    color: "var(--color-accent-ink)",
                    border: "1px solid var(--color-ink)",
                  }
                : {
                    background: "var(--color-paper-2)",
                    color: "var(--color-ink-2)",
                    border: "1px solid var(--color-rule)",
                  }
            }
          >
            {item}
            {counts[item] !== undefined && (
              <span className="ml-2 text-xs">{counts[item]}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
