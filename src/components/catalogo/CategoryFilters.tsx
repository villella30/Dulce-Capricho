"use client";

interface Category {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
}

interface CategoryFiltersProps {
  categories: readonly Category[];
  activeSlug: string | null;
  onChange: (slug: string | null) => void;
}

export function CategoryFilters({
  categories,
  activeSlug,
  onChange,
}: CategoryFiltersProps) {
  return (
    <div
      aria-label="Filtrar productos por categoría"
      className="flex flex-wrap gap-2"
    >
      <button
        type="button"
        aria-pressed={activeSlug === null}
        onClick={() => onChange(null)}
        className={[
          "focus-marca h-11 rounded-sm border px-4 text-label transition-[background-color,border-color,color]",
          activeSlug === null
            ? "border-chocolate bg-chocolate text-crema"
            : "border-borde-control bg-fondo-base text-chocolate hover:border-tinta hover:bg-rosa-pastel hover:text-tinta",
        ].join(" ")}
      >
        Todas
      </button>
      {categories.map((category) => {
        const active = activeSlug === category.slug;
        return (
          <button
            key={category.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(category.slug)}
            className={[
              "focus-marca h-11 rounded-sm border px-4 text-label transition-[background-color,border-color,color]",
              active
                ? "border-chocolate bg-chocolate text-crema"
                : "border-borde-control bg-fondo-base text-chocolate hover:border-tinta hover:bg-rosa-pastel hover:text-tinta",
            ].join(" ")}
          >
            {category.name}
          </button>
        );
      })}
    </div>
  );
}
