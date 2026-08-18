'use client'

import Link from 'next/link'
import Image from 'next/image'
import type { Product } from '@/lib/types'
import { useCart } from './cart-provider'
import { Button } from './button'

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart()

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <Link href={`/product/${product.id}`} className="block">
        <div className="relative aspect-[4/3] bg-slate-100">
          {product.image_url ? (
            <Image src={product.image_url} alt={product.name} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
          ) : (
            <div className="grid h-full place-items-center text-sm text-slate-400">No image</div>
          )}
        </div>
      </Link>
      <div className="space-y-3 p-4">
        <div>
          <Link href={`/product/${product.id}`} className="font-semibold text-slate-900 hover:underline">{product.name}</Link>
          <p className="mt-1 line-clamp-2 text-sm text-slate-600">{product.description}</p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-lg font-bold">৳{Number(product.price).toFixed(2)}</span>
          <Button type="button" onClick={() => addToCart(product)}>Add to cart</Button>
        </div>
      </div>
    </article>
  )
}
