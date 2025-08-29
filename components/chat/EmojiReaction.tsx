'use client'

import React, { useState, useRef } from 'react'
import {
  useFloating,
  useClick,
  useDismiss,
  useRole,
  useInteractions,
  FloatingFocusManager,
  FloatingArrow,
  arrow,
  offset,
  flip,
  shift
} from '@floating-ui/react'

const commonEmojis = ['👍', '❤️', '😂', '😮', '😢', '🙏']

interface EmojiReactionProps {
  onEmojiSelect: (emoji: string) => void
  children: React.ReactNode
  side?: 'top' | 'bottom' | 'left' | 'right'
}

export function EmojiReaction({ children, onEmojiSelect, side = 'top' }: EmojiReactionProps) {
  const [isOpen, setIsOpen] = useState(false)
  const arrowRef = useRef(null)

  const { x, y, strategy, refs, context } = useFloating({
    placement: side,
    strategy: 'fixed',
    open: isOpen,
    onOpenChange: setIsOpen,
    middleware: [
      offset(10),
      flip(),
      shift(),
      arrow({
        element: arrowRef
      })
    ]
  })

  const click = useClick(context)
  const dismiss = useDismiss(context)
  const role = useRole(context)

  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role
  ])

  return (
    <>
      <div ref={refs.setReference} {...getReferenceProps()} style={{ cursor: 'pointer' }}>
        {children}
      </div>
      {isOpen && (
        <FloatingFocusManager context={context} modal={false}>
          <div
            ref={refs.setFloating}
            style={{
              position: strategy,
              top: y ?? 0,
              left: x ?? 0,
              zIndex: 50
            }}
            className="outline-none"
            {...getFloatingProps()}
          >
            <div className="bg-white border border-gray-200 rounded-full shadow-lg p-1 flex items-center gap-1">
              {commonEmojis.map(emoji => (
                <button
                  key={emoji}
                  onClick={() => onEmojiSelect(emoji)}
                  className="hover:bg-gray-100 rounded-full w-9 h-9 flex items-center justify-center transition-colors"
                  aria-label={`React with ${emoji}`}
                >
                  <span className="text-xl">{emoji}</span>
                </button>
              ))}
            </div>
            <FloatingArrow ref={arrowRef} context={context} className="fill-white" />
          </div>
        </FloatingFocusManager>
      )}
    </>
  )
} 