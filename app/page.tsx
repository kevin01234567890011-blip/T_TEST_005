import { createClient } from '@/lib/supabase/server'
import type { Product } from '@/lib/types'
import { ProductCard } from '@/components/product-card'

export default async function HomePage() {
  const supabase = await createClient()
  const { data, error } = await supabase.from('products').select('id,name,description,price,image_url').order('id')
  if (error) throw new Error('Unable to load products')
  const products = data as Product[]

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Store</p><h1 className="mt-2 text-4xl font-black">Products</h1><p className="mt-2 text-slate-600">Browse the products available in your Supabase catalog.</p></div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
    </div>
  )
}
