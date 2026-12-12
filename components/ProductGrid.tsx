'use client'

import ProductCard from './ProductCard'
import { EmptyStateCatalog } from '@/components/empty-state'
import type { ProductCatalog } from '@/lib/types/product'

interface ProductGridProps {
  products: ProductCatalog[]
  /** Optional tint for the empty-state grad-cap illustration. */
  schoolPrimaryColor?: string
  /** Square product tiles for major/merch browse pages */
  cardVariant?: 'default' | 'square'
  /** Overrides the grid column classes (e.g. when the grid sits beside a sidebar). */
  gridClassName?: string
  /** Color names being filtered by; each card shows its matching color variant. */
  preferredColors?: string[]
}

export default function ProductGrid({
  products,
  schoolPrimaryColor,
  cardVariant = 'default',
  gridClassName,
  preferredColors,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="max-w-lg mx-auto py-8">
        <EmptyStateCatalog
          schoolPrimaryColor={schoolPrimaryColor}
          title="Racks empty (for now)"
          description="Nothing here yet—browse another major or check back soon."
        />
      </div>
    )
  }

  const gridClass =
    gridClassName ??
    (cardVariant === 'square'
      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-7'
      : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6')

  return (
    <div className={gridClass}>
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          animationIndex={index}
          product={product}
          variant={cardVariant}
          preferredColors={preferredColors}
        />
      ))}
    </div>
  )
}
