'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, XCircle, FileText, Shield, User, CreditCard, Edit3, ExternalLink } from 'lucide-react'
import { useBooking } from '@/lib/hooks/use-booking'
import { VerifyDocumentsRequest } from '@/lib/services/api/models/booking.models'
import { DOCUMENT_TYPE } from '@/lib/constants'
import type { File } from '@/lib/services/api/models/common.models'

export interface DocumentInfo {
  id: string
  type: 'DRIVER_LICENSE' | 'INSURANCE_CARD' | 'INSURANCE_DOCUMENT' | 'SELFIE_VERIFICATION' | 'STRIPE_IDENTITY' | 'RENTER_AGREEMENT'
  title: string
  subtitle: string
  status: 'Valid' | 'Verified' | 'Signed' | 'Pending' | 'Rejected'
  expiry?: string
  file?: File
  imageUrl?: string // For displaying document images
}

interface DocumentModalProps {
  isOpen: boolean
  onClose: () => void
  document: DocumentInfo | null
  bookingId: string
}

export function DocumentModal({ isOpen, onClose, document, bookingId }: DocumentModalProps) {
  const [rejectionReason, setRejectionReason] = useState('')
  const { verifyDocument, isVerifyingDocument } = useBooking()

  if (!document) return null

  const getDocumentIcon = (type: DocumentInfo['type']) => {
    switch (type) {
      case DOCUMENT_TYPE.DRIVER_LICENSE:
        return <FileText className="h-5 w-5 text-blue-600" />
      case DOCUMENT_TYPE.INSURANCE_CARD:
      case DOCUMENT_TYPE.INSURANCE_DOCUMENT:
        return <Shield className="h-5 w-5 text-green-600" />
      case DOCUMENT_TYPE.SELFIE_VERIFICATION:
        return <User className="h-5 w-5 text-purple-600" />
      case DOCUMENT_TYPE.STRIPE_IDENTITY:
        return <CreditCard className="h-5 w-5 text-blue-600" />
      case DOCUMENT_TYPE.RENTER_AGREEMENT:
        return <Edit3 className="h-5 w-5 text-gray-600" />
      default:
        return <FileText className="h-5 w-5 text-gray-600" />
    }
  }

  const getStatusBadge = (status: DocumentInfo['status']) => {
    switch (status) {
      case 'Valid':
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="h-3 w-3 mr-1" />
            Valid
          </Badge>
        )
      case 'Verified':
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-200">
            <CheckCircle className="h-3 w-3 mr-1" />
            Verified
          </Badge>
        )
      case 'Signed':
        return (
          <Badge className="bg-purple-100 text-purple-800 border-purple-200">
            <Edit3 className="h-3 w-3 mr-1" />
            Signed
          </Badge>
        )
      case 'Pending':
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
            Pending
          </Badge>
        )
      case 'Rejected':
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            <XCircle className="h-3 w-3 mr-1" />
            Rejected
          </Badge>
        )
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const handleAccept = async () => {
    try {
      // Only allow verification for supported document types
      if (document.type !== DOCUMENT_TYPE.DRIVER_LICENSE && document.type !== DOCUMENT_TYPE.INSURANCE_CARD) {
        console.warn('Document type not supported for verification:', document.type)
        return
      }

      const verifyRequest: VerifyDocumentsRequest = {
        status: 'APPROVED',
        document: document.type,
        rejectionReason: undefined
      }
      
      await verifyDocument(bookingId, verifyRequest)
      onClose()
      setRejectionReason('')
    } catch (error) {
      console.error('Failed to accept document:', error)
    }
  }

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      alert('Please provide a reason for rejection')
      return
    }

    try {
      // Only allow verification for supported document types
      if (document.type !== DOCUMENT_TYPE.DRIVER_LICENSE && document.type !== DOCUMENT_TYPE.INSURANCE_CARD) {
        console.warn('Document type not supported for verification:', document.type)
        return
      }

      const verifyRequest: VerifyDocumentsRequest = {
        status: 'REJECTED',
        document: document.type,
        rejectionReason: rejectionReason.trim()
      }
      
      await verifyDocument(bookingId, verifyRequest)
      onClose()
      setRejectionReason('')
    } catch (error) {
      console.error('Failed to reject document:', error)
    }
  }

  const canAcceptReject = document.status === 'Pending' || document.status === 'Valid'
  const isProcessing = isVerifyingDocument

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            {getDocumentIcon(document.type)}
            <div>
              <div className="text-lg font-semibold">{document.title}</div>
              <div className="text-sm text-gray-500 font-normal">{document.subtitle}</div>
            </div>
            {getStatusBadge(document.status)}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Document Image/Preview */}
          <div className="border rounded-lg p-6 bg-gray-50">
            {document.imageUrl ? (
              <div className="flex flex-col items-center">
                <img 
                  src={document.imageUrl} 
                  alt={document.title}
                  className="max-w-full max-h-96 object-contain rounded-lg shadow-sm"
                />
                <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                  <ExternalLink className="h-4 w-4" />
                  Click to view full size
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center py-12">
                {getDocumentIcon(document.type)}
                <div className="mt-4 text-center">
                  <div className="text-sm font-medium text-gray-900">{document.title}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {document.file?.name || 'Document preview not available'}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Document Details */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">Status</div>
              <div className="mt-1">{getStatusBadge(document.status)}</div>
            </div>
            {document.expiry && (
              <div>
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">Expiry</div>
                <div className="mt-1 text-sm font-medium text-gray-900">{document.expiry}</div>
              </div>
            )}
          </div>

          {/* Accept/Reject Section */}
          {canAcceptReject && (
            <div className="space-y-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="text-sm font-medium text-yellow-800">
                Document Review Required
              </div>
              
              <div className="space-y-3">
                <Textarea
                  placeholder="Optional: Add a note or reason for rejection (helps renter understand any issues)"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="text-sm"
                  rows={3}
                />
                
                <div className="flex gap-2">
                  <Button 
                    onClick={handleAccept}
                    disabled={isProcessing}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Accept Document
                  </Button>
                  
                  <Button 
                    onClick={handleReject}
                    disabled={isProcessing}
                    variant="destructive"
                    className="flex items-center gap-2"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject Document
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isProcessing}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
} 