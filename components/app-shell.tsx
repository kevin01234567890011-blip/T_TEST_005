import { CartProvider } from './cart-provider'
import { Header } from './header'
import type { Product } from '@/lib/types'

export function AppShell({ products, children }: { products: Product[]; children: React.ReactNode }) {
  return <CartProvider products={products}><Header /><main>{children}</main></CartProvider>
}
