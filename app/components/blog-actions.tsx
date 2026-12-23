'use client'

import type { ComponentProps } from 'react'
import { useI18n } from 'fumadocs-ui/contexts/i18n'
import { useSpaciousLayout } from 'fumadocs-ui/layouts/spacious'
import { buttonVariants } from 'fumadocs-ui/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from 'fumadocs-ui/components/ui/popover'
import { ChevronDown, Ellipsis, Languages, SunMoon } from 'lucide-react'

// Spacious hardcodes a three-way theme selector in its desktop options menu.
// Use the same two-way theme slot as the drawer and the home navigation.
export function BlogActions({ className, ...props }: ComponentProps<'div'>) {
  const { slots } = useSpaciousLayout()
  const zh = useI18n().locale === 'zh'
  return (
    <div className={`flex items-center gap-0.5 text-fd-muted-foreground ${className ?? ''}`} {...props}>
      {slots.languageSelect && (
        <slots.languageSelect.root className="h-7.5 gap-1.5 px-2 text-fd-muted-foreground">
          <Languages className="size-4" />
          <slots.languageSelect.text />
          <ChevronDown className="size-3.5" />
        </slots.languageSelect.root>
      )}
      <Popover>
        <PopoverTrigger
          aria-label={zh ? '选项' : 'Options'}
          className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
        >
          <Ellipsis />
        </PopoverTrigger>
        <PopoverContent align="end" className="flex w-56 items-center gap-3 p-2 ps-3 text-sm">
          <SunMoon className="size-4" />
          <span className="flex-1">{zh ? '主题' : 'Theme'}</span>
          {slots.themeSwitch && <slots.themeSwitch />}
        </PopoverContent>
      </Popover>
    </div>
  )
}
