import { NextResponse } from 'next/server'
import { destroyCurrentSession } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function POST() {
  try {
    await destroyCurrentSession()
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Logout failed:', error)
    return NextResponse.json({ error: 'Failed to log out' }, { status: 500 })
  }
}
