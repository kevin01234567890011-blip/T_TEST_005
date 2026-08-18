import type { CartCookieItem } from './types'

export const CART_COOKIE = 'shop_cart'

export function normalizeCart(value: unknown): CartCookieItem[] {
  if (!Array.isArray(value)) return []

  const merged = new Map<number, number>()
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const candidate = item as { productId?: unknown; quantity?: unknown }
    const productId = Number(candidate.productId)
    const quantity = Number(candidate.quantity)
    if (!Number.isInteger(productId) || productId <= 0) continue
    if (!Number.isInteger(quantity) || quantity <= 0) continue
    merged.set(productId, Math.min(99, (merged.get(productId) ?? 0) + quantity))
  }
  return [...merged.entries()].map(([productId, quantity]) => ({ productId, quantity }))
}

export function parseCartCookie(value: string | undefined): CartCookieItem[] {
  if (!value) return []
  try {
    return normalizeCart(JSON.parse(value))
  } catch {
    return []
  }
}
