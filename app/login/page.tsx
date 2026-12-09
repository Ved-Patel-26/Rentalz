'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Logo } from '@/components/logo'
import { UserMenu } from '@/components/user-menu'
import { login } from '@/lib/api'

function safeNextPath(): string {
  if (typeof window === 'undefined') return '/vehicles'
  const next = new URLSearchParams(window.location.search).get('next')
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/vehicles'
}

export default function LoginPage() {
  const router = useRouter()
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
      await login({ email, password })
      router.push(safeNextPath())
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not log in')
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
          <h1 className="text-2xl font-semibold tracking-[-0.02em]">Welcome back</h1>
          <p className="mt-1 text-sm text-[#68746c]">Log in to your account to continue</p>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="text-sm font-medium">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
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
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-[#e7ebe4] px-4 py-3 text-sm outline-none focus:border-[#d9f43b]"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#14231b] py-3 text-sm font-semibold text-white transition hover:bg-[#1f3628] disabled:opacity-60"
            >
              {submitting ? 'Logging in…' : 'Log in'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#68746c]">
            Don&apos;t have an account?{' '}
            <Link
              href={`/signup?next=${encodeURIComponent(nextPath)}`}
              className="font-semibold text-[#12221a] hover:underline"
            >
              Sign up
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}
