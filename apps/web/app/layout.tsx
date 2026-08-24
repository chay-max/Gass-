import type { Metadata, Viewport } from 'next'
import { Outfit } from 'next/font/google'
import './globals.css'
import { TabBar } from '@/components/TabBar'

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Sponty — hangouts today',
  description:
    'Interest-driven real-time activity matching. Tell us what you love; we manufacture meetup.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#07070c',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={outfit.variable}>
      <body className="min-h-dvh bg-base text-zinc-100 antialiased">
        {/* fixed ambient field: two soft radial orbs, never scrolls (GPU-safe) */}
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            background:
              'radial-gradient(420px 420px at 85% -5%, rgba(124,92,255,0.16), transparent 65%), radial-gradient(380px 380px at -10% 30%, rgba(33,219,162,0.08), transparent 60%)',
          }}
        />
        <div className="relative z-10 mx-auto min-h-dvh w-full max-w-md px-4 pb-[104px]">
          {children}
        </div>
        <TabBar />
      </body>
    </html>
  )
}
