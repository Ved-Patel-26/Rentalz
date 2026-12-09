import { NextResponse } from 'next/server'
import { getAllLocations } from '@/lib/db/locations'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const locations = await getAllLocations()
    return NextResponse.json({ locations })
  } catch (error) {
    console.error('Failed to fetch locations:', error)
    return NextResponse.json({ error: 'Failed to fetch locations' }, { status: 500 })
  }
}
