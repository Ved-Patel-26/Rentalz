import { NextResponse } from 'next/server'
import { getAllVehicles, addVehicle } from '@/lib/db/vehicles'
import { randomUUID } from 'crypto'

export async function GET() {
  try {
    const vehicles = await getAllVehicles()
    return NextResponse.json({ vehicles })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch vehicles' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const required = ['name', 'type', 'price', 'rating', 'seats', 'fuel', 'image'] as const
    const missing = required.filter((field) => body?.[field] === undefined || body?.[field] === '')
    if (missing.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missing.join(', ')}` },
        { status: 400 }
      )
    }

    const vehicle = {
      id: randomUUID(),
      accent: '',
      available: true,
      description: undefined,
      ...body,
      price: Number(body.price),
      rating: Number(body.rating),
      seats: Number(body.seats),
    }
    const created = await addVehicle(vehicle)
    return NextResponse.json({ vehicle: created }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create vehicle' }, { status: 500 })
  }
}
