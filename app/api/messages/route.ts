import { NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { createContactMessage } from '@/lib/db/messages'

export const dynamic = 'force-dynamic'

const REQUIRED_FIELDS = [
  'firstName',
  'lastName',
  'email',
  'subject',
  'message',
] as const

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }

    const missing = REQUIRED_FIELDS.filter((field) => !String(body[field] ?? '').trim())
    if (missing.length > 0) {
      return NextResponse.json(
        { error: `Please fill in: ${missing.join(', ')}` },
        { status: 400 }
      )
    }

    const message = await createContactMessage({
      id: randomUUID(),
      firstName: String(body.firstName).trim(),
      lastName: String(body.lastName).trim(),
      email: String(body.email).trim().toLowerCase(),
      subject: String(body.subject).trim(),
      message: String(body.message).trim(),
    })

    return NextResponse.json({ message }, { status: 201 })
  } catch (error) {
    console.error('Failed to save contact message:', error)
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
  }
}
