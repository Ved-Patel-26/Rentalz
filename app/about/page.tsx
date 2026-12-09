import Link from 'next/link'
import { ArrowLeft, ShieldCheck, Clock3, Users, Heart } from 'lucide-react'
import { Logo } from '@/components/logo'
import { UserMenu } from '@/components/user-menu'

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#f5f6f0] text-[#12221a]">
      <nav className="bg-[#14231b] text-[#f5f6f0]">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-5 lg:px-8">
          <Logo />
          <div className="hidden items-center gap-8 text-sm text-[#b5c0b8] md:flex">
            <Link href="/vehicles" className="transition hover:text-white">Browse vehicles</Link>
            <Link href="/#how-it-works" className="transition hover:text-white">How it works</Link>
            <Link href="/about" className="text-[#f5f6f0]">About</Link>
            <Link href="/contact" className="transition hover:text-white">Contact</Link>
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <UserMenu />
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-[1000px] px-5 py-10 lg:px-8">
        <div className="mb-8">
          <Link href="/" className="flex items-center gap-2 text-sm text-[#68746c] hover:text-[#12221a]">
            <ArrowLeft className="size-4" /> Back to home
          </Link>
        </div>
        
        <div className="text-center">
          <h1 className="text-4xl font-medium tracking-[-0.06em] sm:text-5xl">About Rentalz</h1>
          <p className="mt-4 text-lg text-[#68746c]">Making premium vehicle rentals simple and accessible</p>
        </div>
        
        <div className="mt-12 rounded-2xl bg-white p-8 shadow-sm lg:p-12">
          <h2 className="text-2xl font-semibold tracking-[-0.02em]">Our Mission</h2>
          <p className="mt-4 leading-7 text-[#68746c]">
            At Rentalz, we believe everyone deserves access to premium vehicles without the hassle. 
            We've reimagined car rental to be simple, transparent, and tailored to your journey.
          </p>
          <p className="mt-4 leading-7 text-[#68746c]">
            From sports cars for weekend getaways to spacious SUVs for family adventures, 
            our curated fleet ensures you'll find the perfect ride for every occasion.
          </p>
        </div>
        
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: ShieldCheck, title: 'Fully Insured', desc: 'Every vehicle comes with comprehensive coverage' },
            { icon: Clock3, title: '24/7 Support', desc: 'Round-the-clock assistance whenever you need it' },
            { icon: Users, title: 'Trusted Fleet', desc: 'All vehicles are verified and well-maintained' },
            { icon: Heart, title: 'Customer First', desc: 'Your satisfaction is our top priority' },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl bg-white p-6 text-center shadow-sm">
              <div className="mx-auto grid size-12 place-items-center rounded-full bg-[#d9f43b]">
                <item.icon className="size-6" />
              </div>
              <h3 className="mt-4 font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm text-[#68746c]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
