'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  House,
  Lightning,
  Plus,
  ChatCircleText,
  User,
  type Icon,
} from '@phosphor-icons/react'

const TABS: { href: string; label: string; icon: Icon; center?: boolean }[] = [
  { href: '/', label: 'Home', icon: House },
  { href: '/proposals', label: 'Proposals', icon: Lightning },
  { href: '/host', label: 'Host', icon: Plus, center: true },
  { href: '/chats', label: 'Chats', icon: ChatCircleText },
  { href: '/profile', label: 'Profile', icon: User },
]

export function TabBar() {
  const pathname = usePathname()
  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 bottom-3 z-40 px-4"
    >
      <div className="glass-chrome mx-auto flex w-full max-w-md items-stretch justify-between rounded-full px-2 py-1.5">
        {TABS.map((t) => {
          const active = pathname === t.href
          if (t.center) {
            return (
              <Link
                key={t.href}
                href={t.href}
                aria-label={t.label}
                className="flex min-h-[52px] flex-1 flex-col items-center justify-end gap-1"
              >
                <span
                  className={`-translate-y-2.5 press flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-iris-400 to-iris-600 text-white shadow-lg shadow-iris-600/40 ${
                    active ? 'ring-2 ring-iris-300/70' : ''
                  }`}
                >
                  <t.icon size={24} weight="bold" />
                </span>
                <span className={`text-[10px] font-medium ${active ? 'text-iris-300' : 'text-zinc-500'}`}>
                  {t.label}
                </span>
              </Link>
            )
          }
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? 'page' : undefined}
              className="flex min-h-[52px] flex-1 flex-col items-center justify-center gap-1"
            >
              <span
                className={`flex h-7 items-center justify-center rounded-full px-3.5 transition-colors ${
                  active ? 'bg-iris-500/20 text-iris-300' : 'text-zinc-500'
                }`}
              >
                <t.icon size={19} weight={active ? 'fill' : 'regular'} />
              </span>
              <span className={`text-[10px] font-medium ${active ? 'text-iris-300' : 'text-zinc-500'}`}>
                {t.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
