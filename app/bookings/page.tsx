'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Calendar, MapPin, Receipt, ShieldCheck } from 'lucide-react'
import { Logo } from '@/components/logo'
import { UserMenu } from '@/components/user-menu'
import { cancelBooking, fetchBookings, fetchCurrentUser } from '@/lib/api'
import { formatINR } from '@/lib/currency'
import type { Booking } from '@/types/vehicle'
import type { AuthUser } from '@/types/user'

const formatDate = (value: string) => {
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })
}

const statusStyles: Record<Booking['status'], string> = {
  pending: 'bg-[#fff4d6] text-[#8a6100]',
  confirmed: 'bg-[#e3f7d8] text-[#2f6b1e]',
  cancelled: 'bg-[#f2e6e5] text-[#8a3a34]',
}

export default function BookingsPage() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState('')
  const [confirmingId, setConfirmingId] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const current = await fetchCurrentUser()
        if (cancelled) return
        setUser(current)
        if (!current) return
        const list = await fetchBookings()
        if (!cancelled) setBookings(list)
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load bookings')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  async function handleCancel(id: string) {
    setCancellingId(id)
    setError('')
    try {
      const updated = await cancelBooking(id)
      setBookings((current) => current.map((booking) => (booking.id === id ? updated : booking)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not cancel booking')
    } finally {
      setCancellingId('')
      setConfirmingId('')
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f6f0] text-[#12221a]">
      <nav className="bg-[#14231b] text-[#f5f6f0]">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-5 lg:px-8">
          <Logo />
          <div className="hidden items-center gap-8 text-sm text-[#b5c0b8] md:flex">
            <Link href="/vehicles" className="transition hover:text-white">Browse vehicles</Link>
            <Link href="/#how-it-works" className="transition hover:text-white">How it works</Link>
            <Link href="/about" className="transition hover:text-white">About</Link>
            <Link href="/contact" className="transition hover:text-white">Contact</Link>
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <UserMenu />
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-[1000px] px-5 py-10 lg:px-8">
        <div className="mb-8">
          <Link href="/vehicles" className="flex items-center gap-2 text-sm text-[#68746c] hover:text-[#12221a]">
            <ArrowLeft className="size-4" /> Browse vehicles
          </Link>
        </div>

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-4xl font-medium tracking-[-0.06em] sm:text-5xl">My bookings</h1>
            <p className="mt-2 text-[#68746c]">
              {user ? `Reservations for ${user.email}` : 'Manage your upcoming trips'}
            </p>
          </div>
          <Link
            href="/vehicles"
            className="w-fit rounded-full bg-[#d9f43b] px-5 py-2.5 text-sm font-semibold text-[#14231b] transition hover:bg-[#e4ff68]"
          >
            Book another vehicle
          </Link>
        </div>

        {loading && <p className="mt-8 text-sm text-[#68746c]">Loading your bookings…</p>}

        {!loading && !user && (
          <div className="mt-8 rounded-2xl bg-white p-8 text-center shadow-sm">
            <h2 className="text-xl font-semibold">Log in to see your bookings</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-[#68746c]">
              Your reservations are tied to your account. Log in or create an account to continue.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link
                href="/login?next=/bookings"
                className="rounded-xl bg-[#14231b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f3628]"
              >
                Log in
              </Link>
              <Link
                href="/signup?next=/bookings"
                className="rounded-xl bg-[#d9f43b] px-5 py-2.5 text-sm font-semibold text-[#14231b] transition hover:bg-[#e4ff68]"
              >
                Create an account
              </Link>
            </div>
          </div>
        )}

        {error && <p className="mt-6 text-sm text-red-600">{error}</p>}

        {!loading && user && bookings.length === 0 && (
          <div className="mt-8 rounded-2xl bg-white p-8 text-center shadow-sm">
            <h2 className="text-xl font-semibold">No bookings yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-[#68746c]">
              When you reserve a vehicle, it will show up here with all the trip details.
            </p>
            <Link
              href="/vehicles"
              className="mt-5 inline-block rounded-xl bg-[#14231b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f3628]"
            >
              Find a vehicle
            </Link>
          </div>
        )}

        <div className="mt-8 space-y-4">
          {bookings.map((booking) => {
            const canCancel = booking.status !== 'cancelled'
            return (
              <article
                key={booking.id}
                className="overflow-hidden rounded-2xl border border-[#e7ebe4] bg-white shadow-sm sm:flex"
              >
                {booking.vehicle && (
                  <img
                    src={booking.vehicle.image}
                    alt={booking.vehicle.name}
                    className="h-40 w-full object-cover sm:h-auto sm:w-52"
                  />
                )}
                <div className="flex-1 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-semibold">
                        {booking.vehicle?.name ?? 'Vehicle'}
                      </h2>
                      <p className="text-sm text-[#68746c]">{booking.vehicle?.type}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[booking.status]}`}>
                      {booking.status}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 text-sm text-[#68746c] sm:grid-cols-2">
                    <span className="flex items-center gap-2">
                      <Calendar className="size-4" />
                      {formatDate(booking.pickupDate)} → {formatDate(booking.returnDate)}
                    </span>
                    <span className="flex items-center gap-2">
                      <MapPin className="size-4" />
                      {booking.pickupLocation}
                    </span>
                    <span className="flex items-center gap-2">
                      <Receipt className="size-4" />
                      Booking {booking.id.slice(0, 8)}
                    </span>
                    <span className="flex items-center gap-2">
                      <ShieldCheck className="size-4" />
                      {formatINR(booking.totalPrice)} total
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eef1ea] pt-4">
                    <p className="text-xs text-[#849087]">
                      {booking.customerName} · {booking.email} · {booking.phone}
                    </p>
                    {canCancel && (
                      confirmingId === booking.id ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs text-[#849087]">Cancel this booking?</span>
                          <button
                            type="button"
                            onClick={() => setConfirmingId('')}
                            className="rounded-full border border-[#e7ebe4] px-4 py-2 text-sm font-semibold text-[#12221a] transition hover:bg-[#f5f6f0]"
                          >
                            Keep booking
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancel(booking.id)}
                            disabled={cancellingId === booking.id}
                            className="rounded-full bg-[#8a3a34] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#742f2a] disabled:opacity-60"
                          >
                            {cancellingId === booking.id ? 'Cancelling…' : 'Yes, cancel'}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmingId(booking.id)}
                          className="rounded-full border border-[#e7ebe4] px-4 py-2 text-sm font-semibold text-[#8a3a34] transition hover:bg-[#faf2f1]"
                        >
                          Cancel booking
                        </button>
                      )
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </main>
  )
}
