"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PageBackNav from "@/components/PageBackNav";
import ProductGrid from "@/components/ProductGrid";
import { EmptyStateCatalog } from "@/components/empty-state";
import type { ProductCatalog } from "@/lib/types/product";

export default function MerchShopClient() {
  const [products, setProducts] = useState<ProductCatalog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("/api/products?category=merch");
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <PageBackNav href="/shop" label="← Back to Shop" />
      <div className="mb-10">
        <h1 className="text-4xl md:text-5xl font-bold text-black">
          QuadWear Merch
        </h1>
        <p className="text-lg text-gray-600 mt-3 max-w-2xl">
          Official QuadWear gear, designed by students.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Loading products...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="max-w-lg mx-auto py-8">
          <EmptyStateCatalog
            title="QuadWear merch is dropping soon"
            description="Our own QuadWear gear is on the way. Check back soon."
          >
            <Link href="/shop/major" className="btn-primary inline-block">
              Shop majors
            </Link>
          </EmptyStateCatalog>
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
