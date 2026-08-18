'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCart } from './cart-provider'
import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export function Header() {
  const { openCart, count } = useCart()
  const [email, setEmail] = useState<string | null>(null)
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setEmail(session?.user?.email ?? null))
    return () => listener.subscription.unsubscribe()
  }, [supabase])

  async function logout() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="text-xl font-black tracking-tight">MiniShop</Link>
        <nav className="flex items-center gap-2 text-sm">
          {email ? (
            <>
              <Link href={`/user/${'me'}`} className="rounded-lg px-3 py-2 hover:bg-slate-100">Profile</Link>
              <Link href="/orders" className="rounded-lg px-3 py-2 hover:bg-slate-100">Orders</Link>
              <button onClick={logout} className="rounded-lg px-3 py-2 hover:bg-slate-100">Logout</button>
            </>
          ) : <Link href="/login" className="rounded-lg px-3 py-2 hover:bg-slate-100">Login</Link>}
          <button onClick={openCart} className="rounded-lg bg-slate-900 px-3 py-2 font-semibold text-white">Cart ({count})</button>
        </nav>
      </div>
    </header>
  )
}
