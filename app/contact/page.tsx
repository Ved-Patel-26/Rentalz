'use client'

import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import Link from 'next/link'
import { ArrowLeft, Mail, Phone, MapPin, Send } from 'lucide-react'
import { Logo } from '@/components/logo'
import { UserMenu } from '@/components/user-menu'
import { sendContactMessage } from '@/lib/api'

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  subject: '',
  message: '',
}

export default function ContactPage() {
  const [form, setForm] = useState(initialForm)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const updateField = (field: keyof typeof form) => (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((current) => ({ ...current, [field]: event.target.value }))

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setSuccess('')
    setError('')
    try {
      await sendContactMessage(form)
      setSuccess('Thanks for reaching out. Our team will reply within one business day.')
      setForm(initialForm)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send your message')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f6f0] text-[#12221a]">
      <nav className="bg-[#14231b] text-[#f5f6f0]">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-5 lg:px-8">
          <Logo />
          <div className="hidden items-center gap-8 text-sm text-[#b5c0b8] md:flex">
            <Link href="/vehicles" className="transition hover:text-white">Browse vehicles</Link>
            <Link href="/#how-it-works" className="transition hover:text-white">How it works</Link>
            <Link href="/about" className="transition hover:text-white">About</Link>
            <Link href="/contact" className="text-[#f5f6f0]">Contact</Link>
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <UserMenu />
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-[1000px] px-5 py-10 lg:px-8">
        <div className="mb-8">
          <Link href="/" className="flex items-center gap-2 text-sm text-[#68746c] transition hover:text-[#12221a]">
            <ArrowLeft className="size-4" /> Back to home
          </Link>
        </div>

        <div className="text-center">
          <h1 className="text-4xl font-medium tracking-[-0.06em] sm:text-5xl">Get in touch</h1>
          <p className="mt-4 text-lg text-[#68746c]">We&apos;d love to hear from you</p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-4">
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="grid size-12 place-items-center rounded-full bg-[#d9f43b]">
                  <Mail className="size-6" />
                </div>
                <div>
                  <h2 className="font-semibold">Email</h2>
                  <p className="text-[#68746c]">hello@rentalz.in</p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="grid size-12 place-items-center rounded-full bg-[#d9f43b]">
                  <Phone className="size-6" />
                </div>
                <div>
                  <h2 className="font-semibold">Phone</h2>
                  <p className="text-[#68746c]">+91 98200 12345</p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="grid size-12 place-items-center rounded-full bg-[#d9f43b]">
                  <MapPin className="size-6" />
                </div>
                <div>
                  <h2 className="font-semibold">Offices</h2>
                  <p className="text-[#68746c]">Mumbai · Gujarat · Delhi · Bangalore</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm lg:p-8">
            <h2 className="text-xl font-semibold">Send us a message</h2>
            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  First name
                  <input
                    required
                    value={form.firstName}
                    onChange={updateField('firstName')}
                    autoComplete="given-name"
                    placeholder="Aarav"
                    className="mt-1 w-full rounded-xl border border-[#e7ebe4] px-4 py-3 text-sm outline-none focus:border-[#14231b]"
                  />
                </label>
                <label className="text-sm font-medium">
                  Last name
                  <input
                    required
                    value={form.lastName}
                    onChange={updateField('lastName')}
                    autoComplete="family-name"
                    placeholder="Shah"
                    className="mt-1 w-full rounded-xl border border-[#e7ebe4] px-4 py-3 text-sm outline-none focus:border-[#14231b]"
                  />
                </label>
              </div>
              <label className="block text-sm font-medium">
                Email
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={updateField('email')}
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-[#e7ebe4] px-4 py-3 text-sm outline-none focus:border-[#14231b]"
                />
              </label>
              <label className="block text-sm font-medium">
                Subject
                <input
                  required
                  value={form.subject}
                  onChange={updateField('subject')}
                  placeholder="How can we help?"
                  className="mt-1 w-full rounded-xl border border-[#e7ebe4] px-4 py-3 text-sm outline-none focus:border-[#14231b]"
                />
              </label>
              <label className="block text-sm font-medium">
                Message
                <textarea
                  required
                  value={form.message}
                  onChange={updateField('message')}
                  placeholder="Tell us a little more…"
                  rows={5}
                  className="mt-1 w-full rounded-xl border border-[#e7ebe4] px-4 py-3 text-sm outline-none focus:border-[#14231b]"
                />
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 rounded-xl bg-[#14231b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1f3628] disabled:opacity-60"
              >
                {submitting ? 'Sending…' : 'Send message'} <Send className="size-4" />
              </button>
              {success && (
                <p role="status" className="rounded-xl bg-[#e3f7d8] px-4 py-3 text-sm text-[#2f6b1e]">
                  {success}
                </p>
              )}
              {error && (
                <p role="alert" className="text-sm text-[#8a3a34]">{error}</p>
              )}
            </form>
          </div>
        </div>
      </section>
    </main>
  )
}
