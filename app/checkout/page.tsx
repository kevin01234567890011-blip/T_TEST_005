import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CheckoutForm } from './checkout-form'
import type { Product } from '@/lib/types'
import { cookies } from 'next/headers'
import { CART_COOKIE, parseCartCookie } from '@/lib/cart'

export default async function CheckoutPage() {
  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) redirect('/login')
  const cookieStore = await cookies()
  const items = parseCartCookie(cookieStore.get(CART_COOKIE)?.value)
  if (items.length === 0) return <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6"><h1 className="text-4xl font-black">Checkout</h1><p className="mt-4 text-slate-600">Your cart is empty. Add a product before checking out.</p></div>
  const ids = items.map((item) => item.productId)
  const { data: products } = await supabase.from('products').select('id,name,description,price,image_url').in('id', ids)
  const byId = new Map((products ?? []).map((product) => [product.id, product as Product]))
  const resolved = items.flatMap((item) => { const product = byId.get(item.productId); return product ? [{ ...item, product }] : [] })
  if (!resolved.length) return <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6"><h1 className="text-4xl font-black">Checkout</h1><p className="mt-4 text-slate-600">The products in your cart are no longer available.</p></div>
  const { data: profile } = await supabase.from('profiles').select('first_name,last_name,email,phone,address').eq('id', userData.user.id).maybeSingle()
  return <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6"><h1 className="text-4xl font-black">Checkout</h1><div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]"><CheckoutForm items={resolved} profile={profile as { phone: string | null; address: string | null; email: string | null; first_name: string | null; last_name: string | null } | null} /></div></div>
}
