'use client'

import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Star, Users, Fuel, MapPin, Calendar, ShieldCheck, Heart } from 'lucide-react'
import { Logo } from '@/components/logo'
import { UserMenu } from '@/components/user-menu'
import { createBooking, fetchLocations, fetchVehicle, fetchCurrentUser } from '@/lib/api'
import { formatINR } from '@/lib/currency'
import { useSavedVehicles } from '@/lib/use-saved-vehicles'
import type { Vehicle } from '@/types/vehicle'
import type { Location } from '@/types/location'
import type { AuthUser } from '@/types/user'

const today = new Date().toISOString().slice(0, 10)
const threeDaysLater = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

export default function VehicleDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = (Array.isArray(params.id) ? params.id[0] : params.id) ?? ''

  const [vehicle, setVehicle] = useState<Vehicle | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState('')
  const [user, setUser] = useState<AuthUser | null>(null)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [locations, setLocations] = useState<Location[]>([])
  const { saved, toggleSaved } = useSavedVehicles()

  const [form, setForm] = useState({
    customerName: '',
    email: '',
    phone: '',
    pickupDate: today,
    returnDate: threeDaysLater,
    pickupLocation: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [bookingContext, setBookingContext] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetchVehicle(id)
      .then((data) => {
        if (cancelled) return
        if (data) setVehicle(data)
        else setNotFound(true)
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load vehicle')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id])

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
        if (!cancelled) setCheckingAuth(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!user) return
    setForm((current) => ({
      ...current,
      customerName: current.customerName || `${user.firstName} ${user.lastName}`,
      email: current.email || user.email,
    }))
  }, [user])

  useEffect(() => {
    let cancelled = false
    fetchLocations()
      .then((data) => {
        if (!cancelled) setLocations(data)
      })
      .catch(() => {
        // The booking form stays usable with the default city if this fails.
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setBookingContext(window.location.search)
    const requestedLocation = params.get('location')
    const requestedPickup = params.get('pickup')
    const requestedReturn = params.get('return')

    setForm((current) => ({
      ...current,
      pickupLocation: requestedLocation ?? current.pickupLocation,
      pickupDate: requestedPickup ?? current.pickupDate,
      returnDate: requestedReturn ?? current.returnDate,
    }))
  }, [])

  useEffect(() => {
    if (form.pickupLocation || locations.length === 0) return
    setForm((current) => ({ ...current, pickupLocation: locations[0].name }))
  }, [form.pickupLocation, locations])

  const datesValid = Boolean(
    form.pickupDate && form.returnDate && form.returnDate >= form.pickupDate
  )
  const days = datesValid
    ? Math.max(
        1,
        Math.ceil(
          (new Date(form.returnDate).getTime() - new Date(form.pickupDate).getTime()) /
            (24 * 60 * 60 * 1000)
        )
      )
    : 0
  const totalPrice = vehicle && days > 0 ? days * vehicle.price : 0

  const updateField = (field: keyof typeof form) => (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => setForm((current) => ({ ...current, [field]: event.target.value }))

  async function handleBook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!vehicle) return
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/vehicles/${vehicle.id}${bookingContext}`)}`)
      return
    }
    if (!datesValid) {
      setErrorMessage('Please choose a return date on or after the pick-up date.')
      return
    }

    setSubmitting(true)
    setSuccessMessage('')
    setErrorMessage('')
    try {
      const booking = await createBooking({
        vehicleId: vehicle.id,
        ...form,
        totalPrice,
      })
      setSuccessMessage(`Booking ${booking.id.slice(0, 8)} created. We will confirm by email.`)
      setForm((current) => ({ ...current, phone: '' }))
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not create booking')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f6f0] text-[#68746c]">
        Loading vehicle…
      </main>
    )
  }

  if (notFound || error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f6f0]">
        <div className="text-center">
          <h1 className="mb-4 text-2xl font-semibold">{error ? 'Something went wrong' : 'Vehicle not found'}</h1>
          {error && <p className="mb-4 text-sm text-[#68746c]">{error}</p>}
          <Link href="/vehicles" className="text-[#68746c] hover:text-[#12221a]">Back to vehicles</Link>
        </div>
      </main>
    )
  }

  if (!vehicle) return null

  const isSaved = saved.includes(vehicle.id)

  return (
    <main className="min-h-screen bg-[#f5f6f0] text-[#12221a]">
      <nav className="bg-[#14231b] text-[#f5f6f0]">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-5 lg:px-8">
          <Logo />
          <div className="hidden items-center gap-8 text-sm text-[#b5c0b8] md:flex">
            <Link href="/vehicles" className="text-[#f5f6f0]">Browse vehicles</Link>
            <Link href="/#how-it-works" className="transition hover:text-white">How it works</Link>
            <Link href="/about" className="transition hover:text-white">About</Link>
            <Link href="/contact" className="transition hover:text-white">Contact</Link>
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <UserMenu />
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-[1240px] px-5 py-10 lg:px-8">
        <div className="mb-6">
          <Link href="/vehicles" className="flex items-center gap-2 text-sm text-[#68746c] hover:text-[#12221a]">
            <ArrowLeft className="size-4" /> Back to vehicles
          </Link>
        </div>
        
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="overflow-hidden rounded-2xl">
              <img src={vehicle.image} alt={vehicle.name} className="h-[400px] w-full object-cover lg:h-[500px]" />
            </div>
          </div>
          
          <div className="rounded-2xl bg-white p-6 shadow-sm lg:p-8">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-medium tracking-[-0.05em] lg:text-4xl">{vehicle.name}</h1>
                <p className="mt-1 text-[#68746c]">{vehicle.type}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleSaved(vehicle.id)}
                aria-label={isSaved ? `Remove ${vehicle.name} from saved` : `Save ${vehicle.name}`}
                aria-pressed={isSaved}
                className="grid size-10 place-items-center rounded-full border border-[#e7ebe4] transition hover:bg-[#f5f6f0]"
              >
                <Heart className={`size-5 ${isSaved ? 'fill-[#e34d42] text-[#e34d42]' : 'text-[#68746c]'}`} />
              </button>
            </div>
            
            <div className="mt-4 flex items-center gap-1">
              <Star className="size-5 fill-[#d9f43b] text-[#d9f43b]" />
              <span className="font-semibold">{vehicle.rating}</span>
              <span className="text-[#68746c]">rating</span>
            </div>
            
            <p className="mt-6 leading-7 text-[#68746c]">{vehicle.description}</p>
            
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 rounded-xl bg-[#f5f6f0] p-3">
                <Users className="size-5 text-[#68746c]" />
                <div>
                  <p className="text-sm font-semibold">{vehicle.seats} Seats</p>
                  <p className="text-xs text-[#68746c]">Passengers</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-[#f5f6f0] p-3">
                <Fuel className="size-5 text-[#68746c]" />
                <div>
                  <p className="text-sm font-semibold">{vehicle.fuel}</p>
                  <p className="text-xs text-[#68746c]">Fuel type</p>
                </div>
              </div>
            </div>
            
            <div className="mt-6 rounded-xl bg-[#f5f6f0] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-3xl font-semibold">{formatINR(vehicle.price)}</span>
                  <span className="text-[#68746c]">/day</span>
                </div>
                <div className="text-right text-sm text-[#68746c]">
                  <p>Insurance included</p>
                  <p>No hidden fees</p>
                </div>
              </div>
            </div>

            {checkingAuth ? (
              <p className="mt-6 text-sm text-[#68746c]">Checking your session…</p>
            ) : !vehicle.available ? (
              <p className="mt-6 rounded-xl border border-[#e7ebe4] p-5 text-sm text-[#68746c]">
                This vehicle is currently unavailable. Please check back soon or browse other
                vehicles.
              </p>
            ) : user ? (
            <form onSubmit={handleBook} className="mt-6 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  value={form.customerName}
                  onChange={updateField('customerName')}
                  placeholder="Full name"
                  className="rounded-xl border border-[#e7ebe4] px-3 py-2.5 text-sm outline-none focus:border-[#14231b]"
                />
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={updateField('email')}
                  placeholder="Email"
                  className="rounded-xl border border-[#e7ebe4] px-3 py-2.5 text-sm outline-none focus:border-[#14231b]"
                />
              </div>
              <input
                required
                type="tel"
                value={form.phone}
                onChange={updateField('phone')}
                placeholder="Phone"
                className="w-full rounded-xl border border-[#e7ebe4] px-3 py-2.5 text-sm outline-none focus:border-[#14231b]"
              />

              <div className="flex items-center gap-3 rounded-xl border border-[#e7ebe4] p-3">
                <MapPin className="size-5 shrink-0 text-[#68746c]" />
                <div className="min-w-0 flex-1">
                  <label htmlFor="pickup-location" className="text-sm font-semibold">Pick-up location</label>
                  <select
                    id="pickup-location"
                    required
                    value={form.pickupLocation}
                    onChange={updateField('pickupLocation')}
                    className="mt-1 w-full bg-transparent text-sm text-[#12221a] outline-none"
                  >
                    <option value="" disabled>Choose a city</option>
                    {locations.map((place) => (
                      <option key={place.id} value={place.name}>
                        {place.name} · {place.region}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[#e7ebe4] p-3">
                <Calendar className="size-5 text-[#68746c]" />
                <div className="grid flex-1 grid-cols-2 gap-2">
                  <label className="text-xs text-[#68746c]">
                    Pick-up
                    <input
                      required
                      type="date"
                      min={today}
                      value={form.pickupDate}
                      onChange={updateField('pickupDate')}
                      className="mt-1 w-full bg-transparent text-sm text-[#12221a] outline-none"
                    />
                  </label>
                  <label className="text-xs text-[#68746c]">
                    Return
                    <input
                      required
                      type="date"
                      min={form.pickupDate || today}
                      value={form.returnDate}
                      onChange={updateField('returnDate')}
                      className="mt-1 w-full bg-transparent text-sm text-[#12221a] outline-none"
                    />
                  </label>
                </div>
              </div>

              {!datesValid && (
                <p className="rounded-xl bg-[#f2e6e5] px-4 py-3 text-sm text-[#8a3a34]">
                  Return date must be on or after the pick-up date.
                </p>
              )}

              <div className="flex items-center justify-between rounded-xl bg-[#f5f6f0] px-4 py-3 text-sm">
                <span className="text-[#68746c]">
                  {datesValid ? `${days} day${days === 1 ? '' : 's'}` : 'Select valid dates'}
                </span>
                <span className="font-semibold">{formatINR(totalPrice)}</span>
              </div>

              <button
                type="submit"
                disabled={submitting || !datesValid}
                className="w-full rounded-xl bg-[#d9f43b] py-3 font-semibold text-[#14231b] transition hover:bg-[#e4ff68] disabled:opacity-60"
              >
                {submitting ? 'Booking…' : 'Book now'}
              </button>
              {successMessage && (
                <p role="status" className="rounded-xl bg-[#e3f7d8] px-4 py-3 text-center text-sm text-[#2f6b1e]">
                  {successMessage}
                </p>
              )}
              {errorMessage && (
                <p role="alert" className="text-center text-sm text-[#8a3a34]">{errorMessage}</p>
              )}
              <Link
                href="/bookings"
                className="block rounded-xl border border-[#e7ebe4] py-2.5 text-center text-sm font-semibold text-[#14231b] transition hover:bg-[#f5f6f0]"
              >
                View my bookings
              </Link>
            </form>
            ) : (
              <div className="mt-6 rounded-xl border border-[#e7ebe4] p-5">
                <p className="text-sm leading-6 text-[#68746c]">
                  Log in to book this vehicle. Your reservation will be saved to your account so
                  you can manage it later.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    href={`/login?next=${encodeURIComponent(`/vehicles/${vehicle.id}${bookingContext}`)}`}
                    className="rounded-xl bg-[#14231b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f3628]"
                  >
                    Log in to book
                  </Link>
                  <Link
                    href={`/signup?next=${encodeURIComponent(`/vehicles/${vehicle.id}${bookingContext}`)}`}
                    className="rounded-xl bg-[#d9f43b] px-5 py-2.5 text-sm font-semibold text-[#14231b] transition hover:bg-[#e4ff68]"
                  >
                    Create an account
                  </Link>
                </div>
              </div>
            )}

            <p className="mt-2 flex items-center justify-center gap-2 text-center text-sm text-[#68746c]">
              <ShieldCheck className="size-4" /> Fully insured &amp; verified
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
