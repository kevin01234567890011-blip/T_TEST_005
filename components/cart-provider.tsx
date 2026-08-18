'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { CartCookieItem, Product } from '@/lib/types'
import { CART_COOKIE, normalizeCart } from '@/lib/cart'
import { Button } from './button'

interface CartContextValue {
  items: Array<{ product: Product; quantity: number }>
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  addToCart: (product: Product) => void
  updateQuantity: (productId: number, quantity: number) => void
  removeFromCart: (productId: number) => void
  total: number
  count: number
}

const CartContext = createContext<CartContextValue | undefined>(undefined)

function readCookie(): CartCookieItem[] {
  const raw = document.cookie.split('; ').find((part) => part.startsWith(`${CART_COOKIE}=`))?.split('=').slice(1).join('=')
  if (!raw) return []
  try { return normalizeCart(JSON.parse(decodeURIComponent(raw))) } catch { return [] }
}

function writeCookie(items: CartCookieItem[]) {
  document.cookie = `${CART_COOKIE}=${encodeURIComponent(JSON.stringify(items))}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`
}

export function CartProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  const [cart, setCart] = useState<CartCookieItem[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setCart(readCookie())
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated) writeCookie(normalizeCart(cart))
  }, [cart, hydrated])

  const items = useMemo(() => {
    const byId = new Map(products.map((product) => [product.id, product]))
    return cart.flatMap((item) => {
      const product = byId.get(item.productId)
      return product ? [{ product, quantity: item.quantity }] : []
    })
  }, [cart, products])

  const total = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0)
  const count = items.reduce((sum, item) => sum + item.quantity, 0)

  const value: CartContextValue = {
    items,
    isOpen,
    openCart: () => setIsOpen(true),
    closeCart: () => setIsOpen(false),
    addToCart: (product) => {
      setCart((current) => {
        const existing = current.find((item) => item.productId === product.id)
        if (existing) return current.map((item) => item.productId === product.id ? { ...item, quantity: Math.min(99, item.quantity + 1) } : item)
        return [...current, { productId: product.id, quantity: 1 }]
      })
      setIsOpen(true)
    },
    updateQuantity: (productId, quantity) => setCart((current) => current.map((item) => item.productId === productId ? { ...item, quantity: Math.max(1, Math.min(99, quantity)) } : item)),
    removeFromCart: (productId) => setCart((current) => current.filter((item) => item.productId !== productId)),
    total,
    count,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
      {isOpen && <CartDrawer />}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}

function CartDrawer() {
  const { items, closeCart, total, updateQuantity, removeFromCart } = useCart()

  return (
    <div className="fixed inset-0 z-50">
      <button className="absolute inset-0 bg-black/40" onClick={closeCart} aria-label="Close cart" />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 p-5">
          <h2 className="text-xl font-bold">Your cart</h2>
          <button onClick={closeCart} className="text-2xl text-slate-500" aria-label="Close">×</button>
        </div>
        <div className="flex-1 space-y-4 overflow-auto p-5">
          {items.length === 0 ? <p className="text-slate-500">Your cart is empty.</p> : items.map(({ product, quantity }) => (
            <div key={product.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-start justify-between gap-3">
                <div><p className="font-semibold">{product.name}</p><p className="text-sm text-slate-500">৳{Number(product.price).toFixed(2)} each</p></div>
                <button onClick={() => removeFromCart(product.id)} className="text-sm text-red-600">Remove</button>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <button className="h-8 w-8 rounded-lg border" onClick={() => updateQuantity(product.id, quantity - 1)}>-</button>
                <span className="min-w-8 text-center">{quantity}</span>
                <button className="h-8 w-8 rounded-lg border" onClick={() => updateQuantity(product.id, quantity + 1)}>+</button>
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-200 p-5">
          <div className="mb-4 flex justify-between text-lg font-bold"><span>Total</span><span>৳{total.toFixed(2)}</span></div>
          {items.length > 0 ? (
            <a href="/checkout" onClick={closeCart} className="block">
              <Button type="button" className="w-full">Go to checkout</Button>
            </a>
          ) : (
            <Button type="button" className="w-full" disabled>No items to checkout</Button>
          )}
        </div>
      </aside>
    </div>
  )
}
