'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Filter, Search, Star, Users, Fuel, Heart, X } from 'lucide-react'
import { Logo } from '@/components/logo'
import { UserMenu } from '@/components/user-menu'
import { fetchLocations, fetchVehicles } from '@/lib/api'
import { formatINR } from '@/lib/currency'
import { useSavedVehicles } from '@/lib/use-saved-vehicles'
import type { Vehicle } from '@/types/vehicle'
import type { Location } from '@/types/location'

const filterChips = ['All', 'Sports car', 'SUV', 'Electric', 'Sedan', 'Van']

const sortOptions = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
]

const priceRanges = [
  { value: 'all', label: 'Any price' },
  { value: 'under-10000', label: 'Under ₹10,000 / day' },
  { value: '10000-20000', label: '₹10,000 – ₹20,000 / day' },
  { value: 'over-20000', label: 'Over ₹20,000 / day' },
]

const matchesPriceRange = (price: number, range: string) => {
  if (range === 'under-10000') return price < 10000
  if (range === '10000-20000') return price >= 10000 && price <= 20000
  if (range === 'over-20000') return price > 20000
  return true
}

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const [pickupDate, setPickupDate] = useState('')
  const [returnDate, setReturnDate] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [sort, setSort] = useState('recommended')
  const [priceRange, setPriceRange] = useState('all')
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
        // A missing location list should not block browsing vehicles.
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const requestedLocation = params.get('location')
    if (requestedLocation) setLocation(requestedLocation)
    setPickupDate(params.get('pickup') ?? '')
    setReturnDate(params.get('return') ?? '')
  }, [])

  const filtered = useMemo(() => {
    const list = vehicles.filter((vehicle) => {
      const matchesFilter =
        filter === 'All' ||
        vehicle.type.toLowerCase().includes(filter.toLowerCase()) ||
        (filter === 'Electric' && vehicle.fuel === 'Electric')
      const matchesQuery = vehicle.name.toLowerCase().includes(query.trim().toLowerCase())
      const matchesAvailability = !availableOnly || vehicle.available

      return (
        matchesFilter &&
        matchesQuery &&
        matchesAvailability &&
        matchesPriceRange(vehicle.price, priceRange)
      )
    })

    if (sort === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
    if (sort === 'rating') return [...list].sort((a, b) => b.rating - a.rating)
    return list
  }, [availableOnly, filter, priceRange, query, sort, vehicles])

  const detailQuery = useMemo(() => {
    const params = new URLSearchParams()
    if (location) params.set('location', location)
    if (pickupDate) params.set('pickup', pickupDate)
    if (returnDate) params.set('return', returnDate)
    return params.toString()
  }, [location, pickupDate, returnDate])

  const resetFilters = () => {
    setFilter('All')
    setQuery('')
    setSort('recommended')
    setPriceRange('all')
    setAvailableOnly(false)
    setLocation('')
  }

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
        <div className="mb-8 flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 text-sm text-[#68746c] transition hover:text-[#12221a]">
            <ArrowLeft className="size-4" /> Back to home
          </Link>
        </div>

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-4xl font-medium tracking-[-0.06em] sm:text-5xl">All vehicles</h1>
            <p className="mt-2 text-[#68746c]">
              Browse our collection of premium rental vehicles across India.
            </p>
            {location && (
              <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#68746c]">
                Pick-up in <span className="text-[#12221a]">{location}</span>
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2">
            <Search className="size-4 shrink-0 text-[#68746c]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search vehicles..."
              aria-label="Search vehicles"
              className="min-w-0 bg-transparent text-sm outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="grid size-6 shrink-0 place-items-center rounded-full text-[#68746c] transition hover:bg-[#f5f6f0] hover:text-[#12221a]"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {filterChips.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              aria-pressed={filter === item}
              className={`rounded-full px-4 py-2 text-sm transition ${
                filter === item
                  ? 'bg-[#14231b] text-white'
                  : 'bg-white text-[#68746c] hover:bg-[#e7ebe4] hover:text-[#12221a]'
              }`}
            >
              {item}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowFilters((current) => !current)}
            aria-expanded={showFilters}
            aria-controls="vehicle-filters"
            className="ml-auto flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-[#68746c] transition hover:bg-[#e7ebe4] hover:text-[#12221a]"
          >
            <Filter className="size-4" /> Filters
            <span className="grid size-5 place-items-center rounded-full bg-[#14231b] text-[10px] font-bold text-white">
              {[filter !== 'All', query !== '', sort !== 'recommended', priceRange !== 'all', availableOnly, location !== ''].filter(Boolean).length}
            </span>
          </button>
        </div>

        {showFilters && (
          <div
            id="vehicle-filters"
            className="mt-3 grid gap-4 rounded-2xl border border-[#e7ebe4] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <label className="flex flex-col gap-1 text-xs font-semibold text-[#68746c]">
              Pick-up city
              <select
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="rounded-lg border border-[#dfe4dc] bg-white px-3 py-2 text-sm font-normal text-[#12221a]"
              >
                <option value="">Any city</option>
                {locations.map((place) => (
                  <option key={place.id} value={place.name}>{place.name}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-[#68746c]">
              Price per day
              <select
                value={priceRange}
                onChange={(event) => setPriceRange(event.target.value)}
                className="rounded-lg border border-[#dfe4dc] bg-white px-3 py-2 text-sm font-normal text-[#12221a]"
              >
                {priceRanges.map((range) => (
                  <option key={range.value} value={range.value}>{range.label}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs font-semibold text-[#68746c]">
              Sort by
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="rounded-lg border border-[#dfe4dc] bg-white px-3 py-2 text-sm font-normal text-[#12221a]"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>

            <div className="flex flex-col gap-2 text-xs font-semibold text-[#68746c]">
              Availability
              <label className="flex items-center gap-2 text-sm font-normal">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(event) => setAvailableOnly(event.target.checked)}
                  className="size-4 accent-[#14231b]"
                />
                Available vehicles only
              </label>
              <button
                type="button"
                onClick={resetFilters}
                className="text-left text-sm font-semibold text-[#14231b] underline underline-offset-4"
              >
                Reset all filters
              </button>
            </div>
          </div>
        )}

        {loading && <p className="mt-8 text-sm text-[#68746c]">Loading vehicles…</p>}
        {error && <p className="mt-8 text-sm text-red-600">{error}</p>}
        {!loading && !error && filtered.length === 0 && (
          <div className="mt-8 rounded-2xl bg-white p-8 text-center shadow-sm">
            <p className="text-sm text-[#68746c]">No vehicles match your search.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 text-sm font-semibold text-[#14231b] underline underline-offset-4"
            >
              Clear filters
            </button>
          </div>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((vehicle) => {
            const isSaved = saved.includes(vehicle.id)
            return (
              <article
                key={vehicle.id}
                className="group overflow-hidden rounded-2xl border border-[#e7ebe4] bg-white shadow-sm transition hover:shadow-lg"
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
                    className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:bg-white"
                  >
                    <Heart className={`size-5 ${isSaved ? 'fill-[#e34d42] text-[#e34d42]' : 'text-[#68746c]'}`} />
                  </button>
                  {!vehicle.available && (
                    <span className="absolute bottom-3 left-3 rounded-full bg-[#14231b] px-3 py-1 text-xs font-bold text-white">
                      Currently unavailable
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold">{vehicle.name}</h3>
                      <p className="text-sm text-[#68746c]">{vehicle.type}</p>
                    </div>
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="size-4 fill-[#d9f43b] text-[#d9f43b]" />
                      <span className="font-semibold">{vehicle.rating}</span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-4 text-sm text-[#68746c]">
                    <span className="flex items-center gap-1"><Users className="size-4" /> {vehicle.seats}</span>
                    <span className="flex items-center gap-1"><Fuel className="size-4" /> {vehicle.fuel}</span>
                  </div>
                  <div className="mt-5 flex items-center justify-between">
                    <div>
                      <span className="text-2xl font-semibold">{formatINR(vehicle.price)}</span>
                      <span className="text-sm text-[#68746c]">/day</span>
                    </div>
                    <Link
                      href={`/vehicles/${vehicle.id}${detailQuery ? `?${detailQuery}` : ''}`}
                      className="rounded-full bg-[#14231b] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1f3628]"
                    >
                      View details
                    </Link>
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
