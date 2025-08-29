'use client'

import * as React from 'react'
import {
  Accordion as BaseAccordion,
  AccordionContent as BaseAccordionContent,
  AccordionItem as BaseAccordionItem,
  AccordionTrigger as BaseAccordionTrigger
} from '@/components/ui/accordion'
import { cn } from '@/lib/utils'

const AccordionWithChevron = BaseAccordion

const StyledAccordionItem = React.forwardRef<
  React.ElementRef<typeof BaseAccordionItem>,
  React.ComponentPropsWithoutRef<typeof BaseAccordionItem>
>(({ className, ...props }, ref) => (
  <BaseAccordionItem
    ref={ref}
    className={cn(
      'bg-background rounded-md border px-4 has-focus-visible:border-ring has-focus-visible:ring-ring has-focus-visible:ring-[2px] outline-none',
      className
    )}
    {...props}
  />
))
StyledAccordionItem.displayName = 'StyledAccordionItem'


export {
  AccordionWithChevron,
  StyledAccordionItem as AccordionWithChevronItem,
  BaseAccordionTrigger as AccordionWithChevronTrigger,
  BaseAccordionContent as AccordionWithChevronContent
} 