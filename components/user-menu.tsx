'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { fetchCurrentUser, logout } from '@/lib/api'
import type { AuthUser } from '@/types/user'

export function UserMenu() {
  const router = useRouter()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchCurrentUser()
      .then((current) => {
        if (!cancelled) setUser(current)
      })
      .catch(() => {
        if (!cancelled) setUser(null)
      })
      .finally(() => {
        if (!cancelled) setLoaded(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function handleLogout() {
    setBusy(true)
    try {
      await logout()
    } catch {
      // Clearing the local state below still reflects the intended UI.
    } finally {
      setUser(null)
      setBusy(false)
      router.push('/')
      router.refresh()
    }
  }

  if (!loaded) {
    return <span className="w-24" aria-hidden />
  }

  if (!user) {
    return (
      <>
        <Link
          href="/login"
          className="rounded-full px-4 py-2.5 text-sm text-[#c7d0c9] transition hover:bg-white/10"
        >
          Log in
        </Link>
        <Link
          href="/signup"
          className="rounded-full bg-[#d9f43b] px-5 py-2.5 text-sm font-semibold text-[#14231b] transition hover:bg-[#e4ff68]"
        >
          Get started
        </Link>
      </>
    )
  }

  return (
    <>
      <Link
        href="/bookings"
        className="rounded-full px-4 py-2.5 text-sm text-[#c7d0c9] transition hover:bg-white/10"
      >
        My bookings
      </Link>
      <span className="text-sm text-[#f5f6f0]">Hi, {user.firstName}</span>
      <button
        type="button"
        onClick={handleLogout}
        disabled={busy}
        className="rounded-full border border-white/20 px-4 py-2.5 text-sm text-[#c7d0c9] transition hover:bg-white/10 disabled:opacity-60"
      >
        {busy ? 'Logging out…' : 'Log out'}
      </button>
    </>
  )
}
