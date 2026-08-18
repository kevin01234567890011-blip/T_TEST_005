import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { Order, Product, Profile } from '@/lib/types'
import { AdminOrderStatus } from './status-form'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) redirect('/login')
  const { data: profile } = await supabase.from('profiles').select('id,first_name,last_name,email,phone,address,role').eq('id', userData.user.id).maybeSingle()
  if (!profile || profile.role !== 'ADMIN') redirect('/')
  const [{ data: products }, { data: users }, { data: orders }] = await Promise.all([
    supabase.from('products').select('id,name,description,price,image_url').order('id'),
    supabase.from('profiles').select('id,first_name,last_name,email,phone,address,role').order('created_at', { ascending: false }),
    supabase.from('orders').select('id,user_id,total_amount,status,payment_method,phone,address,created_at,updated_at,order_items(id,order_id,product_id,quantity,unit_price)').order('created_at', { ascending: false }),
  ])
  return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6"><h1 className="text-4xl font-black">Admin dashboard</h1><div className="mt-8 grid gap-6 lg:grid-cols-3"><section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-xl font-bold">Products</h2><p className="mt-1 text-sm text-slate-500">{products?.length ?? 0} products</p><div className="mt-4 space-y-3">{(products as Product[] | null)?.map((product) => <div key={product.id} className="border-b pb-3 text-sm"><p className="font-semibold">#{product.id} {product.name}</p><p className="text-slate-500">৳{Number(product.price).toFixed(2)}</p></div>)}</div></section><section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-xl font-bold">Users</h2><p className="mt-1 text-sm text-slate-500">{users?.length ?? 0} profiles</p><div className="mt-4 space-y-3">{(users as Profile[] | null)?.map((user) => <div key={user.id} className="border-b pb-3 text-sm"><p className="font-semibold">{user.first_name} {user.last_name}</p><p className="text-slate-500">{user.email} · {user.role}</p></div>)}</div></section><section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-1"><h2 className="text-xl font-bold">Orders</h2><p className="mt-1 text-sm text-slate-500">{orders?.length ?? 0} orders</p><div className="mt-4 space-y-4">{(orders as Order[] | null)?.map((order) => <div key={order.id} className="rounded-xl border border-slate-200 p-4"><div className="flex items-center justify-between gap-3"><p className="font-semibold">#{order.id.slice(0, 8)}</p><span className="text-xs font-bold">{order.status}</span></div><p className="mt-1 text-sm text-slate-500">৳{Number(order.total_amount).toFixed(2)} · {new Date(order.created_at).toLocaleString()}</p><p className="mt-2 text-xs text-slate-500">{order.address}</p><div className="mt-3"> <AdminOrderStatus orderId={order.id} status={order.status} /> </div></div>)}</div></section></div></div>
}
