'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { toast } from 'sonner'
import { 
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from '@/components/ui/accordion'
import { 
  ImageIcon, 
  Check, 
  AlertCircle,
  Loader2
} from 'lucide-react'
import { useOnboarding } from '@/lib/hooks/use-onboarding'
import { useFileUpload } from '@/lib/hooks/use-file-upload'
import Image from 'next/image'

// Define image types
interface CarImage {
  file: File | null
  preview: string | null
  isUploaded: boolean
  id?: string
  path?: string
}

interface CarImages {
  required: {
    front: CarImage
    leftSide: CarImage
    rightSide: CarImage
  }
  optional: {
    rear: CarImage
    frontLeft: CarImage
    rearLeft: CarImage
    interior: CarImage
    dashboard: CarImage
    trunk: CarImage
  }
}

interface StepImageUploadProps {
  onSuccess: () => void
}

export function StepImageUpload({ onSuccess }: StepImageUploadProps) {
  const { saveImages, isSavingImages } = useOnboarding()
  const { uploadVehicleImage, isUploading } = useFileUpload()
  
  // Initialize image state
  const [images, setImages] = useState<CarImages>({
    required: {
      front: { file: null, preview: null, isUploaded: false },
      leftSide: { file: null, preview: null, isUploaded: false },
      rightSide: { file: null, preview: null, isUploaded: false }
    },
    optional: {
      rear: { file: null, preview: null, isUploaded: false },
      frontLeft: { file: null, preview: null, isUploaded: false },
      rearLeft: { file: null, preview: null, isUploaded: false },
      interior: { file: null, preview: null, isUploaded: false },
      dashboard: { file: null, preview: null, isUploaded: false },
      trunk: { file: null, preview: null, isUploaded: false }
    }
  })
  
  // Track if all required uploads are complete
  const [isRequiredComplete, setIsRequiredComplete] = useState(false)
  
  // Track accordion state
  const [isOptionalOpen, setIsOptionalOpen] = useState(false)
  
  // Count uploaded images
  const requiredUploaded = Object.values(images.required).filter(img => img.isUploaded).length
  const optionalUploaded = Object.values(images.optional).filter(img => img.isUploaded).length
  
  // Reference to track if images were processed successfully
  const imagesProcessedRef = useRef(false)
  
  // Update completion status when required images change
  useEffect(() => {
    const allRequired = Object.values(images.required).every(img => img.isUploaded)
    console.log('allRequired', allRequired)
    setIsRequiredComplete(allRequired)
    
    // Auto-expand optional section when required are complete
    if (allRequired && !isOptionalOpen) {
      setIsOptionalOpen(true)
      toast("🎉 Great job!", {
        description: "Add more images to boost trust with potential renters!",
        duration: 5000
      })
    }
  }, [images, isOptionalOpen])
  
  // Handle file upload
  const handleUpload = useCallback(async (
    section: 'required' | 'optional', 
    key: string, 
    file: File
  ) => {
    // Basic image validation
    if (!file.type.startsWith('image/')) {
      toast.error("Invalid file type", {
        description: "Please upload an image file"
      })
      return
    }
    
    // Create a preview URL
    const previewUrl = URL.createObjectURL(file)
    
    try {
      // Show loading state
      setImages(prev => {
        const newImages = { ...prev }
        const sectionObj = newImages[section]
        ;(sectionObj[key as keyof typeof sectionObj] as CarImage) = {
          file,
          preview: previewUrl,
          isUploaded: false
        }
        return newImages
      })
      
      // Upload the file to the server - ensure we always use VEHICLE_IMAGE fileType
      console.log('Uploading file with fileType: VEHICLE_IMAGE');
      const response = await uploadVehicleImage(file);
      console.log('Image uploaded successfully:', response)
      
      // Update state with successful upload
      setImages(prev => {
        const newImages = { ...prev }
        const sectionObj = newImages[section]
        ;(sectionObj[key as keyof typeof sectionObj] as CarImage) = {
          file,
          preview: previewUrl,
          isUploaded: true,
          id: response.id, // Store the uploaded file ID
          path: response.relativePath // Store the path for API reference
        }
        return newImages
      })
    } catch (error) {
      console.error('Error uploading image:', error)
      toast.error("Upload failed", {
        description: "Could not upload image. Please try again."
      })
      
      // Release object URL on error
      URL.revokeObjectURL(previewUrl)
    }
  }, [uploadVehicleImage])
  
  // Handle drag events
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])
  
  const handleDrop = useCallback((
    e: React.DragEvent,
    section: 'required' | 'optional',
    key: string
  ) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0]
      handleUpload(section, key, file)
    }
  }, [handleUpload])
  
  // Handle file input change
  const handleFileChange = useCallback((
    e: React.ChangeEvent<HTMLInputElement>,
    section: 'required' | 'optional',
    key: string
  ) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0]
      handleUpload(section, key, file)
    }
  }, [handleUpload])
  
  // Handle remove image
  const handleRemove = useCallback((
    section: 'required' | 'optional',
    key: string
  ) => {
    setImages(prev => {
      const newImages = { ...prev }
      const sectionObj = newImages[section]
      const image = sectionObj[key as keyof typeof sectionObj] as CarImage
      
      // Release object URL to prevent memory leaks
      if (image.preview) {
        URL.revokeObjectURL(image.preview)
      }
      
      (sectionObj[key as keyof typeof sectionObj] as CarImage) = {
        file: null,
        preview: null,
        isUploaded: false
      }
      
      return newImages
    })
  }, [])
  
  // FIXME: Reset onboarding state post successful image upload
  const handleSubmit = async () => {
    if (!isRequiredComplete) {
      toast.error("Missing required images", {
        description: "Please upload all required images before continuing"
      })
      return
    }
    
    try {
      // Get all uploaded image paths
      const requiredImagePaths = Object.entries(images.required)
        .filter(([, image]) => image.isUploaded && image.path)
        .map(([key, image]) => ({
          key,
          path: image.path as string
        }))
      
      const optionalImagePaths = Object.entries(images.optional)
        .filter(([, image]) => image.isUploaded && image.path)
        .map(([key, image]) => ({
          key,
          path: image.path as string
        }))
      
      // Show processing state
      imagesProcessedRef.current = false
      
      // Save image references to backend
      await saveImages({
        requiredImages: requiredImagePaths,
        optionalImages: optionalImagePaths,
        onComplete: () => {
          // Set ref to indicate success (persists across renders)
          imagesProcessedRef.current = true
          // Call parent's success callback
          onSuccess()
        }
      })
    } catch (error) {
      console.error('Error saving images:', error)
      toast.error("Error", {
        description: "Failed to save images. Please try again."
      })
    }
  }
  
  // Use an effect to ensure onSuccess callback is triggered if needed
  useEffect(() => {
    if (imagesProcessedRef.current) {
      console.log('Images processed - notifying parent')
      onSuccess()
    }
  }, [onSuccess])
  
  // Render upload box
  const renderUploadBox = (
    section: 'required' | 'optional', 
    key: string,
    label: string
  ) => {
    const sectionObj = images[section]
    const image = sectionObj[key as keyof typeof sectionObj] as CarImage
    
    return (
      <div className="relative">
        <input
          type="file"
          id={`${section}-${key}`}
          accept="image/*"
          className="sr-only"
          onChange={(e) => handleFileChange(e, section, key)}
        />
        
        <label
          htmlFor={`${section}-${key}`}
          className={`block relative h-full cursor-pointer ${
            image.isUploaded ? 'cursor-default' : 'cursor-pointer'
          }`}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, section, key)}
        >
          <Card className={`
            flex flex-col items-center justify-center p-4 h-48 w-full
            ${image.isUploaded ? 'border-green-500 border-2' : 'border-dashed border-2'}
            hover:bg-muted/50 transition-colors
          `}>
            {image.isUploaded ? (
              <div className="relative w-full h-full">
                <Image
                  src={image.preview || ''}
                  alt={label}
                  className="object-cover rounded"
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <button
                  type="button"
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 text-xs z-10"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    handleRemove(section, key)
                  }}
                >
                  ✕
                </button>
                <div className="absolute -top-2 -left-2 bg-green-500 text-white rounded-full p-1 z-10">
                  <Check size={16} />
                </div>
              </div>
            ) : (
              <>
                <div className="bg-primary/10 p-4 rounded-full mb-3">
                  <ImageIcon size={24} className="text-primary" />
                </div>
                <div className="text-center space-y-1">
                  <p className="text-sm font-medium">{label}</p>
                  <p className="text-xs text-muted-foreground">
                    Drop image or click to upload
                  </p>
                </div>
              </>
            )}
          </Card>
        </label>
      </div>
    )
  }
  
  return (
    <div className="space-y-6 w-full max-w-4xl mx-auto">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold">Car Photos</h2>
        <p className="text-gray-500">
          Upload clear photos of your vehicle to help renters see what they&apos;re getting
        </p>
      </div>
      
      {/* Required uploads section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium">Required Photos</h3>
          <span className="text-sm text-muted-foreground">
            {requiredUploaded}/3 uploaded
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {renderUploadBox('required', 'front', 'Front View')}
          {renderUploadBox('required', 'leftSide', 'Left Side')}
          {renderUploadBox('required', 'rightSide', 'Right Side')}
        </div>
        
        <div className="text-amber-500 flex items-center gap-2 text-sm">
          <AlertCircle size={16} />
          <span>Photos must be at least 700px wide</span>
        </div>
      </div>
      
      {/* Optional uploads section */}
      <Accordion
        type="single"
        collapsible
        value={isOptionalOpen ? "optional" : ""}
        onValueChange={(value) => setIsOptionalOpen(value === "optional")}
      >
        <AccordionItem value="optional">
          <AccordionTrigger className="text-lg font-medium">
            Optional Photos {optionalUploaded > 0 && `(${optionalUploaded} uploaded)`}
          </AccordionTrigger>
          <AccordionContent>
            <div className="pt-4 space-y-4">
              <p className="text-sm text-muted-foreground">
                Adding more photos increases the chances of getting rental requests
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {renderUploadBox('optional', 'rear', 'Rear View 🚗')}
                {renderUploadBox('optional', 'frontLeft', 'Front Left Angle')}
                {renderUploadBox('optional', 'rearLeft', 'Rear Left Angle')}
                {renderUploadBox('optional', 'interior', 'Interior 📷')}
                {renderUploadBox('optional', 'dashboard', 'Dashboard View')}
                {renderUploadBox('optional', 'trunk', 'Trunk Space')}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      
      {/* Progress indicator */}
      <div className="bg-muted p-4 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">
              Upload Progress
            </p>
            <p className="text-xs text-muted-foreground">
              {requiredUploaded}/3 required, {optionalUploaded}/6 optional photos uploaded
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isRequiredComplete ? (
              <div className="flex items-center text-green-500 gap-1">
                <Check size={16} />
                <span className="text-sm">Required complete!</span>
              </div>
            ) : (
              <div className="flex items-center text-amber-500 gap-1">
                <AlertCircle size={16} />
                <span className="text-sm">{3 - requiredUploaded} required photos needed</span>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Navigation buttons */}
      <div className="flex justify-end mt-8">
        <Button
          onClick={handleSubmit}
          disabled={!isRequiredComplete || isUploading || isSavingImages}
          className="w-full md:w-auto"
        >

{(isUploading || isSavingImages) ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              'Upload'
            )}
         
        </Button>
      </div>
    </div>
  )
}