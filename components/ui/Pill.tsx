import * as React from 'react'

interface PillProps extends React.HTMLAttributes<HTMLSpanElement> {
  selected?: boolean
  icon?: React.ElementType
  children: React.ReactNode
  onClick?: () => void
}

export function Pill({ selected, icon: Icon, children, className = '', onClick, ...props }: PillProps) {
  return (
    <span
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onClick?.() }}
      className={`flex items-center gap-1 cursor-pointer select-none px-2 py-0.5 text-[11px] rounded-full border transition-colors
        ${selected
          ? 'bg-purple-50 border-purple-300 text-purple-700'
          : 'border-gray-200 text-gray-500 bg-white hover:bg-gray-100'}
        ${className}`}
      {...props}
    >
      {Icon && <Icon className={`w-3 h-3 ${selected ? 'text-purple-700' : 'text-gray-400'}`} />}
      {children}
    </span>
  )
} 