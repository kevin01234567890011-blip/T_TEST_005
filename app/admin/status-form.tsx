'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { OrderStatus } from '@/lib/types'

const statuses: OrderStatus[] = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']
export function AdminOrderStatus({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const [value, setValue] = useState<OrderStatus>(status)
  const [busy, setBusy] = useState(false)
  const router = useRouter()
  async function update(next: OrderStatus) {
    setValue(next); setBusy(true)
    const response = await fetch(`/api/admin/orders/${orderId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: next }) })
    if (!response.ok) { window.alert((await response.json().catch(() => ({}))).error ?? 'Unable to update order'); setValue(status) }
    else router.refresh()
    setBusy(false)
  }
  return <select value={value} disabled={busy} onChange={(e) => update(e.target.value as OrderStatus)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"><option value="PENDING">PENDING</option>{statuses.filter((entry) => entry !== 'PENDING').map((entry) => <option key={entry} value={entry}>{entry}</option>)}</select>
}
