import { NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { createUser, getUserByEmail, normalizeEmail } from '@/lib/db/users'
import { createSession, hashPassword, setSessionCookie } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }

    const firstName = typeof body.firstName === 'string' ? body.firstName.trim() : ''
    const lastName = typeof body.lastName === 'string' ? body.lastName.trim() : ''
    const email = typeof body.email === 'string' ? normalizeEmail(body.email) : ''
    const password = typeof body.password === 'string' ? body.password : ''

    if (!firstName || !lastName) {
      return NextResponse.json(
        { error: 'First name and last name are required' },
        { status: 400 }
      )
    }

    if (!EMAIL_PATTERN.test(email)) {
      return NextResponse.json({ error: 'Enter a valid email address' }, { status: 400 })
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters' },
        { status: 400 }
      )
    }

    if (await getUserByEmail(email)) {
      return NextResponse.json(
        { error: 'An account with that email already exists' },
        { status: 409 }
      )
    }

    const user = await createUser({
      id: randomUUID(),
      firstName,
      lastName,
      email,
      passwordHash: await hashPassword(password),
    })

    const token = await createSession(user.id)
    await setSessionCookie(token)

    return NextResponse.json({ user }, { status: 201 })
  } catch (error) {
    if ((error as { code?: string }).code === '23505') {
      return NextResponse.json(
        { error: 'An account with that email already exists' },
        { status: 409 }
      )
    }
    console.error('Signup failed:', error)
    return NextResponse.json({ error: 'Failed to create account' }, { status: 500 })
  }
}
