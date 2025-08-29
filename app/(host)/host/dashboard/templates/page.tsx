'use client'

import { TemplatesProvider } from '@/components/templates/TemplatesContext'
import { TemplatesPage } from '@/components/templates/TemplatesPage'

export default function TemplatesPageWrapper() {
  return (
    <TemplatesProvider>
      <TemplatesPage />
    </TemplatesProvider>
  )
} 