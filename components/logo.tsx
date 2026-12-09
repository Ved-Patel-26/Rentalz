import Link from 'next/link'

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Rentalz home">
      <span className="grid size-9 place-items-center rounded-xl bg-[#d9f43b] text-[#121b16]">
        <span className="text-xl font-black tracking-tighter">R</span>
      </span>
      <span className="text-[1.35rem] font-bold tracking-[-0.07em] text-[#f5f6f0]">
        rentalz<span className="text-[#d9f43b]">.</span>
      </span>
    </Link>
  )
}
