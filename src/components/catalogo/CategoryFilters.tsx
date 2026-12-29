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
    <nav
      aria-label="Filtrar productos por categoría"
      className="mx-auto flex max-w-full justify-start gap-2.5 overflow-x-auto px-1 sm:justify-center"
    >
      <button
        type="button"
        aria-pressed={activeSlug === null}
        onClick={() => onChange(null)}
        className={[
          "focus-marca relative h-11 shrink-0 rounded-full border px-5 text-label transition-[color,background-color,border-color]",
          activeSlug === null
            ? "border-chocolate bg-chocolate text-crema"
            : "border-borde-sutil bg-blanco text-chocolate hover:border-borde-control",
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
              "focus-marca relative h-11 shrink-0 rounded-full border px-5 text-label transition-[color,background-color,border-color]",
              active
                ? "border-chocolate bg-chocolate text-crema"
                : "border-borde-sutil bg-blanco text-chocolate hover:border-borde-control",
            ].join(" ")}
          >
            {category.name}
          </button>
        );
      })}
    </nav>
  );
}
