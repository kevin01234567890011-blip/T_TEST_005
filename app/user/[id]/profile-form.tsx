'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { profileSchema } from '@/lib/validation'
import type { Profile } from '@/lib/types'
import { z } from 'zod'
import { Button } from '@/components/button'

const schema = profileSchema
type Values = z.infer<typeof schema>
const field = 'mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-slate-900 focus:outline-none'
export function ProfileForm({ profile }: { profile: Profile }) {
  const [message, setMessage] = useState('')
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { firstName: profile.first_name ?? '', lastName: profile.last_name ?? '', email: profile.email ?? '', phone: profile.phone ?? '', address: profile.address ?? '' } })
  async function submit(values: Values) {
    setMessage('')
    const response = await fetch('/api/profile', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
    const data = await response.json().catch(() => ({}))
    setMessage(response.ok ? 'Profile updated.' : data.error ?? 'Unable to update profile.')
  }
  return <form onSubmit={form.handleSubmit(submit)} className="mt-8 space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
    <div className="grid gap-5 sm:grid-cols-2"><Field label="First name" error={form.formState.errors.firstName?.message}><input className={field} {...form.register('firstName')} /></Field><Field label="Last name" error={form.formState.errors.lastName?.message}><input className={field} {...form.register('lastName')} /></Field></div>
    <Field label="Email" error={form.formState.errors.email?.message}><input className={field} type="email" {...form.register('email')} /></Field>
    <Field label="Phone" error={form.formState.errors.phone?.message}><input className={field} {...form.register('phone')} /></Field>
    <Field label="Address" error={form.formState.errors.address?.message}><textarea className={field} rows={4} {...form.register('address')} /></Field>
    {message && <p className="text-sm text-slate-600">{message}</p>}
    <Button disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? 'Saving…' : 'Save changes'}</Button>
  </form>
}
function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) { return <label className="block text-sm font-medium">{label}{children}{error && <span className="mt-1 block text-xs text-red-600">{error}</span>}</label> }
