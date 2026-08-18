'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema, registerSchema } from '@/lib/validation'
import { createClient } from '@/lib/supabase/client'
import { z } from 'zod'
import { Button } from '@/components/button'
import { useRouter } from 'next/navigation'

const fieldClass = 'mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none ring-0 focus:border-slate-900'
type LoginValues = z.infer<typeof loginSchema>
type RegisterValues = z.infer<typeof registerSchema>

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const router = useRouter()
  const supabase = createClient()
  const loginForm = useForm<LoginValues>({ resolver: zodResolver(loginSchema) })
  const registerForm = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) })

  async function submitLogin(values: LoginValues) {
    setBusy(true); setMessage('')
    const { error } = await supabase.auth.signInWithPassword(values)
    if (error) setMessage(error.message)
    else { await fetch('/api/auth/ensure-profile', { method: 'POST' }); router.push('/') ; router.refresh() }
    setBusy(false)
  }

  async function submitRegister(values: RegisterValues) {
    setBusy(true); setMessage('')
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: { data: { first_name: values.firstName, last_name: values.lastName, phone: values.phone, address: values.address } },
    })
    if (error) { setMessage(error.message); setBusy(false); return }
    if (data.session) {
      const profileResponse = await fetch('/api/auth/ensure-profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ firstName: values.firstName, lastName: values.lastName, email: values.email, phone: values.phone, address: values.address }) })
      if (!profileResponse.ok) { setMessage('Account created, but the profile could not be created. Sign in again to finish setup.') }
      else { router.push('/'); router.refresh() }
    } else {
      setMessage('Registration complete. Confirm your email, then sign in. Your account will be a CUSTOMER account.')
    }
    setBusy(false)
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex rounded-xl bg-slate-100 p-1">
          <button className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${mode === 'login' ? 'bg-white shadow-sm' : ''}`} onClick={() => setMode('login')}>Login</button>
          <button className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${mode === 'register' ? 'bg-white shadow-sm' : ''}`} onClick={() => setMode('register')}>Register</button>
        </div>
        {message && <div className="mb-5 rounded-xl bg-slate-100 p-3 text-sm text-slate-700">{message}</div>}
        {mode === 'login' ? (
          <form className="space-y-4" onSubmit={loginForm.handleSubmit(submitLogin)}>
            <Field label="Email" error={loginForm.formState.errors.email?.message}><input className={fieldClass} type="email" {...loginForm.register('email')} /></Field>
            <Field label="Password" error={loginForm.formState.errors.password?.message}><input className={fieldClass} type="password" {...loginForm.register('password')} /></Field>
            <Button className="w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
          </form>
        ) : (
          <form className="space-y-4" onSubmit={registerForm.handleSubmit(submitRegister)}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="First name" error={registerForm.formState.errors.firstName?.message}><input className={fieldClass} {...registerForm.register('firstName')} /></Field>
              <Field label="Last name" error={registerForm.formState.errors.lastName?.message}><input className={fieldClass} {...registerForm.register('lastName')} /></Field>
            </div>
            <Field label="Email" error={registerForm.formState.errors.email?.message}><input className={fieldClass} type="email" {...registerForm.register('email')} /></Field>
            <Field label="Password" error={registerForm.formState.errors.password?.message}><input className={fieldClass} type="password" {...registerForm.register('password')} /></Field>
            <Field label="Phone" error={registerForm.formState.errors.phone?.message}><input className={fieldClass} {...registerForm.register('phone')} /></Field>
            <Field label="Address" error={registerForm.formState.errors.address?.message}><textarea className={fieldClass} rows={3} {...registerForm.register('address')} /></Field>
            <p className="text-xs text-slate-500">New registrations are always CUSTOMER accounts. There is no admin-role selector.</p>
            <Button className="w-full" disabled={busy}>{busy ? 'Creating account…' : 'Create customer account'}</Button>
          </form>
        )}
        <Link href="/" className="mt-5 block text-center text-sm text-slate-500 hover:underline">Continue shopping</Link>
      </div>
    </div>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return <label className="block text-sm font-medium text-slate-700"><span>{label}</span>{children}{error && <span className="mt-1 block text-xs text-red-600">{error}</span>}</label>
}
