'use client'

import type { Product } from '@/lib/types'
import { useCart } from '@/components/cart-provider'
import { Button } from '@/components/button'

export function AddToCartButton({ product }: { product: Product }) {
  const { addToCart } = useCart()
  return <Button type="button" className="mt-8 w-full md:w-auto" onClick={() => addToCart(product)}>Add to cart</Button>
}
