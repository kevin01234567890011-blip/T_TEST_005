'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { Product } from '@/lib/types'
import { Button } from '@/components/button'
import { useRouter } from 'next/navigation'

const schema = z.object({ phone: z.string().trim().min(5, 'Phone is required').max(30), address: z.string().trim().min(5, 'Address is required').max(500) })
type Values = z.infer<typeof schema>
const field = 'mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-900 focus:outline-none'

export function CheckoutForm({ items, profile }: { items: Array<{ productId: number; quantity: number; product: Product }>; profile: { phone: string | null; address: string | null } | null }) {
  const [message, setMessage] = useState('')
  const router = useRouter()
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { phone: profile?.phone ?? '', address: profile?.address ?? '' } })
  const total = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0)
  async function submit(values: Values) {
    setMessage('')
    const response = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) { setMessage(data.error ?? 'Unable to create order.'); return }
    router.push('/orders'); router.refresh()
  }
  return <><form onSubmit={form.handleSubmit(submit)} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
    <h2 className="text-xl font-bold">Delivery details</h2>
    <label className="mt-6 block text-sm font-medium">Phone<input className={field} {...form.register('phone')} />{form.formState.errors.phone && <span className="mt-1 block text-xs text-red-600">{form.formState.errors.phone.message}</span>}</label>
    <label className="mt-4 block text-sm font-medium">Address<textarea className={field} rows={5} {...form.register('address')} />{form.formState.errors.address && <span className="mt-1 block text-xs text-red-600">{form.formState.errors.address.message}</span>}</label>
    <div className="mt-5 rounded-xl bg-slate-50 p-4"><p className="font-semibold">Payment method</p><p className="mt-1 text-sm text-slate-600">Cash on Delivery</p></div>
    {message && <p className="mt-4 text-sm text-red-600">{message}</p>}
    <Button className="mt-6 w-full" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? 'Placing order…' : 'Place order'}</Button>
  </form>
  <section className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="text-xl font-bold">Order summary</h2><div className="mt-5 space-y-4">{items.map((item) => <div key={item.product.id} className="flex justify-between gap-4 text-sm"><div><p className="font-semibold">{item.product.name}</p><p className="text-slate-500">{item.quantity} × ৳{Number(item.product.price).toFixed(2)}</p></div><span className="font-semibold">৳{(Number(item.product.price) * item.quantity).toFixed(2)}</span></div>)}</div><div className="mt-5 border-t pt-5"><div className="flex justify-between text-lg font-black"><span>Total</span><span>৳{total.toFixed(2)}</span></div></div></section></>
}
