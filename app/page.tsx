'use client'

import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Fuel,
  Heart,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Users,
  X,
} from 'lucide-react'
import { Logo } from '@/components/logo'
import { UserMenu } from '@/components/user-menu'
import { fetchLocations, fetchVehicles } from '@/lib/api'
import { formatINR } from '@/lib/currency'
import { useSavedVehicles } from '@/lib/use-saved-vehicles'
import type { Vehicle } from '@/types/vehicle'
import type { Location } from '@/types/location'

const categories = [
  { label: 'Cars', icon: '◒', image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=700&q=80' },
  { label: 'SUVs', icon: '◇', image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=700&q=80' },
  { label: 'Motorcycles', icon: '◉', image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=700&q=80' },
  { label: 'Electric', icon: 'ϟ', image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=700&q=80' },
]

const matchesCategory = (vehicle: Vehicle, category: string) => {
  if (category === 'All vehicles') return true
  if (category === 'Electric') return vehicle.fuel === 'Electric'
  if (category === 'SUVs') return vehicle.type.toLowerCase().includes('suv')
  if (category === 'Cars') {
    const type = vehicle.type.toLowerCase()
    return type.includes('car') || type.includes('sedan')
  }
  if (category === 'Motorcycles') return vehicle.type.toLowerCase().includes('motorcycle')
  return true
}

const sortOptions = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
]

const today = new Date().toISOString().slice(0, 10)
const defaultReturnDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
  .toISOString()
  .slice(0, 10)

export default function Page() {
  const router = useRouter()
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [location, setLocation] = useState('')
  const [pickupDate, setPickupDate] = useState('')
  const [returnDate, setReturnDate] = useState('')
  const [category, setCategory] = useState('All vehicles')
  const [vehicleStart, setVehicleStart] = useState(0)
  const [showFilters, setShowFilters] = useState(false)
  const [sort, setSort] = useState('recommended')
  const [availableOnly, setAvailableOnly] = useState(false)
  const { saved, toggleSaved } = useSavedVehicles()

  useEffect(() => {
    let cancelled = false
    fetchVehicles()
      .then((data) => {
        if (!cancelled) setVehicles(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load vehicles')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchLocations()
      .then((data) => {
        if (!cancelled) setLocations(data)
      })
      .catch(() => {
        // The location picker simply stays empty if locations cannot be loaded.
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!location && locations.length > 0) setLocation(locations[0].name)
  }, [location, locations])

  useEffect(() => {
    setPickupDate(today)
    setReturnDate(defaultReturnDate)
  }, [])

  const filteredVehicles = useMemo(() => {
    const list = vehicles.filter(
      (vehicle) => matchesCategory(vehicle, category) && (!availableOnly || vehicle.available)
    )

    if (sort === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
    if (sort === 'rating') return [...list].sort((a, b) => b.rating - a.rating)
    return list
  }, [availableOnly, category, sort, vehicles])

  const visibleVehicles = useMemo(() => {
    if (filteredVehicles.length === 0) return []
    const start = vehicleStart % filteredVehicles.length
    return [...filteredVehicles.slice(start), ...filteredVehicles.slice(0, start)].slice(0, 3)
  }, [vehicleStart, filteredVehicles])

  const bookingQuery = useMemo(() => {
    const params = new URLSearchParams()
    if (location) params.set('location', location)
    if (pickupDate) params.set('pickup', pickupDate)
    if (returnDate) params.set('return', returnDate)
    return params.toString()
  }, [location, pickupDate, returnDate])

  const datesValid = Boolean(pickupDate && returnDate && returnDate >= pickupDate)
  const availableCount = vehicles.filter((vehicle) => vehicle.available).length

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const params = new URLSearchParams(bookingQuery)
    router.push(`/vehicles${params.size > 0 ? `?${params.toString()}` : ''}`)
  }

  const resetFilters = () => {
    setSort('recommended')
    setAvailableOnly(false)
    setCategory('All vehicles')
  }

  return (
    <main id="top" className="min-h-screen overflow-hidden bg-[#f5f6f0] text-[#12221a]">
      <section className="relative bg-[#14231b] text-[#f5f6f0]">
        <nav
          className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-5 lg:px-8"
          aria-label="Main navigation"
        >
          <Logo />
          <div className="hidden items-center gap-8 text-sm text-[#b5c0b8] md:flex">
            <Link className="text-[#f5f6f0]" href="/vehicles">Browse vehicles</Link>
            <a href="#how-it-works" className="transition hover:text-white">How it works</a>
            <Link href="/about" className="transition hover:text-white">About</Link>
            <Link href="/contact" className="transition hover:text-white">Contact</Link>
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <UserMenu />
          </div>
          <button
            type="button"
            className="rounded-lg p-2 transition hover:bg-white/10 md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </nav>

        {menuOpen && (
          <div id="mobile-menu" className="mx-5 mb-4 flex flex-col gap-3 rounded-2xl bg-white/10 p-4 text-sm md:hidden">
            <Link href="/vehicles">Browse vehicles</Link>
            <a href="#how-it-works">How it works</a>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
            <UserMenu />
          </div>
        )}

        <div className="mx-auto grid max-w-[1240px] items-center gap-10 px-5 pb-16 pt-10 lg:grid-cols-[1.02fr_.98fr] lg:px-8 lg:pb-24 lg:pt-16">
          <div className="relative z-10">
            <p className="mb-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#d9f43b]">
              <Sparkles className="size-4" /> Move freely, go further
            </p>
            <h1 className="max-w-[650px] text-5xl font-medium leading-[.98] tracking-[-0.065em] sm:text-7xl">
              Your journey.<br /><span className="text-[#d9f43b]">Your vehicle.</span>
            </h1>
            <p className="mt-7 max-w-[470px] text-base leading-7 text-[#b5c0b8] sm:text-lg">
              Premium vehicles, flexible rentals, and a smarter way to get wherever you&apos;re going.
            </p>

            <form
              className="mt-9 rounded-2xl bg-[#f5f6f0] p-2 text-[#12221a] shadow-2xl shadow-black/20"
              onSubmit={handleSearch}
            >
              <div className="grid gap-2 lg:grid-cols-[1.3fr_1fr_1fr_auto]">
                <label className="flex items-center gap-3 rounded-xl bg-white px-4 py-3">
                  <MapPin className="size-5 shrink-0 text-[#68746c]" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#849087]">
                      Pick up location
                    </span>
                    <select
                      value={location}
                      onChange={(event) => setLocation(event.target.value)}
                      className="mt-1 w-full bg-transparent text-sm font-semibold outline-none"
                    >
                      {locations.length === 0 && <option value="">Loading locations…</option>}
                      {locations.map((place) => (
                        <option key={place.id} value={place.name}>{place.name}</option>
                      ))}
                    </select>
                  </span>
                </label>

                <label className="flex items-center gap-3 rounded-xl bg-white px-4 py-3">
                  <CalendarDays className="size-5 shrink-0 text-[#68746c]" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#849087]">
                      Pick up
                    </span>
                    <input
                      type="date"
                      min={today}
                      value={pickupDate}
                      onChange={(event) => setPickupDate(event.target.value)}
                      className="mt-1 w-full bg-transparent text-sm font-semibold outline-none"
                    />
                  </span>
                </label>

                <label className="flex items-center gap-3 rounded-xl bg-white px-4 py-3">
                  <CalendarDays className="size-5 shrink-0 text-[#68746c]" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#849087]">
                      Return
                    </span>
                    <input
                      type="date"
                      min={pickupDate || today}
                      value={returnDate}
                      onChange={(event) => setReturnDate(event.target.value)}
                      className="mt-1 w-full bg-transparent text-sm font-semibold outline-none"
                    />
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={!datesValid}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#d9f43b] px-5 py-3 font-semibold text-[#14231b] transition hover:bg-[#e4ff68] disabled:opacity-60"
                >
                  <Search className="size-5" />
                  <span>Search</span>
                </button>
              </div>
            </form>
            {!datesValid && (
              <p className="mt-3 text-sm text-[#ffb4a2]">Return date must be on or after the pick-up date.</p>
            )}

            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-[#b5c0b8]">
              <span className="flex items-center gap-2"><ShieldCheck className="size-4 text-[#d9f43b]" /> Fully insured</span>
              <span className="flex items-center gap-2"><Clock3 className="size-4 text-[#d9f43b]" /> 24/7 support</span>
              <span className="flex items-center gap-2"><Check className="size-4 text-[#d9f43b]" /> No hidden fees</span>
            </div>
          </div>

          <div className="relative hidden min-h-[450px] lg:block">
            <div className="absolute right-0 top-4 h-[440px] w-[87%] overflow-hidden rounded-[2rem] bg-[#314239]">
              <img
                src="https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?auto=format&fit=crop&w=1200&q=90"
                alt="Dark green premium SUV parked outdoors"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute bottom-2 left-0 w-48 rounded-2xl bg-[#f5f6f0] p-4 text-[#12221a] shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#849087]">Popular now</span>
                <span className="grid size-8 place-items-center rounded-full bg-[#d9f43b]">
                  <ArrowRight className="size-4" />
                </span>
              </div>
              <p className="text-2xl font-semibold tracking-tight">
                {loading ? '—' : availableCount}
                <span className="text-[#849087]">+</span>
              </p>
              <p className="mt-1 text-xs text-[#68746c]">vehicles available now</p>
            </div>
            <div className="absolute right-8 top-12 rounded-full bg-[#d9f43b] px-3 py-2 text-xs font-bold text-[#14231b]">
              The open road is calling
            </div>
          </div>
        </div>
      </section>

      <section id="vehicles" className="mx-auto max-w-[1240px] px-5 py-16 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#78857b]">Made for the moment</p>
            <h2 className="mt-3 text-4xl font-medium tracking-[-0.06em] sm:text-5xl">Find your perfect ride</h2>
          </div>
          <Link href="/vehicles" className="group text-sm font-semibold">
            Explore all vehicles
            <ArrowRight className="ml-1 inline size-4 transition group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((item) => {
            const count = vehicles.filter((vehicle) => matchesCategory(vehicle, item.label)).length
            return (
              <Link
                key={item.label}
                href="/vehicles"
                className="group relative h-48 overflow-hidden rounded-2xl text-left"
              >
                <img
                  src={item.image}
                  alt={item.label}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute bottom-4 left-4 text-white">
                  <span className="text-2xl font-light">{item.icon}</span>
                  <p className="mt-2 text-lg font-semibold">{item.label}</p>
                  <p className="text-xs text-white/70">
                    {count} vehicle{count === 1 ? '' : 's'}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="bg-white" id="all-vehicles">
        <div className="mx-auto max-w-[1240px] px-5 py-16 lg:px-8 lg:py-24">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#78857b]">Curated for you</p>
              <h2 className="mt-3 text-4xl font-medium tracking-[-0.06em] sm:text-5xl">Trending this week</h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setVehicleStart(
                    (vehicleStart + Math.max(filteredVehicles.length, 1) - 1) %
                      Math.max(filteredVehicles.length, 1)
                  )
                }
                disabled={filteredVehicles.length < 2}
                className="grid size-11 place-items-center rounded-full border border-[#dfe4dc] transition hover:bg-[#f5f6f0] disabled:opacity-40"
                aria-label="Previous vehicles"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setVehicleStart((vehicleStart + 1) % Math.max(filteredVehicles.length, 1))
                }
                disabled={filteredVehicles.length < 2}
                className="grid size-11 place-items-center rounded-full border border-[#dfe4dc] transition hover:bg-[#f5f6f0] disabled:opacity-40"
                aria-label="Next vehicles"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
          </div>

          <div className="mt-9 flex flex-wrap gap-2">
            {['All vehicles', 'Cars', 'SUVs', 'Electric', 'Motorcycles'].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  category === item
                    ? 'bg-[#14231b] text-white'
                    : 'bg-[#f5f6f0] text-[#68746c] hover:bg-[#e7ebe4] hover:text-[#12221a]'
                }`}
              >
                {item}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowFilters((current) => !current)}
              aria-expanded={showFilters}
              aria-controls="home-filters"
              className="ml-auto flex items-center gap-2 rounded-full bg-[#f5f6f0] px-4 py-2 text-sm text-[#68746c] transition hover:bg-[#e7ebe4] hover:text-[#12221a]"
            >
              <SlidersHorizontal className="size-4" /> Filters
              <ChevronDown className={`size-4 transition ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {showFilters && (
            <div
              id="home-filters"
              className="mt-3 flex flex-col gap-4 rounded-2xl border border-[#e7ebe4] bg-[#f5f6f0] p-4 sm:flex-row sm:items-center"
            >
              <label className="flex items-center gap-2 text-sm text-[#68746c]">
                <span>Sort by</span>
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  className="rounded-lg border border-[#dfe4dc] bg-white px-3 py-2 text-sm text-[#12221a]"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-sm text-[#68746c]">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(event) => setAvailableOnly(event.target.checked)}
                  className="size-4 accent-[#14231b]"
                />
                Available only
              </label>
              <button
                type="button"
                onClick={resetFilters}
                className="text-left text-sm font-semibold text-[#14231b] underline underline-offset-4 sm:ml-auto"
              >
                Reset filters
              </button>
            </div>
          )}

          {loading && <p className="mt-6 text-sm text-[#68746c]">Loading vehicles…</p>}
          {error && <p className="mt-6 text-sm text-[#e34d42]">{error}</p>}
          {!loading && !error && filteredVehicles.length === 0 && (
            <p className="mt-6 text-sm text-[#68746c]">No vehicles match these filters yet.</p>
          )}

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {visibleVehicles.map((vehicle) => {
              const isSaved = saved.includes(vehicle.id)
              return (
                <article
                  key={vehicle.id}
                  className="group overflow-hidden rounded-2xl border border-[#e7ebe4] bg-[#f5f6f0]"
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={vehicle.image}
                      alt={vehicle.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <button
                      type="button"
                      onClick={() => toggleSaved(vehicle.id)}
                      aria-label={isSaved ? `Remove ${vehicle.name} from saved` : `Save ${vehicle.name}`}
                      aria-pressed={isSaved}
                      className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white/90 text-[#12221a] shadow-sm backdrop-blur transition hover:bg-white"
                    >
                      <Heart className={`size-5 ${isSaved ? 'fill-[#e34d42] text-[#e34d42]' : ''}`} />
                    </button>
                    <span
                      className={`absolute bottom-3 left-3 rounded-full px-3 py-1 text-xs font-bold ${
                        vehicle.available
                          ? 'bg-[#d9f43b] text-[#14231b]'
                          : 'bg-[#14231b] text-white'
                      }`}
                    >
                      {vehicle.available ? 'Available now' : 'Currently unavailable'}
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-[#849087]">{vehicle.type}</p>
                        <h3 className="mt-1 text-lg font-semibold tracking-tight">{vehicle.name}</h3>
                      </div>
                      <span className="flex items-center gap-1 text-sm font-semibold">
                        <Star className="size-3.5 fill-[#e6ad32] text-[#e6ad32]" />{vehicle.rating}
                      </span>
                    </div>
                    <div className="mt-5 flex items-center gap-4 border-t border-[#dfe4dc] pt-4 text-xs text-[#68746c]">
                      <span className="flex items-center gap-1.5"><Users className="size-3.5" /> {vehicle.seats} seats</span>
                      <span className="flex items-center gap-1.5"><Fuel className="size-3.5" /> {vehicle.fuel}</span>
                      <span className="ml-auto text-right">
                        <b className="text-base text-[#12221a]">{formatINR(vehicle.price)}</b> / day
                      </span>
                    </div>
                    <Link
                      href={`/vehicles/${vehicle.id}${bookingQuery ? `?${bookingQuery}` : ''}`}
                      className="mt-4 block w-full rounded-full bg-[#14231b] py-2.5 text-center text-sm font-semibold text-white transition hover:bg-[#1f3628]"
                    >
                      View details
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/vehicles"
              className="inline-flex items-center gap-2 rounded-full border border-[#dfe4dc] px-6 py-3 text-sm font-semibold transition hover:bg-[#f5f6f0]"
            >
              View all vehicles <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto grid max-w-[1240px] gap-12 px-5 py-16 lg:grid-cols-[.8fr_1.2fr] lg:px-8 lg:py-24">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#78857b]">Simple by design</p>
          <h2 className="mt-3 max-w-sm text-4xl font-medium leading-tight tracking-[-0.06em] sm:text-5xl">
            More freedom.<br />Less friction.
          </h2>
          <p className="mt-6 max-w-sm leading-7 text-[#68746c]">
            From first search to final mile, we make renting a vehicle feel effortless.
          </p>
          <Link
            href="/vehicles"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#14231b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1f3628]"
          >
            Start exploring <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { number: '01', title: 'Choose your ride', text: 'Browse our collection of trusted, well-kept vehicles.' },
            { number: '02', title: 'Set your pace', text: 'Pick the dates and location that work for your plans.' },
            { number: '03', title: 'Hit the road', text: 'Collect your keys and enjoy the journey, your way.' },
          ].map((item) => (
            <div key={item.number} className="rounded-2xl bg-white p-6">
              <span className="text-sm font-bold text-[#b6c0b8]">{item.number}</span>
              <div className="my-10 grid size-11 place-items-center rounded-full bg-[#d9f43b]">
                <ArrowRight className="size-5" />
              </div>
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#78857b]">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="locations" className="bg-[#d9f43b]">
        <div className="mx-auto max-w-[1240px] px-5 py-12 lg:px-8">
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#4d5d32]">Ready when you are</p>
              <h2 className="mt-2 text-3xl font-medium tracking-[-0.05em] sm:text-4xl">Where will you go next?</h2>
              <p className="mt-2 text-sm text-[#4d5d32]">
                Pick up from {locations.length || 4} cities across India.
              </p>
            </div>
            <Link
              href="/vehicles"
              className="w-fit rounded-full bg-[#14231b] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1f3628]"
            >
              Find a vehicle <ArrowRight className="ml-1 inline size-4" />
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            {locations.map((place) => (
              <Link
                key={place.id}
                href={`/vehicles?location=${encodeURIComponent(place.name)}`}
                className="rounded-2xl bg-[#14231b] px-5 py-3 text-white transition hover:bg-[#1f3628]"
              >
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <MapPin className="size-4 text-[#d9f43b]" /> {place.name}
                </span>
                <span className="mt-0.5 block text-xs text-[#b5c0b8]">{place.region}</span>
              </Link>
            ))}
            {!loading && locations.length === 0 && (
              <p className="text-sm text-[#4d5d32]">Pick-up cities are loading. Please try again shortly.</p>
            )}
          </div>
        </div>
      </section>

      <footer className="bg-[#14231b] text-[#b5c0b8]">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-sm leading-6">The simpler, smarter way to move through the world.</p>
          </div>
          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-wider text-white">Explore</p>
            <div className="flex flex-col gap-3 text-sm">
              <Link href="/vehicles">Browse vehicles</Link>
              <a href="#locations">Popular locations</a>
              <a href="#how-it-works">How it works</a>
            </div>
          </div>
          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-wider text-white">Company</p>
            <div className="flex flex-col gap-3 text-sm">
              <Link href="/about">About Rentalz</Link>
              <Link href="/contact">Contact us</Link>
              <a href="#top">FAQ</a>
            </div>
          </div>
          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-wider text-white">Get in touch</p>
            <p className="text-sm">hello@rentalz.in</p>
            <p className="mt-2 text-sm">+91 98200 12345</p>
            <p className="mt-2 text-sm">
              {locations.length > 0
                ? locations.map((place) => place.name).join(' · ')
                : 'Mumbai · Gujarat · Delhi · Bangalore'}
            </p>
          </div>
        </div>
        <div className="mx-auto flex max-w-[1240px] flex-col gap-3 border-t border-white/10 px-5 py-5 text-xs text-[#78857b] sm:flex-row sm:justify-between lg:px-8">
          <span>© 2026 Rentalz. All rights reserved.</span>
          <span>Privacy · Terms · Accessibility</span>
        </div>
      </footer>
    </main>
  )
}
