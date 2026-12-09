'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Logo } from '@/components/logo'
import { UserMenu } from '@/components/user-menu'
import { signup } from '@/lib/api'

function safeNextPath(): string {
  if (typeof window === 'undefined') return '/vehicles'
  const next = new URLSearchParams(window.location.search).get('next')
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/vehicles'
}

export default function SignupPage() {
  const router = useRouter()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [nextPath, setNextPath] = useState('/vehicles')

  useEffect(() => {
    setNextPath(safeNextPath())
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await signup({ firstName, lastName, email, password })
      router.push(safeNextPath())
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create account')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f6f0] text-[#12221a]">
      <nav className="bg-[#14231b] text-[#f5f6f0]">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-5 lg:px-8">
          <Logo />
          <div className="hidden items-center gap-3 md:flex">
            <UserMenu />
          </div>
        </div>
      </nav>

      <section className="mx-auto flex max-w-[400px] flex-col px-5 py-16 lg:px-8">
        <div className="mb-6">
          <Link href="/" className="flex items-center gap-2 text-sm text-[#68746c] hover:text-[#12221a]">
            <ArrowLeft className="size-4" /> Back to home
          </Link>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm lg:p-8">
          <h1 className="text-2xl font-semibold tracking-[-0.02em]">Create an account</h1>
          <p className="mt-1 text-sm text-[#68746c]">Get started with Rentalz today</p>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="firstName" className="text-sm font-medium">First name</label>
                <input
                  id="firstName"
                  required
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  placeholder="John"
                  className="mt-1 w-full rounded-xl border border-[#e7ebe4] px-4 py-3 text-sm outline-none focus:border-[#d9f43b]"
                />
              </div>
              <div>
                <label htmlFor="lastName" className="text-sm font-medium">Last name</label>
                <input
                  id="lastName"
                  required
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  placeholder="Doe"
                  className="mt-1 w-full rounded-xl border border-[#e7ebe4] px-4 py-3 text-sm outline-none focus:border-[#d9f43b]"
                />
              </div>
            </div>
            <div>
              <label htmlFor="email" className="text-sm font-medium">Email</label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-[#e7ebe4] px-4 py-3 text-sm outline-none focus:border-[#d9f43b]"
              />
            </div>
            <div>
              <label htmlFor="password" className="text-sm font-medium">Password</label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
                className="mt-1 w-full rounded-xl border border-[#e7ebe4] px-4 py-3 text-sm outline-none focus:border-[#d9f43b]"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#d9f43b] py-3 text-sm font-semibold text-[#14231b] transition hover:bg-[#e4ff68] disabled:opacity-60"
            >
              {submitting ? 'Creating account…' : 'Sign up'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#68746c]">
            Already have an account?{' '}
            <Link
              href={`/login?next=${encodeURIComponent(nextPath)}`}
              className="font-semibold text-[#12221a] hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}
