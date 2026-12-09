import { query } from './client'
import { Vehicle } from '@/types/vehicle'

interface VehicleRow {
  id: string
  name: string
  type: string
  price: number
  rating: number
  seats: number
  fuel: string
  image: string
  accent: string
  available: boolean
  description: string | null
}

const toVehicle = (row: VehicleRow): Vehicle => ({
  ...row,
  description: row.description ?? undefined,
})

const COLUMNS: Record<keyof Vehicle, string> = {
  id: 'id',
  name: 'name',
  type: 'type',
  price: 'price',
  rating: 'rating',
  seats: 'seats',
  fuel: 'fuel',
  image: 'image',
  accent: 'accent',
  available: 'available',
  description: 'description',
}

export const getAllVehicles = async (): Promise<Vehicle[]> => {
  const { rows } = await query<VehicleRow>('SELECT * FROM vehicles ORDER BY id')
  return rows.map(toVehicle)
}

export const getVehicleById = async (id: string): Promise<Vehicle | undefined> => {
  const { rows } = await query<VehicleRow>('SELECT * FROM vehicles WHERE id = $1', [id])
  return rows[0] ? toVehicle(rows[0]) : undefined
}

export const addVehicle = async (vehicle: Vehicle): Promise<Vehicle> => {
  const { rows } = await query<VehicleRow>(
    `INSERT INTO vehicles
       (id, name, type, price, rating, seats, fuel, image, accent, available, description)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING *`,
    [
      vehicle.id,
      vehicle.name,
      vehicle.type,
      vehicle.price,
      vehicle.rating,
      vehicle.seats,
      vehicle.fuel,
      vehicle.image,
      vehicle.accent,
      vehicle.available,
      vehicle.description ?? null,
    ]
  )
  return toVehicle(rows[0])
}

export const updateVehicle = async (
  id: string,
  updates: Partial<Vehicle>
): Promise<Vehicle | null> => {
  const fields: string[] = []
  const values: unknown[] = []

  for (const [key, value] of Object.entries(updates)) {
    const column = COLUMNS[key as keyof Vehicle]
    if (!column || key === 'id') continue
    values.push(value ?? null)
    fields.push(`${column} = $${values.length}`)
  }

  if (fields.length === 0) {
    return (await getVehicleById(id)) ?? null
  }

  values.push(id)
  const { rows } = await query<VehicleRow>(
    `UPDATE vehicles SET ${fields.join(', ')} WHERE id = $${values.length} RETURNING *`,
    values
  )
  return rows[0] ? toVehicle(rows[0]) : null
}

export const deleteVehicle = async (id: string): Promise<boolean> => {
  const result = await query('DELETE FROM vehicles WHERE id = $1', [id])
  return (result.rowCount ?? 0) > 0
}
