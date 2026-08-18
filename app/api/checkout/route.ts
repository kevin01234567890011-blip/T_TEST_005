import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { CART_COOKIE, parseCartCookie } from '@/lib/cart'
import { z } from 'zod'

const schema = z.object({ phone: z.string().trim().min(5).max(30), address: z.string().trim().min(5).max(500) })

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const input = schema.safeParse(await request.json().catch(() => null))
  if (!input.success) return NextResponse.json({ error: input.error.issues[0]?.message ?? 'Invalid checkout data' }, { status: 400 })
  const cookieStore = await cookies()
  const cart = parseCartCookie(cookieStore.get(CART_COOKIE)?.value)
  if (cart.length === 0) return NextResponse.json({ error: 'Cart is empty' }, { status: 400 })
  const { data: products, error: productError } = await supabase.from('products').select('id,name,price').in('id', cart.map((item) => item.productId))
  if (productError) return NextResponse.json({ error: productError.message }, { status: 400 })
  const byId = new Map((products ?? []).map((product) => [product.id, product]))
  const resolved = cart.flatMap((item) => { const product = byId.get(item.productId); return product ? [{ product, quantity: item.quantity }] : [] })
  if (resolved.length !== cart.length) return NextResponse.json({ error: 'One or more products are unavailable.' }, { status: 400 })
  const total = Number(resolved.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0).toFixed(2))

  const { data: order, error: orderError } = await supabase.from('orders').insert({ user_id: userData.user.id, total_amount: total, status: 'PENDING', payment_method: 'CASH_ON_DELIVERY', phone: input.data.phone, address: input.data.address }).select('id').single()
  if (orderError || !order) return NextResponse.json({ error: orderError?.message ?? 'Unable to create order' }, { status: 400 })
  const orderItems = resolved.map(({ product, quantity }) => ({ order_id: order.id, product_id: product.id, quantity, unit_price: Number(product.price) }))
  const { error: itemError } = await supabase.from('order_items').insert(orderItems)
  if (itemError) {
    await supabase.from('orders').delete().eq('id', order.id)
    return NextResponse.json({ error: itemError.message }, { status: 400 })
  }
  const response = NextResponse.json({ id: order.id })
  response.cookies.set(CART_COOKIE, '', { path: '/', maxAge: 0 })
  return response
}
