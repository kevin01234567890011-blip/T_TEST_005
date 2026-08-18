import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { profileSchema } from '@/lib/validation'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  const { data: existingProfile, error: existingError } = await supabase
    .from('profiles')
    .select('id,role,first_name,last_name,email,phone,address')
    .eq('id', userData.user.id)
    .maybeSingle()
  if (existingError) return NextResponse.json({ error: existingError.message }, { status: 400 })

  if (existingProfile && Object.keys(body).length === 0) {
    return NextResponse.json({ ok: true })
  }

  const parsed = profileSchema.safeParse({
    firstName: body.firstName ?? existingProfile?.first_name ?? userData.user.user_metadata?.first_name ?? '',
    lastName: body.lastName ?? existingProfile?.last_name ?? userData.user.user_metadata?.last_name ?? '',
    email: body.email ?? existingProfile?.email ?? userData.user.email ?? '',
    phone: body.phone ?? existingProfile?.phone ?? userData.user.user_metadata?.phone ?? '',
    address: body.address ?? existingProfile?.address ?? userData.user.user_metadata?.address ?? '',
  })
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid profile' }, { status: 400 })

  if (existingProfile) {
    const { error } = await supabase.from('profiles').update({
      first_name: parsed.data.firstName,
      last_name: parsed.data.lastName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      address: parsed.data.address,
      updated_at: new Date().toISOString(),
    }).eq('id', userData.user.id)
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    return NextResponse.json({ ok: true, role: existingProfile.role })
  }

  const { error } = await supabase.from('profiles').insert({
    id: userData.user.id,
    first_name: parsed.data.firstName,
    last_name: parsed.data.lastName,
    email: parsed.data.email,
    phone: parsed.data.phone,
    address: parsed.data.address,
    role: 'CUSTOMER',
  })
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}
