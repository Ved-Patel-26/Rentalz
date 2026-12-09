import { query } from './client'
import type { Location } from '@/types/location'

interface LocationRow {
  id: string
  name: string
  region: string
  sort_order: number
}

const toLocation = (row: LocationRow): Location => ({
  id: row.id,
  name: row.name,
  region: row.region,
  sortOrder: row.sort_order,
})

export const getAllLocations = async (): Promise<Location[]> => {
  const { rows } = await query<LocationRow>(
    'SELECT * FROM locations ORDER BY sort_order, name'
  )
  return rows.map(toLocation)
}
