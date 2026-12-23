'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { useTheme } from 'next-themes'
import { SearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger'
import { Menu, Moon, Sun, X } from 'lucide-react'

export function HeaderTools({
  zh,
  children,
}: {
  zh: boolean
  children: ReactNode
}) {
  const { resolvedTheme, setTheme } = useTheme()
  const menu = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    function dismiss(e: Event) {
      if (menu.current && !menu.current.contains(e.target as Node))
        menu.current.open = false
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [])
  return (
    <div className="header-tools">
      <SearchTrigger />
      <button
        aria-label={zh ? '切换明暗主题' : 'Toggle theme'}
        onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      >
        <Moon className="dark:hidden" />
        <Sun className="hidden dark:block" />
      </button>
      <details
        ref={menu}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && menu.current) {
            menu.current.open = false
            menu.current.querySelector('summary')?.focus()
          }
        }}
      >
        <summary aria-label={zh ? '菜单' : 'Menu'}>
          <Menu />
          <X />
        </summary>
        <div className="header-menu">{children}</div>
      </details>
    </div>
  )
}
