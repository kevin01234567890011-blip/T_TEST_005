import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { Order } from '@/lib/types'
import { CancelOrderButton } from './cancel-order-button'

export default async function OrdersPage() {
  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) redirect('/login')
  const { data: orders, error } = await supabase.from('orders').select('id,user_id,total_amount,status,payment_method,phone,address,created_at,updated_at,order_items(id,order_id,product_id,quantity,unit_price,products(id,name,image_url))').eq('user_id', userData.user.id).order('created_at', { ascending: false })
  if (error) throw new Error('Unable to load orders')
  return <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6"><h1 className="text-4xl font-black">Your orders</h1><div className="mt-8 space-y-5">{(orders as Order[]).length === 0 ? <p className="text-slate-600">You have no orders yet.</p> : (orders as Order[]).map((order) => <article key={order.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex flex-col justify-between gap-3 border-b pb-4 sm:flex-row"><div><p className="font-bold">Order {order.id.slice(0, 8)}</p><p className="text-sm text-slate-500">{new Date(order.created_at).toLocaleString()}</p></div><div className="flex items-center gap-3"><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">{order.status}</span>{order.status === 'PENDING' && <CancelOrderButton orderId={order.id} />}</div></div><div className="mt-4 space-y-3">{(order.order_items ?? []).map((item) => <div key={item.id} className="flex justify-between gap-4 text-sm"><span>Product #{item.product_id} × {item.quantity}</span><span>৳{(Number(item.unit_price) * item.quantity).toFixed(2)}</span></div>)}</div><div className="mt-4 grid gap-3 border-t pt-4 text-sm sm:grid-cols-2"><p><span className="font-semibold">Phone:</span> {order.phone}</p><p><span className="font-semibold">Payment:</span> Cash on Delivery</p><p className="sm:col-span-2"><span className="font-semibold">Address:</span> {order.address}</p></div><div className="mt-4 text-right text-xl font-black">Total: ৳{Number(order.total_amount).toFixed(2)}</div></article>)}</div></div>
}
