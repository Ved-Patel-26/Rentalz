'use client'

import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'rentalz:saved-vehicles'

export function useSavedVehicles() {
  const [saved, setSaved] = useState<string[]>([])

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const parsed: unknown = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        setSaved(parsed.filter((item): item is string => typeof item === 'string'))
      }
    } catch {
      // Ignore malformed storage and start with an empty list.
    }
  }, [])

  const toggleSaved = useCallback((id: string) => {
    setSaved((current) => {
      const next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Saving is best-effort if storage is unavailable.
      }
      return next
    })
  }, [])

  return { saved, toggleSaved }
}
