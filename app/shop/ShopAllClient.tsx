"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import PageBackNav from "@/components/PageBackNav";
import ProductGrid from "@/components/ProductGrid";
import ProductGridSkeleton from "@/components/ProductGridSkeleton";
import { EmptyStateCatalog } from "@/components/empty-state";
import { parseColorVariants } from "@/lib/colorVariants";
import { majorSlugFromName } from "@/lib/majors";
import type { ProductCatalog } from "@/lib/types/product";

type Tab = "all" | "major" | "merch";
type Sort = "newest" | "price-asc" | "price-desc" | "name";

const CATEGORIES: { id: Tab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "major", label: "Majors" },
  { id: "merch", label: "QuadWear Merch" },
];

const SORT_OPTIONS: { id: Sort; label: string }[] = [
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "name", label: "Name: A to Z" },
];

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL"];

function parseTab(value: string | null): Tab {
  return value === "major" || value === "merch" ? value : "all";
}

function parseSort(value: string | null): Sort {
  return SORT_OPTIONS.some((o) => o.id === value) ? (value as Sort) : "newest";
}

function parseSizes(json: string): Record<string, number> {
  try {
    const parsed = JSON.parse(json || "{}") as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, number>)
      : {};
  } catch {
    return {};
  }
}

function isLightHex(hex: string, name: string) {
  return /^#f/i.test(hex.trim()) || name.toLowerCase() === "white";
}

const sectionTitle = "text-sm font-bold uppercase tracking-wide text-black mb-3";
const sectionWrap = "mt-5 border-t-2 border-black/10 pt-5";

export default function ShopAllClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const tab = parseTab(searchParams.get("category"));
  const sort = parseSort(searchParams.get("sort"));
  const selectedMajors = searchParams.getAll("major");
  // Only one color can be active at a time (extra ?color= values in a URL are ignored).
  const selectedColor = searchParams.get("color")?.toLowerCase() ?? null;
  const selectedColors = selectedColor ? [selectedColor] : [];
  const selectedSize = searchParams.get("size");

  const [products, setProducts] = useState<ProductCatalog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("/api/products");
        const data = (await res.json()) as unknown;
        setProducts(Array.isArray(data) ? (data as ProductCatalog[]) : []);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  /** Build a /shop URL from the current params with changes applied. */
  const buildHref = (mutate: (p: URLSearchParams) => void) => {
    const next = new URLSearchParams(searchParams.toString());
    mutate(next);
    const qs = next.toString();
    return qs ? `/shop?${qs}` : "/shop";
  };

  const update = (mutate: (p: URLSearchParams) => void) => {
    router.replace(buildHref(mutate), { scroll: false });
  };

  const setColor = (color: string) => {
    update((p) => {
      const isActive = p.get("color")?.toLowerCase() === color;
      p.delete("color");
      if (!isActive) p.set("color", color);
    });
  };

  const toggleMulti = (key: "major", value: string) => {
    update((p) => {
      const current = p.getAll(key);
      p.delete(key);
      const nextValues = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      nextValues.forEach((v) => p.append(key, v));
    });
  };

  const setSize = (size: string) => {
    update((p) => {
      if (p.get("size") === size) p.delete("size");
      else p.set("size", size);
    });
  };

  const setSort = (value: Sort) => {
    update((p) => {
      if (value === "newest") p.delete("sort");
      else p.set("sort", value);
    });
  };

  const categoryHref = (id: Tab) =>
    buildHref((p) => {
      if (id === "all") p.delete("category");
      else p.set("category", id);
      // Merch products have no major, so a major filter would hide them all.
      if (id === "merch") p.delete("major");
    });

  const clearHref = buildHref((p) => {
    p.delete("major");
    p.delete("color");
    p.delete("size");
  });

  const counts = useMemo<Record<Tab, number>>(
    () => ({
      all: products.length,
      major: products.filter((p) => p.category === "major").length,
      merch: products.filter((p) => p.category === "merch").length,
    }),
    [products],
  );

  /** Products in the chosen category, before attribute filters (drives which options exist). */
  const inCategory = useMemo(
    () => (tab === "all" ? products : products.filter((p) => p.category === tab)),
    [products, tab],
  );

  const majorOptions = useMemo(() => {
    const map = new Map<string, string>();
    inCategory.forEach((p) => {
      if (p.category === "major" && p.major) {
        map.set(majorSlugFromName(p.major), p.major);
      }
    });
    return Array.from(map, ([slug, name]) => ({ slug, name })).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [inCategory]);

  const colorOptions = useMemo(() => {
    const map = new Map<string, { name: string; hex: string }>();
    inCategory.forEach((p) => {
      parseColorVariants(p.colorVariants).forEach((v) => {
        const key = v.name.toLowerCase();
        if (!map.has(key)) map.set(key, { name: v.name, hex: v.hex });
      });
    });
    return Array.from(map, ([key, v]) => ({ key, ...v }));
  }, [inCategory]);

  const sizeOptions = useMemo(() => {
    const found = new Set<string>();
    inCategory.forEach((p) => {
      Object.entries(parseSizes(p.sizes)).forEach(([size, qty]) => {
        if (qty > 0) found.add(size);
      });
    });
    return Array.from(found).sort((a, b) => {
      const ai = SIZE_ORDER.indexOf(a);
      const bi = SIZE_ORDER.indexOf(b);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });
  }, [inCategory]);

  const filteredProducts = useMemo(() => {
    let list = inCategory;

    if (selectedMajors.length > 0) {
      list = list.filter(
        (p) => p.major && selectedMajors.includes(majorSlugFromName(p.major)),
      );
    }
    if (selectedColors.length > 0) {
      list = list.filter((p) =>
        parseColorVariants(p.colorVariants).some((v) =>
          selectedColors.includes(v.name.toLowerCase()),
        ),
      );
    }
    if (selectedSize) {
      list = list.filter((p) => (parseSizes(p.sizes)[selectedSize] ?? 0) > 0);
    }

    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    else if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inCategory, searchParams, sort]);

  const activeFilterCount =
    selectedMajors.length + selectedColors.length + (selectedSize ? 1 : 0);

  const showMajor = tab !== "merch" && majorOptions.length > 0;
  const showColor = colorOptions.length > 0;
  const selectedColorName = selectedColor
    ? (colorOptions.find((c) => c.key === selectedColor)?.name ?? null)
    : null;
  const showSize = sizeOptions.length > 0;
  const hasAnyFilter = showMajor || showColor || showSize;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <PageBackNav href="/" label="← Home" />
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-black">Shop</h1>
        <p className="text-lg text-gray-600 mt-3 max-w-2xl">
          Hand-drawn major designs and QuadWear merch, all in one place.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start">
        <aside className="lg:sticky lg:top-28">
          <div className="rounded-lg border-4 border-black bg-white p-4">
            <nav aria-label="Product categories">
              <h2 className={sectionTitle}>Category</h2>
              <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
                {CATEGORIES.map((c) => {
                  const active = c.id === tab;
                  return (
                    <li key={c.id} className="lg:w-full">
                      <Link
                        href={categoryHref(c.id)}
                        scroll={false}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center justify-between gap-3 rounded-lg border-2 px-3 py-2 font-semibold transition-colors ${
                          active
                            ? "border-primary bg-primary/10 text-black"
                            : "border-transparent text-black hover:border-primary"
                        }`}
                      >
                        <span>{c.label}</span>
                        {!loading && (
                          <span className="text-sm font-normal text-gray-500">
                            {counts[c.id]}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {hasAnyFilter && (
              <button
                type="button"
                onClick={() => setFiltersOpen((o) => !o)}
                aria-expanded={filtersOpen}
                className="mt-4 flex w-full items-center justify-between rounded-lg border-2 border-black/20 px-3 py-2 font-semibold text-black lg:hidden"
              >
                <span>
                  Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
                </span>
                <span aria-hidden>{filtersOpen ? "−" : "+"}</span>
              </button>
            )}

            <div
              className={`${
                filtersOpen ? "block animate-slide-down" : "hidden"
              } lg:block lg:animate-none`}
            >
              {showMajor && (
                <fieldset className={sectionWrap}>
                  <legend className="sr-only">Major</legend>
                  <h2 className={sectionTitle} aria-hidden>
                    Major
                  </h2>
                  <ul className="space-y-2">
                    {majorOptions.map((m) => (
                      <li key={m.slug}>
                        <label className="flex cursor-pointer items-center gap-2 font-semibold text-black">
                          <input
                            type="checkbox"
                            checked={selectedMajors.includes(m.slug)}
                            onChange={() => toggleMulti("major", m.slug)}
                            className="h-4 w-4 accent-primary"
                          />
                          {m.name}
                        </label>
                      </li>
                    ))}
                  </ul>
                </fieldset>
              )}

              {showColor && (
                <fieldset className={sectionWrap}>
                  <legend className="sr-only">Color</legend>
                  <h2 className={sectionTitle} aria-hidden>
                    Color
                    {selectedColorName && (
                      <span className="ml-1 normal-case tracking-normal text-primary">
                        ({selectedColorName})
                      </span>
                    )}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {colorOptions.map((c) => {
                      const active = selectedColors.includes(c.key);
                      return (
                        <button
                          key={c.key}
                          type="button"
                          title={c.name}
                          aria-label={`Color ${c.name}`}
                          aria-pressed={active}
                          onClick={() => setColor(c.key)}
                          className={`h-7 w-7 shrink-0 rounded-full border-2 transition duration-150 ease-out hover:scale-110 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100 ${
                            isLightHex(c.hex, c.name)
                              ? "border-gray-400"
                              : "border-black"
                          } ${
                            active
                              ? "ring-2 ring-primary ring-offset-2 hover:ring-primary active:ring-accent"
                              : "ring-1 ring-gray-300 hover:ring-2 hover:ring-primary hover:ring-offset-1 active:ring-2 active:ring-accent active:ring-offset-1"
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {showSize && (
                <fieldset className={sectionWrap}>
                  <legend className="sr-only">Size</legend>
                  <h2 className={sectionTitle} aria-hidden>
                    Size
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {sizeOptions.map((size) => {
                      const active = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSize(size)}
                          className={`rounded-lg border-2 px-3 py-1.5 text-sm font-semibold transition-colors ${
                            active
                              ? "border-primary bg-primary text-white"
                              : "border-gray-300 bg-white text-black hover:border-primary"
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {activeFilterCount > 0 && (
                <Link
                  href={clearHref}
                  scroll={false}
                  className="mt-5 inline-block text-sm font-semibold text-primary hover:underline"
                >
                  Clear filters
                </Link>
              )}
            </div>

          </div>
        </aside>

        <div className="min-w-0">
          {loading ? (
            <ProductGridSkeleton gridClassName="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6" />
          ) : inCategory.length === 0 ? (
            <div className="max-w-lg mx-auto py-8">
              {tab === "merch" ? (
                <EmptyStateCatalog
                  title="QuadWear merch is dropping soon"
                  description="Our own QuadWear gear is on the way. Check back soon."
                >
                  <Link
                    href="/shop?category=major"
                    className="btn-primary inline-block"
                  >
                    Shop majors
                  </Link>
                </EmptyStateCatalog>
              ) : (
                <EmptyStateCatalog />
              )}
            </div>
          ) : (
            <>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-gray-600">
                  {filteredProducts.length} product
                  {filteredProducts.length !== 1 ? "s" : ""}
                </p>
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="shop-sort"
                    className="text-sm font-semibold text-black"
                  >
                    Sort by
                  </label>
                  <select
                    id="shop-sort"
                    value={sort}
                    onChange={(e) => setSort(e.target.value as Sort)}
                    className="rounded-lg border-2 border-black/20 bg-white px-3 py-2 font-semibold text-black focus:border-primary focus:outline-none"
                  >
                    {SORT_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="max-w-lg mx-auto py-8">
                  <EmptyStateCatalog
                    title="No matches for those filters"
                    description="Try removing a filter or two."
                  >
                    <Link
                      href={clearHref}
                      scroll={false}
                      className="btn-primary inline-block"
                    >
                      Clear filters
                    </Link>
                  </EmptyStateCatalog>
                </div>
              ) : (
                <ProductGrid
                  products={filteredProducts}
                  gridClassName="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
                  preferredColors={selectedColors}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
