import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AddToCartButton } from './product-actions'
import type { Product } from '@/lib/types'

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const numericId = Number(id)
  if (!Number.isInteger(numericId) || numericId <= 0) notFound()
  const supabase = await createClient()
  const { data, error } = await supabase.from('products').select('id,name,description,price,image_url').eq('id', numericId).maybeSingle()
  if (error || !data) notFound()
  const product = data as Product
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/" className="text-sm text-slate-500 hover:underline">← Back to store</Link>
      <div className="mt-5 grid gap-8 overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 md:grid-cols-2 md:p-8">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100">
          {product.image_url ? <Image src={product.image_url} alt={product.name} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" /> : <div className="grid h-full place-items-center text-slate-400">No image</div>}
        </div>
        <div className="flex flex-col justify-center">
          <h1 className="text-4xl font-black">{product.name}</h1>
          <p className="mt-4 text-slate-600">{product.description}</p>
          <p className="mt-6 text-3xl font-black">৳{Number(product.price).toFixed(2)}</p>
          <AddToCartButton product={product} />
        </div>
      </div>
    </div>
  )
}
