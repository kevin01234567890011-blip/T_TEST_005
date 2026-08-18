'use client'

import { useState } from 'react'
import { Button } from '@/components/button'
import { useRouter } from 'next/navigation'

export function CancelOrderButton({ orderId }: { orderId: string }) {
  const [busy, setBusy] = useState(false)
  const router = useRouter()
  async function cancel() {
    if (!window.confirm('Cancel this pending order?')) return
    setBusy(true)
    const response = await fetch('/api/orders/cancel', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId }) })
    if (!response.ok) window.alert((await response.json().catch(() => ({}))).error ?? 'Unable to cancel order')
    else router.refresh()
    setBusy(false)
  }
  return <Button className="bg-red-600 hover:bg-red-500" onClick={cancel} disabled={busy}>{busy ? 'Cancelling…' : 'Cancel'}</Button>
}
