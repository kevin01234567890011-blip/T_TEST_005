import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/lib/types'
import { ProfileForm } from './profile-form'

export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) redirect('/login')
  const targetId = id === 'me' ? userData.user.id : id
  if (targetId !== userData.user.id) notFound()
  const { data: profile } = await supabase.from('profiles').select('id,first_name,last_name,email,phone,address,role').eq('id', userData.user.id).maybeSingle()
  if (!profile) redirect('/login')
  return <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6"><h1 className="text-4xl font-black">Your profile</h1><p className="mt-2 text-slate-600">Update your own account details.</p><ProfileForm profile={profile as Profile} /></div>
}
