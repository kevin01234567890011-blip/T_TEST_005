import type { Metadata } from 'next'
import './globals.css'
import { createClient } from '@/lib/supabase/server'
import { AppShell } from '@/components/app-shell'
import type { Product } from '@/lib/types'

export const metadata: Metadata = { title: 'MiniShop', description: 'A small Supabase-powered e-commerce store.' }

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient()
  const { data } = await supabase.from('products').select('id,name,description,price,image_url').order('id')
  const products = (data ?? []) as Product[]
  return <html lang="en"><body><AppShell products={products}>{children}</AppShell></body></html>
}
