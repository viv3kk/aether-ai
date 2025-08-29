import React from 'react'
import { cn } from '@/lib/utils'

import type { TEventColor } from '../../types'

const eventBulletVariants = {
  blue: 'bg-blue-600 dark:bg-blue-500',
  green: 'bg-green-600 dark:bg-green-500',
  red: 'bg-red-600 dark:bg-red-500',
  yellow: 'bg-yellow-600 dark:bg-yellow-500',
  purple: 'bg-purple-600 dark:bg-purple-500',
  gray: 'bg-neutral-600 dark:bg-neutral-500',
  orange: 'bg-orange-600 dark:bg-orange-500',
}

export function EventBullet({ color, className }: { color: TEventColor; className?: string }) {
  return <div className={cn('size-2 rounded-full', eventBulletVariants[color], className)} />
} 