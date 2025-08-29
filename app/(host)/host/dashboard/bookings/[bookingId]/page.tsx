'use client'

import { useParams, useRouter } from 'next/navigation'
import { 
  ArrowLeft, 
  Image as ImageIcon, 
  CheckCircle, 
  XCircle, 
  Copy,
  User,
  Car,
  Calendar,
  MapPin,
  Timer,
  Activity,
  Plus,
  Edit3,
  Settings,
  Trash2,
  Clock,
  Upload,
  Check,
  File as FileIcon,
  Eye,
  ZoomIn,
  MessageSquare
} from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { useBooking } from '@/lib/hooks/use-booking'
import { useFileUpload } from '@/lib/hooks/use-file-upload'
import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
  ResponsiveModalFooter,
} from '@/components/ui/responsive-modal'
import { useState, useRef } from 'react'
import React from 'react'
import { formatEpochSeconds, calculateDurationDays } from '@/lib/utils/time'
import { getFirstImageUrl, isValidImageUrl, toTitleCase } from '@/lib/utils'
import { CheckInCheckOutImage, BookingDetailResponse, UpdateCheckInOutDetailRequest, CheckInOutDetailDTO, VehicleDataDTO } from '@/lib/services/api/models/booking.models'
import {
  DOCUMENT_STATUS,
  BOOKING_STATUS,
  DOCUMENT_TYPE,
  DOCUMENT_SECTION,
  DOCUMENT_STATUS_COLORS,
  DOCUMENT_STATUS_LABELS,
  type DocumentStatus,
  type DocumentSection,
} from '@/lib/constants'
import { 
  AccordionWithChevron,
  AccordionWithChevronItem,
  AccordionWithChevronTrigger,
  AccordionWithChevronContent
} from '@/components/ui/accordion-with-chevron'
import InvoiceCard from './components/InvoiceCard'
import { ChatTab } from './components/msg-chat-tab'
import { formatCentsToDollars } from '@/lib/utils/price'


// Photos Tab Component
function PhotosTab({ booking, onViewImage }: { booking: BookingDetailResponse, onViewImage: (imageUrl: string, title: string) => void }) {
  const [activePhase, setActivePhase] = useState<'CHECK_IN' | 'CHECKOUT'>('CHECK_IN')
  const [activeSubTab, setActiveSubTab] = useState<'renter' | 'host'>('renter')
  const [uploadingImages, setUploadingImages] = useState(false)
  const [newImages, setNewImages] = useState<File[]>([])
  const [odometerReading, setOdometerReading] = useState('')
  const [fuelLevel, setFuelLevel] = useState('')
  
  // Backend integration hooks
  const { updateCheckInOutDetail } = useBooking()
  const { uploadMultipleFiles, isUploading } = useFileUpload()

  // Get data based on active phase
  const getCurrentData = () => {
    if (activePhase === 'CHECK_IN') {
      return booking.checkInOutDocument?.checkInData
    } else {
      return booking.checkInOutDocument?.checkOutData
    }
  }

  const currentData = getCurrentData()
  const renterData = currentData?.renterData
  const hostData = currentData?.hostData



  // Handle image upload
  const handleUploadImages = async () => {
    if (newImages.length === 0) return
    
    setUploadingImages(true)
    try {
      // Upload files to get File objects with IDs
      const uploadedFiles = await uploadMultipleFiles({ files: newImages, fileType: 'VEHICLE_IMAGE' })
      
      // Create CheckInCheckOutImage objects with uploaded files
      const vehicleImages = uploadedFiles.map(file => ({
        tag: 'OTHER_IMAGE' as const, // Default tag, will be updated per category
        file: {
          id: file.id,
          name: file.originalFileName,
          relativePath: file.relativePath
        }
      }))
      
      // Update check-in-out detail with new images
      await updateCheckInOutDetail(booking.id!, {
        type: activePhase === 'CHECK_IN' ? 'CHECK_IN' : 'CHECK_OUT',
        vehicleImages,
        odometerReading: parseInt(odometerReading) || 0,
        fuelTankLevel: parseFloat(fuelLevel) || 0
      })
      
      // Reset after successful upload
      setNewImages([])
      // Refresh booking data
      window.location.reload() // Simple refresh for now
    } catch (error) {
      console.error('Failed to upload images:', error)
    } finally {
      setUploadingImages(false)
    }
  }

  // Handle odometer/fuel submission
  const handleSubmitData = async () => {
    try {
      // Update check-in-out detail with odometer and fuel data
      await updateCheckInOutDetail(booking.id!, {
        type: activePhase === 'CHECK_IN' ? 'CHECK_IN' : 'CHECK_OUT',
        odometerReading: parseInt(odometerReading) || 0,
        fuelTankLevel: parseFloat(fuelLevel) || 0
      })
      
      // Clear form data
      setOdometerReading('')
      setFuelLevel('')
      
      // Refresh booking data
      window.location.reload() // Simple refresh for now
    } catch (error) {
      console.error('Failed to submit data:', error)
    }
  }

  // Remove image from new uploads
  const removeNewImage = (index: number) => {
    setNewImages(prev => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-6">
      {/* Phase Toggle */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Vehicle Photos</h3>
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActivePhase('CHECK_IN')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activePhase === 'CHECK_IN'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Check-In
            </button>
            <button
              onClick={() => setActivePhase('CHECKOUT')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activePhase === 'CHECKOUT'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Checkout
            </button>
          </div>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveSubTab('renter')}
              className={`py-4 border-b-2 font-medium text-sm transition-colors ${
                activeSubTab === 'renter'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Renter Photos
              {(renterData?.vehicleImages?.length || 0) > 0 && (
                <span className="ml-2 bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">
                  {renterData?.vehicleImages?.length || 0}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveSubTab('host')}
              className={`py-4 border-b-2 font-medium text-sm transition-colors ${
                activeSubTab === 'host'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Host Photos
              {(hostData?.vehicleImages?.length || 0) > 0 && (
                <span className="ml-2 bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">
                  {hostData?.vehicleImages?.length || 0}
                </span>
              )}
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeSubTab === 'renter' ? (
            <RenterPhotosView data={renterData} phase={activePhase} />
          ) : (
            <HostPhotosView 
              data={hostData}
              phase={activePhase}
              newImages={newImages}
              uploadingImages={uploadingImages || isUploading}
              odometerReading={odometerReading}
              fuelLevel={fuelLevel}
              onUploadImages={handleUploadImages}
              onSubmitData={handleSubmitData}
              onRemoveNewImage={removeNewImage}
              setOdometerReading={setOdometerReading}
              setFuelLevel={setFuelLevel}
              onViewImage={onViewImage}
              uploadMultipleFiles={uploadMultipleFiles}
              updateCheckInOutDetail={updateCheckInOutDetail}
              activePhase={activePhase}
              booking={booking}
            />
          )}
        </div>
      </div>
    </div>
  )
}

// Renter Photos View (Read-only)
function RenterPhotosView({ data, phase }: { data: VehicleDataDTO | undefined, phase: string }) {
  const exteriorImages = data?.vehicleImages?.filter((img: CheckInCheckOutImage) => img.tag === 'EXTERIOR_IMAGE') || []
  const interiorImages = data?.vehicleImages?.filter((img: CheckInCheckOutImage) => img.tag === 'INTERIOR_IMAGE') || []
  const otherImages = data?.vehicleImages?.filter((img: CheckInCheckOutImage) => img.tag === 'OTHER_IMAGE') || []

  if (!data || !data.vehicleImages || data.vehicleImages.length === 0) {
    return (
      <div className="text-center py-12">
        <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No {phase.toLowerCase()} photos from renter</h3>
        <p className="text-gray-500">Photos will appear here once uploaded by the renter.</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Exterior Photos */}
      {exteriorImages.length > 0 && (
        <PhotoSection title="Exterior Photos" images={exteriorImages} />
      )}

      {/* Interior Photos */}
      {interiorImages.length > 0 && (
        <PhotoSection title="Interior Photos" images={interiorImages} />
      )}

      {/* Vehicle Condition Data */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {data.odometerReading && (
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <Timer className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-gray-900">Odometer Reading</p>
                <p className="text-lg font-bold text-blue-600">{data.odometerReading.toLocaleString()} miles</p>
              </div>
            </div>
          </div>
        )}

        {data.fuelTankLevel && (
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="w-5 h-5 bg-green-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">F</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Fuel Level</p>
                <p className="text-lg font-bold text-green-600">{Math.round(data.fuelTankLevel * 100)}%</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Additional Photos */}
      {otherImages.length > 0 && (
        <PhotoSection title="Additional Photos" images={otherImages} />
      )}
    </div>
  )
}

// Host Photos View (Editable)
function HostPhotosView({ 
  data, 
  phase, 
  newImages, 
  uploadingImages, 
  odometerReading, 
  fuelLevel,
  onUploadImages, 
  onSubmitData, 
  onRemoveNewImage,
  setOdometerReading,
  setFuelLevel,
  onViewImage,
  uploadMultipleFiles,
  updateCheckInOutDetail,
  activePhase,
  booking
}: {
  data: VehicleDataDTO | undefined
  phase: string
  newImages: File[]
  uploadingImages: boolean
  odometerReading: string
  fuelLevel: string
  onUploadImages: () => void
  onSubmitData: () => void
  onRemoveNewImage: (index: number) => void
  setOdometerReading: (value: string) => void
  setFuelLevel: (value: string) => void
  onViewImage: (imageUrl: string, title: string) => void
  uploadMultipleFiles: (params: { files: File[], fileType: string }) => Promise<{ id: string, originalFileName: string, relativePath: string }[]>
  updateCheckInOutDetail: (bookingId: string, data: UpdateCheckInOutDetailRequest) => Promise<CheckInOutDetailDTO>
  activePhase: 'CHECK_IN' | 'CHECKOUT'
  booking: BookingDetailResponse
}) {
  const fileInputRefs = {
    exterior: useRef<HTMLInputElement>(null),
    interior: useRef<HTMLInputElement>(null),
    additional: useRef<HTMLInputElement>(null),
  }
  const cameraInputRefs = {
    exterior: useRef<HTMLInputElement>(null),
    interior: useRef<HTMLInputElement>(null),
    additional: useRef<HTMLInputElement>(null),
  }

  const exteriorImages = data?.vehicleImages?.filter((img: CheckInCheckOutImage) => img.tag === 'EXTERIOR_IMAGE') || []
  const interiorImages = data?.vehicleImages?.filter((img: CheckInCheckOutImage) => img.tag === 'INTERIOR_IMAGE') || []
  const otherImages = data?.vehicleImages?.filter((img: CheckInCheckOutImage) => img.tag === 'OTHER_IMAGE') || []

  const PhotoUploadSection = ({ 
    title, 
    category, 
    images, 
    description,
    onViewImage,
    uploadMultipleFiles,
    updateCheckInOutDetail,
    activePhase,
    booking
  }: { 
    title: string
    category: 'EXTERIOR_IMAGE' | 'INTERIOR_IMAGE' | 'OTHER_IMAGE'
    images: CheckInCheckOutImage[]
    description: string
    onViewImage: (imageUrl: string, title: string) => void
    uploadMultipleFiles: (params: { files: File[], fileType: string }) => Promise<{ id: string, originalFileName: string, relativePath: string }[]>
    updateCheckInOutDetail: (bookingId: string, data: UpdateCheckInOutDetailRequest) => Promise<CheckInOutDetailDTO>
    activePhase: 'CHECK_IN' | 'CHECKOUT'
    booking: BookingDetailResponse
  }) => {
    const refKey = category === 'EXTERIOR_IMAGE' ? 'exterior' : category === 'INTERIOR_IMAGE' ? 'interior' : 'additional'
    const [newPhotosForCategory, setNewPhotosForCategory] = useState<File[]>([])
    
    const handleFileSelectForThisCategory = (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files || [])
      setNewPhotosForCategory(prev => [...prev, ...files])
    }

    const removeNewPhoto = (index: number) => {
      setNewPhotosForCategory(prev => prev.filter((_, i) => i !== index))
    }

    const uploadPhotosForCategory = async () => {
      if (newPhotosForCategory.length === 0) return
      
      try {
        // Upload files to get File objects with IDs
        const uploadedFiles = await uploadMultipleFiles({ files: newPhotosForCategory, fileType: 'VEHICLE_IMAGE' })
        
        // Create CheckInCheckOutImage objects with correct category tag
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const vehicleImages = uploadedFiles.map((file: any) => ({
          tag: category,
          file: {
            id: file.id,
            name: file.originalFileName,
            relativePath: file.relativePath
          }
        }))
        
        // Get existing images for other categories to preserve them
        const currentData = activePhase === 'CHECK_IN' 
          ? booking.checkInOutDocument?.checkInData?.hostData
          : booking.checkInOutDocument?.checkOutData?.hostData
        
        const existingImages = currentData?.vehicleImages || []
        
        // Filter out images of the same category and add new ones
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const otherCategoryImages = existingImages.filter((img: any) => img.tag !== category)
        const allImages = [...otherCategoryImages, ...vehicleImages]
        
        // Update check-in-out detail with new images
        await updateCheckInOutDetail(booking.id!, {
          type: activePhase === 'CHECK_IN' ? 'CHECK_IN' : 'CHECK_OUT',
          vehicleImages: allImages,
          odometerReading: currentData?.odometerReading || 0,
          fuelTankLevel: currentData?.fuelTankLevel || 0
        })
        
        // Reset after successful upload
        setNewPhotosForCategory([])
        
        // Refresh booking data
        window.location.reload() // Simple refresh for now
      } catch (error) {
        console.error('Failed to upload photos:', error)
      }
    }


    
    return (
      <div>
        {/* Hidden file inputs */}
        <input
          ref={fileInputRefs[refKey]}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileSelectForThisCategory}
          className="hidden"
          title={`Select ${title.toLowerCase()}`}
          aria-label={`Select ${title.toLowerCase()}`}
        />
        
        <input
          ref={cameraInputRefs[refKey]}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileSelectForThisCategory}
          className="hidden"
          title={`Take ${title.toLowerCase()} with camera`}
          aria-label={`Take ${title.toLowerCase()} with camera`}
        />

        <div className="space-y-4">
          <p className="text-sm text-gray-600">{description}</p>

          {/* Upload Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => cameraInputRefs[refKey].current?.click()}
              className="flex items-center justify-center space-x-2"
            >
              <ImageIcon className="h-4 w-4" />
              <span>Take Photo</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRefs[refKey].current?.click()}
              className="flex items-center justify-center space-x-2"
            >
              <Upload className="h-4 w-4" />
              <span>Upload Photos</span>
            </Button>
          </div>

          {/* New Photos Preview (Inline) */}
          {newPhotosForCategory.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h5 className="text-sm font-medium text-gray-700">
                  New Photos ({newPhotosForCategory.length})
                </h5>
                <Button
                  onClick={uploadPhotosForCategory}
                  size="sm"
                  className="text-xs"
                >
                  Upload {newPhotosForCategory.length} Photo{newPhotosForCategory.length > 1 ? 's' : ''}
                </Button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {newPhotosForCategory.map((file, index) => (
                  <div key={index} className="relative group">
                    <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden border-2 border-blue-200">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`New ${title.toLowerCase()} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button
                      onClick={() => removeNewPhoto(index)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                      title={`Remove ${file.name}`}
                      aria-label={`Remove ${file.name}`}
                    >
                      <XCircle className="h-3 w-3" />
                    </button>
                    <p className="text-xs text-gray-600 mt-1 truncate">{file.name}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Existing Photos (Inline) */}
          {images.length > 0 && (
            <div className="space-y-3">
              <h5 className="text-sm font-medium text-gray-700">
                Uploaded Photos ({images.length})
              </h5>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {images.map((image, index) => (
                  <div 
                    key={`${image.file.id}-${index}`} 
                    className="relative group cursor-pointer"
                    onClick={() => onViewImage(getFirstImageUrl([image.file]), `${title} - ${image.file.name}`)}
                   >
                    <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden border border-gray-300 hover:border-blue-400 transition-colors">
                                            {isValidImageUrl(getFirstImageUrl([image.file])) ? (
                        <img
                          src={getFirstImageUrl([image.file])}
                          alt={image.file.name}
                          className="w-full h-full object-cover min-h-full min-w-full"
                          onError={(e) => {
                            console.error('Image failed to load:', getFirstImageUrl([image.file]))
                            const target = e.target as HTMLImageElement
                            const parent = target.parentElement
                            if (parent) {
                              parent.innerHTML = `
                                <div class="w-full h-full flex flex-col items-center justify-center bg-gray-100">
                                  <svg class="h-6 w-6 text-gray-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                                  </svg>
                                  <span class="text-xs text-gray-500">Failed to load</span>
                                </div>
                              `
                            }
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100">
                          <ImageIcon className="h-6 w-6 text-gray-400 mb-1" />
                          <span className="text-xs text-gray-500">No image URL</span>
                        </div>
                      )}
                      {/* View overlay */}
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center pointer-events-none">
                        <div className="bg-black bg-opacity-50 rounded-full p-2">
                          <Eye className="h-5 w-5 text-white" />
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 mt-1 truncate">{image.file.name}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {images.length === 0 && newPhotosForCategory.length === 0 && (
            <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
              <ImageIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No {title.toLowerCase()} uploaded yet</p>
              <p className="text-xs text-gray-400 mt-1">Use the buttons above to add photos</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Photo Upload Sections - Accordion Layout */}
      <AccordionWithChevron 
        type="multiple" 
        defaultValue={exteriorImages.length === 0 ? ['exterior'] : []}
        className="w-full space-y-4"
      >
        <AccordionWithChevronItem value="exterior">
          <AccordionWithChevronTrigger>
            <div className="flex items-center space-x-3">
              <Car className="h-5 w-5 text-gray-500" />
              <span className="text-lg font-bold text-gray-800">Exterior Photos</span>
              {(exteriorImages.length > 0) && (
                <Badge variant="secondary">
                  {exteriorImages.length} photo{exteriorImages.length !== 1 ? 's' : ''}
                </Badge>
              )}
            </div>
          </AccordionWithChevronTrigger>
          <AccordionWithChevronContent className="max-h-96 overflow-y-auto">
            <PhotoUploadSection
              title="Exterior Photos"
              category="EXTERIOR_IMAGE"
              images={exteriorImages}
              description="Vehicle exterior condition, damage, scratches, dents"
              onViewImage={onViewImage}
              uploadMultipleFiles={uploadMultipleFiles}
              updateCheckInOutDetail={updateCheckInOutDetail}
              activePhase={activePhase}
              booking={booking}
            />
          </AccordionWithChevronContent>
        </AccordionWithChevronItem>

        <AccordionWithChevronItem value="interior">
          <AccordionWithChevronTrigger>
            <div className="flex items-center space-x-3">
              <User className="h-5 w-5 text-gray-500" />
              <span className="text-lg font-bold text-gray-800">Interior Photos</span>
              {(interiorImages.length > 0) && (
                <Badge variant="secondary">
                  {interiorImages.length} photo{interiorImages.length !== 1 ? 's' : ''}
                </Badge>
              )}
            </div>
          </AccordionWithChevronTrigger>
          <AccordionWithChevronContent className="max-h-96 overflow-y-auto">
            <PhotoUploadSection
              title="Interior Photos"
              category="INTERIOR_IMAGE"
              images={interiorImages}
              description="Interior condition, seats, dashboard, cleanliness"
              onViewImage={onViewImage}
              uploadMultipleFiles={uploadMultipleFiles}
              updateCheckInOutDetail={updateCheckInOutDetail}
              activePhase={activePhase}
              booking={booking}
            />
          </AccordionWithChevronContent>
        </AccordionWithChevronItem>

        <AccordionWithChevronItem value="additional">
          <AccordionWithChevronTrigger>
            <div className="flex items-center space-x-3">
              <Plus className="h-5 w-5 text-gray-500" />
              <span className="text-lg font-bold text-gray-800">Additional Photos</span>
              {(otherImages.length > 0) && (
                <Badge variant="secondary">
                  {otherImages.length} photo{otherImages.length !== 1 ? 's' : ''}
                </Badge>
              )}
            </div>
          </AccordionWithChevronTrigger>
          <AccordionWithChevronContent className="max-h-96 overflow-y-auto">
            <PhotoUploadSection
              title="Additional Photos"
              category="OTHER_IMAGE"
              images={otherImages}
              description="Any other relevant photos (optional)"
              onViewImage={onViewImage}
              uploadMultipleFiles={uploadMultipleFiles}
              updateCheckInOutDetail={updateCheckInOutDetail}
              activePhase={activePhase}
              booking={booking}
            />
          </AccordionWithChevronContent>
        </AccordionWithChevronItem>
      </AccordionWithChevron>

      {/* New Images Preview (if any pending uploads) */}
      {newImages.length > 0 && (
        <div className="bg-blue-50 rounded-lg p-6">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Ready to Upload ({newImages.length})</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            {newImages.map((file, index) => (
              <div key={index} className="relative">
                <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
                  <img
                    src={URL.createObjectURL(file)}
                    alt={`New upload ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <button
                  onClick={() => onRemoveNewImage(index)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                  title={`Remove ${file.name}`}
                  aria-label={`Remove ${file.name}`}
                >
                  <XCircle className="h-4 w-4" />
                </button>
                <p className="text-xs text-gray-600 mt-1 truncate">{file.name}</p>
              </div>
            ))}
          </div>
          <Button
            onClick={onUploadImages}
            disabled={uploadingImages}
            className="w-full"
          >
            {uploadingImages ? 'Uploading...' : `Upload ${newImages.length} Photo${newImages.length > 1 ? 's' : ''}`}
          </Button>
        </div>
      )}

      {/* Vehicle Condition Inputs */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h4 className="text-lg font-medium text-gray-900 mb-4">Vehicle Condition Data</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Odometer Reading (miles)
            </label>
            <input
              type="number"
              value={odometerReading}
              onChange={(e) => setOdometerReading(e.target.value)}
              placeholder="Enter current mileage"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {data?.odometerReading && (
              <p className="text-xs text-gray-500 mt-1">
                Previous: {data.odometerReading.toLocaleString()} miles
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fuel Level
            </label>
            <select
              value={fuelLevel}
              onChange={(e) => setFuelLevel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              title="Select fuel level"
              aria-label="Select fuel level"
            >
              <option value="">Select fuel level</option>
              <option value="1">Full (100%)</option>
              <option value="0.75">3/4 Full (75%)</option>
              <option value="0.5">Half Full (50%)</option>
              <option value="0.25">1/4 Full (25%)</option>
              <option value="0">Empty (0%)</option>
            </select>
            {data?.fuelTankLevel && (
              <p className="text-xs text-gray-500 mt-1">
                Previous: {Math.round(data.fuelTankLevel * 100)}%
              </p>
            )}
          </div>
        </div>

        <Button
          onClick={onSubmitData}
          disabled={!odometerReading || !fuelLevel}
          className="mt-4"
        >
          Save Vehicle Data
        </Button>
      </div>

      {/* Existing Photos */}
      {exteriorImages.length > 0 && (
        <PhotoSection title="Exterior Photos" images={exteriorImages} />
      )}

      {interiorImages.length > 0 && (
        <PhotoSection title="Interior Photos" images={interiorImages} />
      )}

      {otherImages.length > 0 && (
        <PhotoSection title="Additional Photos" images={otherImages} />
      )}

      {/* Empty State */}
      {!data?.vehicleImages?.length && (
        <div className="text-center py-12">
          <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No {phase.toLowerCase()} photos yet</h3>
          <p className="text-gray-500">Upload photos using the controls above.</p>
        </div>
      )}
    </div>
  )
}

// Photo Section Component
function PhotoSection({ title, images }: { title: string, images: CheckInCheckOutImage[] }) {
  return (
    <div>
      <h4 className="text-lg font-medium text-gray-900 mb-4">{title}</h4>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {images.map((image, index) => (
          <div key={`${image.file.id}-${index}`} className="border rounded-lg p-2 bg-gray-50">
            <div className="aspect-square bg-gray-200 rounded flex items-center justify-center mb-2 overflow-hidden">
              {isValidImageUrl(getFirstImageUrl([image.file])) ? (
                <img
                  src={getFirstImageUrl([image.file])}
                  alt={image.file.name}
                  className="w-full h-full object-cover min-h-full min-w-full"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement
                    const parent = target.parentElement
                    if (parent) {
                      parent.innerHTML = `
                        <div class="w-full h-full flex items-center justify-center bg-gray-100">
                          <svg class="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                          </svg>
                        </div>
                      `
                    }
                  }}
                />
              ) : (
                <ImageIcon className="h-8 w-8 text-gray-400" />
              )}
            </div>
            <p className="text-xs text-gray-600 text-center truncate">
              {image.file.name}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}


export default function BookingDetailPage() {
  const params = useParams()
  const router = useRouter()
  const bookingId = params.bookingId as string
  const [activeTab, setActiveTab] = useState('overview')
  const [showMessageModal, setShowMessageModal] = useState(false)
  const [showEditTripModal, setShowEditTripModal] = useState(false)
  const [showNotesModal, setShowNotesModal] = useState(false)
  const [showAllNotesModal, setShowAllNotesModal] = useState(false)
  const [noteText, setNoteText] = useState('')
  const [isSavingNote, setIsSavingNote] = useState(false)
  const [noteError, setNoteError] = useState('')
  const [imageViewer, setImageViewer] = useState<{ isOpen: boolean; imageUrl: string; title: string }>({
    isOpen: false,
    imageUrl: '',
    title: ''
  })
  
  const [documentNotes, setDocumentNotes] = useState<Record<DocumentSection, string>>({
    [DOCUMENT_SECTION.DRIVER_LICENSE]: '',
    [DOCUMENT_SECTION.INSURANCE]: ''
  })

  type VerifiableDocumentType = typeof DOCUMENT_TYPE.DRIVER_LICENSE | typeof DOCUMENT_TYPE.INSURANCE_CARD;

  const { 
    useBookingById, 
    verifyDocuments,
    addNotes,
    isVerifyingDocuments,
    isAddingNotes
  } = useBooking()
  const { data: booking, isLoading, error } = useBookingById(bookingId)
  const queryClient = useQueryClient()


  const revalidateBooking = () => {
    queryClient.invalidateQueries({ queryKey: ['booking', bookingId] })
  }

  const copyBookingId = () => {
    navigator.clipboard.writeText(bookingId)
  }



  const getDocumentStatusIcon = (status: DocumentStatus) => {
    const color = DOCUMENT_STATUS_COLORS[status]?.icon || 'text-gray-400'
    const Icon = status === 'APPROVED' ? CheckCircle : status === 'PENDING' ? Clock : status === 'REJECTED' ? XCircle : FileIcon;
    return <Icon className={`h-4 w-4 ${color}`} />
  }

  const getPhotoStatusBadge = (hasImages: boolean) => {
    const baseClasses = "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
    if (hasImages) {
        return <span className={`${baseClasses} bg-green-100 text-green-800`}>Complete</span>
    } else {
        return <span className={`${baseClasses} bg-gray-100 text-gray-800`}>Not Started</span>
    }
  }

  const handleViewImage = (imageUrl: string, title: string) => {
    setImageViewer({
      isOpen: true,
      imageUrl,
      title
    })
  }

  const closeImageViewer = () => {
    setImageViewer({
      isOpen: false,
      imageUrl: '',
      title: ''
    })
  }

  const handleApprove = async (documentType: VerifiableDocumentType) => {
    try {
      await verifyDocuments(bookingId, {
        document: documentType,
        status: DOCUMENT_STATUS.APPROVED
      })
      revalidateBooking() // Re-fetch booking data to update UI
    } catch (error) {
      console.error('Failed to approve document:', error)
      // Optionally, show an error toast to the user
    }
  }

  const handleRequestReupload = async (documentType: VerifiableDocumentType, section: DocumentSection) => {
    const note = documentNotes[section]
    if (!note) {
      // Maybe show a toast/alert that a note is required
      console.warn('Re-upload requested without a note.')
      return
    }
    
    try {
      await verifyDocuments(bookingId, {
        document: documentType,
        status: DOCUMENT_STATUS.REJECTED,
        rejectionReason: note
      })
      setDocumentNotes(prev => ({ ...prev, [section]: '' }))
      revalidateBooking() // Re-fetch booking data to update UI
    } catch (error) {
      console.error('Failed to request re-upload:', error)
      // Optionally, show an error toast to the user
    }
  }
  
  const updateDocumentNote = (sectionId: DocumentSection, note: string) => {
    setDocumentNotes(prev => ({ ...prev, [sectionId]: note }))
  }

  const handleSaveNote = async () => {
    if (!noteText.trim()) {
      setNoteError('Please enter a note before saving.')
      return
    }

    setIsSavingNote(true)
    setNoteError('')
    
    try {
      await addNotes(bookingId, {
        note: noteText.trim()
      })
      
      // Success - close modal and reset
      setShowNotesModal(false)
      setNoteText('')
      
    } catch (error) {
      setNoteError('Failed to save note. Please try again.')
      console.error('Failed to save note:', error)
    } finally {
      setIsSavingNote(false)
    }
  }

  const handleCloseNotesModal = () => {
    setShowNotesModal(false)
    setNoteText('')
    setNoteError('')
  }


  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="h-48 bg-gray-200 rounded"></div>
              <div className="h-48 bg-gray-200 rounded"></div>
              <div className="h-48 bg-gray-200 rounded"></div>
            </div>
            <div className="space-y-6">
              <div className="h-48 bg-gray-200 rounded"></div>
              <div className="h-48 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Booking Not Found</h2>
          <p className="text-gray-600 mb-6">The booking you're looking for doesn't exist or you don't have permission to view it.</p>
          <Button onClick={() => window.history.back()}>
            Back to Bookings
          </Button>
        </div>
      </div>
    )
  }

  const duration = calculateDurationDays(booking.durationInfo?.startDate || '', booking.durationInfo?.endDate || '')

  const dlStatus = booking.bookingDocument?.drivingLicenseDetails?.status || DOCUMENT_STATUS.NOT_UPLOADED
  const insuranceStatus = booking.bookingDocument?.insuranceDetails?.status || DOCUMENT_STATUS.NOT_UPLOADED

  return (
    <div className="px-6 py-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <button 
          onClick={() => router.back()}
          className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Booking Details</h1>
      </div>

      {/* Live Trip Status Ribbon - Show for active bookings */}
      {booking.status === BOOKING_STATUS.CONFIRMED && (
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-lg mb-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Timer className="h-5 w-5" />
              <span className="font-semibold">Trip Status: Active</span>
            </div>
            <div className="text-sm opacity-90">Booking is confirmed</div>
          </div>
        </div>
      )}

      {/* Compact Horizontal Trip Summary Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-200">
            
            {/* Left Column: Vehicle Info */}
            <div className="space-y-3 pb-6 md:pb-0 md:pr-6">
              <div className="h-40 rounded-lg bg-gray-100">
                 {(() => {
                  const imageUrl = getFirstImageUrl(booking.vehicle?.images || [])
                  return isValidImageUrl(imageUrl) ? (
                    <img 
                      src={imageUrl} 
                      alt={`${booking.vehicle?.make || ''} ${booking.vehicle?.model || ''}`}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
                      <Car className="h-10 w-10 text-gray-400" />
              </div>
                  )
                })()}
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-gray-800 leading-tight">
                  {booking.vehicle?.modelYear} {toTitleCase(booking.vehicle?.make || '')} {toTitleCase(booking.vehicle?.model || '')}
                </h2>
                <p className="text-sm text-gray-500">Plate: {booking.vehicle?.licensePlateNumber}</p>
                <div className="flex items-center space-x-2 pt-1">
                  <span className="text-sm text-gray-500 font-mono">Booking #{booking.id}</span>
                <button 
                    onClick={copyBookingId}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                    title="Copy booking ID"
                >
                    <Copy className="h-3.5 w-3.5" />
                </button>
                </div>
              </div>
            </div>

            {/* Middle Column: Trip Details */}
            <div className="space-y-4 py-6 md:py-0 md:px-6">
              <div className="flex items-start space-x-3">
                <Calendar className="h-5 w-5 text-gray-500 mt-1" />
            <div>
                  <p className="font-medium text-gray-800">
                     {formatEpochSeconds(booking.durationInfo?.startDate || '', 'MMM dd, yyyy')} – {formatEpochSeconds(booking.durationInfo?.endDate || '', 'MMM dd, yyyy')}
                  </p>
                  <p className="text-sm text-gray-500">({duration} Days)</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-gray-500 mt-1" />
                <div>
                  <p className="text-sm text-gray-800">
                    <span className="font-medium">Pickup:</span> {booking.pickupLocation?.city || 'N/A'}
                  </p>
                  <p className="text-sm text-gray-800">
                    <span className="font-medium">Dropoff:</span> {booking.dropoffLocation?.city || 'N/A'}
                  </p>
                </div>
              </div>

              <div className="pt-1">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setShowEditTripModal(true)} 
                  className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold border-blue-200"
                >
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edit Trip Details
                </Button>
              </div>
            </div>

            {/* Right Column: Renter Info */}
            <div className="space-y-3 pt-6 md:pt-0 md:pl-6">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900">{booking.renter?.name || 'Renter Name'}</h3>
                  <p className="text-sm text-gray-600 truncate">{booking.renter?.email || 'renter@email.com'}</p>
                   <a href={`tel:${booking.renter?.phone}`} className="text-sm text-blue-600 hover:underline">{booking.renter?.phone || '+1 (555) 123-4567'}</a>
                  </div>
                  </div>
              <div className="text-xs text-gray-500 space-y-1 pl-14">
                 <p>{booking.renter?.joinedAt ? `Joined ${formatEpochSeconds(booking.renter?.joinedAt, 'MMM dd, yyyy')}` : 'Joined Dec 2023'}</p>
                 {/* <p>12 trips • Trust Score: 87</p> */}
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <Button onClick={() => setShowMessageModal(true)} size="sm">
                  <MessageSquare className="h-4 w-4 mr-2"/>
                  Message Renter
                </Button>
                 <Button variant="outline" size="sm" onClick={() => setShowNotesModal(true)}>
                   Add Notes
                </Button>
          </div>
              </div>

          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="mb-6">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'documents', label: 'Documents', count: booking.bookingDocument ? 2 : 0 },
            { id: 'photos', label: 'Photos', count: booking.checkInOutDocument?.checkInData?.renterData?.vehicleImages?.length || 0 },
            { id: 'messages', label: 'Messages' },
            { id: 'earnings', label: 'Earnings' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span className="ml-2 bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - Contextual/Risk Data */}
            <div className="space-y-6">
              
              {/* Document Status */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Document Status</h3>
                  <button 
                    onClick={() => setActiveTab('documents')}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    View All →
                  </button>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getDocumentStatusIcon(dlStatus)}
                      <span className="text-sm font-medium text-gray-900">Driver's License</span>
                    </div>
                    <span className="text-sm text-gray-600 capitalize">
                      {DOCUMENT_STATUS_LABELS[dlStatus]}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getDocumentStatusIcon(insuranceStatus)}
                      <span className="text-sm font-medium text-gray-900">Insurance</span>
                    </div>
                    <span className="text-sm text-gray-600 capitalize">
                      {DOCUMENT_STATUS_LABELS[insuranceStatus]}
                    </span>
                  </div>
                </div>
              </div>

              {/* Photo Summary */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Photo Summary</h3>
                  <button 
                    onClick={() => setActiveTab('photos')}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    View Photos →
                  </button>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">Vehicle Images</span>
                    {getPhotoStatusBadge(Boolean(booking.checkInOutDocument?.checkInData?.renterData?.vehicleImages?.length))}
                  </div>
                </div>
              </div>

              

            </div>

            {/* Right Column - Trip & Earnings Insights */}
            <div className="space-y-6">
              
              {/* Earnings Summary */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Earnings Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Earnings</span>
                    <span className="font-bold text-lg text-green-600">{formatCentsToDollars(booking.priceBreakup?.totalPriceInCents || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Days</span>
                    <span className="font-semibold text-gray-900">{duration}</span>
                  </div>
                </div>
              </div>

              {/* Notes Section */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <FileIcon className="h-5 w-5 text-gray-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Notes</h3>
                  </div>
                  <button 
                    onClick={() => setShowAllNotesModal(true)}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    View All Notes →
                  </button>
                </div>
                
                <div className="space-y-3">
                  {booking.bookingNotes && booking.bookingNotes.length > 0 ? (
                    <>
                      {booking.bookingNotes.slice(0, 2).map((note, index) => (
                        <div key={index} className="bg-gray-50 rounded-lg p-3">
                          <p className="text-sm text-gray-800">{note.note}</p>
                          <div className="flex items-center space-x-2 mt-2">
                            <span className="text-xs text-gray-500">
                              {note.createdAt ? formatEpochSeconds(note.createdAt) : 'Unknown date'}
                            </span>
                            {note.createdBy && (
                              <>
                                <span className="text-xs text-gray-400">•</span>
                                <span className="text-xs text-gray-500">by {note.createdBy}</span>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                      {booking.bookingNotes.length > 2 && (
                        <div className="text-center">
                          <button 
                            onClick={() => setShowAllNotesModal(true)}
                            className="text-sm text-blue-600 hover:text-blue-700"
                          >
                            +{booking.bookingNotes.length - 2} more notes
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-6">
                      <FileIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">No notes added yet</p>
                      <button 
                        onClick={() => setShowNotesModal(true)}
                        className="text-sm text-blue-600 hover:text-blue-700 mt-1"
                      >
                        Add the first note
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Booking Activity Log */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Activity className="h-5 w-5 text-gray-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Booking Activity</h3>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">Booking Created</div>
                      <div className="text-xs text-gray-500">{formatEpochSeconds(booking.createdAt || '')}</div>
                    </div>
                  </div>
                  {booking.bookingDocument?.insuranceDetails?.status === 'APPROVED' && (
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">Insurance Verified</div>
                        <div className="text-xs text-gray-500">Documents approved</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {activeTab === 'documents' && (
        <div className="space-y-4 font-roboto">
           <AccordionWithChevron type="multiple" defaultValue={[DOCUMENT_SECTION.DRIVER_LICENSE, DOCUMENT_SECTION.INSURANCE]} className="w-full space-y-4">
            {/* Driver's License Section */}
            <AccordionWithChevronItem value={DOCUMENT_SECTION.DRIVER_LICENSE}>
              <AccordionWithChevronTrigger>
                <div className="flex items-center space-x-3">
                  {getDocumentStatusIcon(dlStatus)}
                  <span className="text-lg font-bold text-gray-800">Driver's License</span>
                  <Badge variant={dlStatus === 'APPROVED' ? 'default' : dlStatus === 'PENDING' ? 'secondary' : 'destructive'}>
                    {DOCUMENT_STATUS_LABELS[dlStatus]}
                  </Badge>
            </div>
              </AccordionWithChevronTrigger>
              <AccordionWithChevronContent>
                <div className="pt-4">
                  {/* Document Display */}
                  <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded p-4 mb-6">
                    <div className="flex items-center space-x-4">
                       <div className="w-16 h-12 bg-gray-100 rounded flex items-center justify-center">
                        {(() => {
                          const driverLicenseFile = booking.bookingDocument?.drivingLicenseDetails?.file
                          const imageUrl = driverLicenseFile?.relativePath ? getFirstImageUrl([driverLicenseFile]) : ''
                          return isValidImageUrl(imageUrl) ? (
                            <img 
                              src={imageUrl} 
                              alt="Driver License Front"
                              className="w-full h-full object-cover rounded"
                            />
                          ) : (
                             <FileIcon className="h-6 w-6 text-gray-400" />
                          )
                        })()}
          </div>
                <div className="flex items-center space-x-3">
                        <FileIcon className="h-5 w-5 text-blue-600" />
                  <div>
                          <div className="text-sm font-normal text-gray-800">Driver's License</div>
                          <div className="text-xs text-gray-500 flex items-center space-x-1">
                            <Calendar className="h-3 w-3" />
                            <span>Uploaded {booking.bookingDocument?.drivingLicenseDetails?.updatedAt ? 
                              formatEpochSeconds(booking.bookingDocument.drivingLicenseDetails.updatedAt) : 
                              'N/A'
                            }</span>
                  </div>
                </div>
                </div>
                </div>
                     <Button variant="outline" size="sm" onClick={() => {
                        const imageUrl = getFirstImageUrl(booking.bookingDocument?.drivingLicenseDetails?.file ? [booking.bookingDocument.drivingLicenseDetails.file] : [])
                        if(isValidImageUrl(imageUrl)) handleViewImage(imageUrl, 'Driver License')
                      }}>
                       View Fullscreen
                     </Button>
            </div>

                  {/* Action Buttons for Pending/Rejected State */}
                  {dlStatus !== DOCUMENT_STATUS.APPROVED && (
                    <div className="flex justify-end items-center gap-4">
                      <input
                        type="text"
                        placeholder="Enter note to renter for re-upload..."
                        value={documentNotes.driverLicense}
                        onChange={(e) => updateDocumentNote('driverLicense', e.target.value)}
                        className="flex-1 border border-gray-200 rounded px-3 py-2 text-sm text-gray-800 max-w-sm"
                      />
                      <Button
                        onClick={() => handleRequestReupload(DOCUMENT_TYPE.DRIVER_LICENSE, DOCUMENT_SECTION.DRIVER_LICENSE)}
                        disabled={isVerifyingDocuments || isAddingNotes || !documentNotes.driverLicense}
                        variant="destructive"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {isAddingNotes ? 'Requesting...' : 'Request Re-upload'}
                      </Button>
                      <Button
                        onClick={() => handleApprove(DOCUMENT_TYPE.DRIVER_LICENSE)}
                        disabled={isVerifyingDocuments || isAddingNotes}
                        variant="default"
                      >
                        <Check className="h-4 w-4 mr-2" />
                        {isVerifyingDocuments ? 'Approving...' : 'Approve'}
                      </Button>
                </div>
                  )}
              </div>
              </AccordionWithChevronContent>
            </AccordionWithChevronItem>

            {/* Insurance Section */}
            <AccordionWithChevronItem value={DOCUMENT_SECTION.INSURANCE}>
               <AccordionWithChevronTrigger>
                <div className="flex items-center space-x-3">
                  {getDocumentStatusIcon(insuranceStatus)}
                  <span className="text-lg font-bold text-gray-800">Insurance</span>
                   <Badge variant={insuranceStatus === 'APPROVED' ? 'default' : insuranceStatus === 'PENDING' ? 'secondary' : 'destructive'}>
                    {DOCUMENT_STATUS_LABELS[insuranceStatus]}
                  </Badge>
                  </div>
              </AccordionWithChevronTrigger>
              <AccordionWithChevronContent>
                 <div className="pt-4">
                  <div className="space-y-3 mb-6">
                    {/* Insurance ID Card */}
                    <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded p-4">
                       <div className="flex items-center space-x-4">
                         <div className="w-16 h-12 bg-gray-200 rounded overflow-hidden flex-shrink-0 relative group cursor-pointer"
                           onClick={() => {
                             const imageUrl = booking.bookingDocument?.insuranceDetails?.insuranceCard?.relativePath ? 
                               getFirstImageUrl([booking.bookingDocument.insuranceDetails.insuranceCard]) : ''
                             if (isValidImageUrl(imageUrl)) {
                               handleViewImage(imageUrl, 'Insurance ID Card')
                             }
                           }}>
                        {(() => {
                          const insuranceCardFile = booking.bookingDocument?.insuranceDetails?.insuranceCard
                          const imageUrl = insuranceCardFile?.relativePath ? getFirstImageUrl([insuranceCardFile]) : ''
                          return isValidImageUrl(imageUrl) ? (
                            <>
                              <img 
                                src={imageUrl} 
                                alt="Insurance ID Card"
                                className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                              />
                              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center">
                                <ZoomIn className="h-4 w-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                            </>
                          ) : (
                            <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                              <FileIcon className="h-4 w-4 text-gray-400" />
                </div>
                          )
                        })()}
                </div>
                      <div className="flex items-center space-x-3">
                        <FileIcon className="h-5 w-5 text-blue-600" />
                <div>
                          <div className="text-sm font-normal text-gray-800">Insurance ID Card</div>
                          <div className="text-xs text-gray-500 flex items-center space-x-1">
                            <Calendar className="h-3 w-3" />
                            <span>Uploaded {booking.bookingDocument?.insuranceDetails?.updatedAt ? 
                              formatEpochSeconds(booking.bookingDocument.insuranceDetails.updatedAt) : 
                              'N/A'
                            }</span>
                </div>
              </div>
            </div>
                  </div>
                     <Button variant="outline" size="sm" onClick={() => {
                        const imageUrl = getFirstImageUrl(booking.bookingDocument?.insuranceDetails?.insuranceCard ? [booking.bookingDocument.insuranceDetails.insuranceCard] : [])
                        if(isValidImageUrl(imageUrl)) handleViewImage(imageUrl, 'Insurance ID Card')
                      }}>
                       View Fullscreen
                     </Button>
                </div>

                    {/* Declaration Page */}
                    <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded p-4">
                       <div className="flex items-center space-x-4">
                         <div className="w-16 h-12 bg-gray-200 rounded overflow-hidden flex-shrink-0 relative group cursor-pointer"
                           onClick={() => {
                             const imageUrl = booking.bookingDocument?.insuranceDetails?.insuranceDocument?.relativePath ? 
                               getFirstImageUrl([booking.bookingDocument.insuranceDetails.insuranceDocument]) : ''
                             if (isValidImageUrl(imageUrl)) {
                               handleViewImage(imageUrl, 'Declaration Page')
                             }
                           }}>
                        {(() => {
                          const insuranceDocFile = booking.bookingDocument?.insuranceDetails?.insuranceDocument
                          const imageUrl = insuranceDocFile?.relativePath ? getFirstImageUrl([insuranceDocFile]) : ''
                          return isValidImageUrl(imageUrl) ? (
                            <>
                              <img 
                                src={imageUrl} 
                                alt="Declaration Page"
                                className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                              />
                              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center">
                                <ZoomIn className="h-4 w-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                            </>
                          ) : (
                            <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                              <FileIcon className="h-4 w-4 text-gray-400" />
                </div>
                          )
                        })()}
              </div>
                <div className="flex items-center space-x-3">
                        <FileIcon className="h-5 w-5 text-purple-600" />
                  <div>
                          <div className="text-sm font-normal text-gray-800">Declaration Page</div>
                          <div className="text-xs text-gray-500 flex items-center space-x-1">
                            <Calendar className="h-3 w-3" />
                            <span>Uploaded {booking.bookingDocument?.insuranceDetails?.updatedAt ? 
                              formatEpochSeconds(booking.bookingDocument.insuranceDetails.updatedAt) : 
                              'N/A'
                            }</span>
                  </div>
                </div>
                </div>
                </div>
                     <Button variant="outline" size="sm" onClick={() => {
                        const imageUrl = getFirstImageUrl(booking.bookingDocument?.insuranceDetails?.insuranceDocument ? [booking.bookingDocument.insuranceDetails.insuranceDocument] : [])
                        if(isValidImageUrl(imageUrl)) handleViewImage(imageUrl, 'Declaration Page')
                      }}>
                       View Fullscreen
                     </Button>
              </div>
            </div>

                  {/* Action Buttons for Reviewing State */}
                  {insuranceStatus !== DOCUMENT_STATUS.APPROVED && (
                    <div className="flex justify-end items-center gap-4">
                      <input
                        type="text"
                        placeholder="Enter note for insurance re-upload..."
                        value={documentNotes.insurance}
                        onChange={(e) => updateDocumentNote('insurance', e.target.value)}
                        className="flex-1 border border-gray-200 rounded px-3 py-2 text-sm text-gray-800 max-w-sm"
                      />
                      <Button
                        onClick={() => handleRequestReupload(DOCUMENT_TYPE.INSURANCE_CARD, DOCUMENT_SECTION.INSURANCE)}
                        disabled={isVerifyingDocuments || isAddingNotes || !documentNotes.insurance}
                        variant="destructive"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {isAddingNotes ? 'Requesting...' : 'Request Re-upload'}
                      </Button>
                      <Button
                        onClick={() => handleApprove(DOCUMENT_TYPE.INSURANCE_CARD)}
                        disabled={isVerifyingDocuments || isAddingNotes}
                        variant="default"
                      >
                        <Check className="h-4 w-4 mr-2" />
                        {isVerifyingDocuments ? 'Approving...' : 'Approve All'}
                      </Button>
          </div>
                  )}
                </div>
              </AccordionWithChevronContent>
            </AccordionWithChevronItem>
          </AccordionWithChevron>
        </div>
      )}

      {activeTab === 'photos' && (
        <PhotosTab booking={booking} onViewImage={handleViewImage} />
      )}

      {activeTab === 'messages' && (
        <div className="max-w-6xl mx-auto">
          <ChatTab bookingId={bookingId} />
        </div>
      )}

      {activeTab === 'earnings' && (
        <InvoiceCard 
          priceBreakup={booking.priceBreakup!} 
          perDayRange={booking.perDayRange}
          duration={duration}
        />
      )}

      {/* Message Modal */}
      {showMessageModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Message Renter</h3>
              <textarea
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Type your message to the renter..."
              />
              <div className="flex space-x-3 mt-4">
                <button className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-700 transition-colors">
                  Send Message
                </button>
                <button 
                  onClick={() => setShowMessageModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Trip Modal */}
      {showEditTripModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">Edit Trip Details</h3>
                <button 
                  onClick={() => setShowEditTripModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                  aria-label="Close modal"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Trip Dates & Times */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                    <input
                      type="date"
                      defaultValue={new Date(Number(booking.durationInfo?.startDate || 0) * 1000).toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      aria-label="Start date"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                    <input
                      type="date"
                      defaultValue={new Date(Number(booking.durationInfo?.endDate || 0) * 1000).toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      aria-label="End date"
                    />
                  </div>
                </div>

                {/* Pricing Adjustments */}
                <div className="border-t border-gray-200 pt-6">
                  <h4 className="text-lg font-medium text-gray-900 mb-4">Pricing Adjustments</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Base Rate</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                        <input
                          type="number"
                          defaultValue={booking.perDayRange}
                          className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          aria-label="Base rate per day"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Special Instructions */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Special Instructions</label>
                  <textarea
                    rows={3}
                    placeholder="Add any special instructions for this trip..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    aria-label="Special instructions"
                  />
                </div>

                {/* Action Buttons */}
                <div className="border-t border-gray-200 pt-6">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button className="flex-1 bg-blue-600 text-white px-4 py-2.5 rounded-md font-medium hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2">
                      <Settings className="h-4 w-4" />
                      <span>Save Changes</span>
                    </button>
                    <button 
                      onClick={() => setShowEditTripModal(false)}
                      className="flex-1 border border-gray-300 text-gray-700 px-4 py-2.5 rounded-md font-medium hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
      </div>

                  {/* Danger Zone */}
      {(booking.status === 'CONFIRMED' || booking.status === 'PENDING') && (
                    <div className="mt-6 pt-6 border-t border-red-200">
                      <h5 className="text-sm font-medium text-red-800 mb-3">Danger Zone</h5>
                      <button className="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700 transition-colors flex items-center space-x-2">
                        <Trash2 className="h-4 w-4" />
                        <span>Cancel Trip</span>
                      </button>
                      <p className="text-xs text-red-600 mt-2">This action cannot be undone. The renter will be notified immediately.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Notes Modal */}
      <ResponsiveModal open={showNotesModal} onOpenChange={setShowNotesModal}>
        <ResponsiveModalContent className="max-w-md">
          <ResponsiveModalHeader>
            <ResponsiveModalTitle>Add Note</ResponsiveModalTitle>
          </ResponsiveModalHeader>
          
          <div className="space-y-4 py-4">
            <Textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Enter your note about this booking..."
              rows={6}
              disabled={isSavingNote || isAddingNotes}
              className="resize-none"
            />
            
            {noteError && (
              <p className="text-sm text-red-600">{noteError}</p>
            )}
          </div>
          
          <ResponsiveModalFooter className="gap-3">
            <Button
              variant="outline"
              onClick={handleCloseNotesModal}
              disabled={isSavingNote || isAddingNotes}
              className="flex-1 sm:flex-none"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveNote}
              disabled={isSavingNote || isAddingNotes || !noteText.trim()}
              className="flex-1 sm:flex-none"
            >
              {(isSavingNote || isAddingNotes) ? 'Saving...' : 'Save Note'}
            </Button>
          </ResponsiveModalFooter>
        </ResponsiveModalContent>
      </ResponsiveModal>

      {/* View All Notes Modal */}
      <ResponsiveModal open={showAllNotesModal} onOpenChange={setShowAllNotesModal}>
        <ResponsiveModalContent className="max-w-2xl max-h-[80vh]">
          <ResponsiveModalHeader>
            <ResponsiveModalTitle>All Notes</ResponsiveModalTitle>
          </ResponsiveModalHeader>
          
          <div className="py-4 max-h-96 overflow-y-auto">
            {booking.bookingNotes && booking.bookingNotes.length > 0 ? (
              <div className="space-y-4">
                {booking.bookingNotes.map((note, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-800 leading-relaxed">{note.note}</p>
                    <div className="flex items-center space-x-2 mt-3 pt-3 border-t border-gray-200">
                      <span className="text-xs text-gray-500">
                        {note.createdAt ? formatEpochSeconds(note.createdAt) : 'Unknown date'}
                      </span>
                      {note.createdBy && (
                        <>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-gray-500">by {note.createdBy}</span>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <FileIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No notes yet</h3>
                <p className="text-gray-500 mb-4">Notes about this booking will appear here.</p>
                <Button
                  onClick={() => {
                    setShowAllNotesModal(false)
                    setShowNotesModal(true)
                  }}
                  variant="outline"
                >
                  Add First Note
                </Button>
              </div>
            )}
          </div>
          
          <ResponsiveModalFooter>
            <Button
              variant="outline"
              onClick={() => setShowAllNotesModal(false)}
              className="flex-1 sm:flex-none"
            >
              Close
            </Button>
            <Button
              onClick={() => {
                setShowAllNotesModal(false)
                setShowNotesModal(true)
              }}
              className="flex-1 sm:flex-none"
            >
              Add New Note
            </Button>
          </ResponsiveModalFooter>
        </ResponsiveModalContent>
      </ResponsiveModal>

      {/* Image Viewer Modal */}
      {imageViewer.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="relative max-w-4xl max-h-full">
            <button
              onClick={closeImageViewer}
              className="absolute -top-10 right-0 text-white hover:text-gray-300 transition-colors"
              aria-label="Close image viewer"
            >
              <XCircle className="h-8 w-8" />
            </button>
            <div className="bg-white rounded-lg shadow-xl overflow-hidden">
              <div className="p-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">{imageViewer.title}</h3>
              </div>
              <div className="p-4 max-h-[80vh] overflow-auto">
                <img
                  src={imageViewer.imageUrl}
                  alt={imageViewer.title}
                  className="max-w-full h-auto rounded"
                />
              </div>
              <div className="p-4 border-t border-gray-200 flex justify-end">
                <button
                  onClick={closeImageViewer}
                  className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 