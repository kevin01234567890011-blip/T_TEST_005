import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const schema = z.object({ orderId: z.string().uuid() })
export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const parsed = schema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid order ID' }, { status: 400 })
  const { data: order, error: fetchError } = await supabase.from('orders').select('id,status,user_id').eq('id', parsed.data.orderId).eq('user_id', userData.user.id).maybeSingle()
  if (fetchError || !order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  if (order.status !== 'PENDING') return NextResponse.json({ error: 'Only pending orders can be cancelled.' }, { status: 409 })
  const { error } = await supabase.from('orders').update({ status: 'CANCELLED', updated_at: new Date().toISOString() }).eq('id', order.id).eq('user_id', userData.user.id).eq('status', 'PENDING')
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}
