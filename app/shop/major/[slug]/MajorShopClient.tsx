"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import ProductGrid from "@/components/ProductGrid";
import {
  EmptyStateCatalog,
  EmptyStateMajorMissing,
} from "@/components/empty-state";
import { getMajorBySlug } from "@/lib/majors";
import type { ProductCatalog } from "@/lib/types/product";

export default function MajorShopClient() {
  const params = useParams();
  const slug = params.slug as string;
  const majorConfig = getMajorBySlug(slug);

  const [products, setProducts] = useState<ProductCatalog[]>([]);
  const [loading, setLoading] = useState(true);

  const majorName = majorConfig?.name ?? "";

  useEffect(() => {
    if (!majorName) {
      setLoading(false);
      return;
    }
    const fetchProducts = async () => {
      try {
        const res = await fetch(
          `/api/products?category=major&major=${encodeURIComponent(majorName)}`
        );
        const data = (await res.json()) as unknown;
        setProducts(Array.isArray(data) ? (data as ProductCatalog[]) : []);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [majorName]);

  if (!majorConfig) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="max-w-lg mx-auto">
          <EmptyStateMajorMissing>
            <Link href="/shop/major" className="btn-primary inline-block">
              Back to majors
            </Link>
          </EmptyStateMajorMissing>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/shop/major"
        className="text-sm font-semibold text-primary hover:underline mb-6 inline-block"
      >
        ← All majors
      </Link>

      <div className="rounded-lg border-4 border-black p-6 md:p-8 mb-8 bg-white">
        <h1 className="text-4xl font-bold text-black mb-2">
          {majorConfig.name}
        </h1>
        <p className="text-gray-600">
          Hand-drawn shirts for {majorConfig.name} students.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Loading products...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="max-w-lg mx-auto py-8">
          <EmptyStateCatalog
            title={`${majorConfig.name}—ink’s drying`}
            description={`We’re adding ${majorConfig.name} designs. Try another major or visit again soon.`}
          />
        </div>
      ) : (
        <>
          <p className="text-gray-600 mb-6">
            {products.length} product{products.length !== 1 ? "s" : ""}
          </p>
          <ProductGrid products={products} cardVariant="square" />
        </>
      )}
    </div>
  );
}
