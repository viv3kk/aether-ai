# Upload Flow Documentation

## Overview

This document outlines the existing upload flow implementation for the AetherAI platform using `use-file-upload.ts`. The upload system follows a two-step process:

1. **Upload Phase**: User uploads documents based on `UPLOAD_ENUM` types
2. **Integration Phase**: Uploaded `File` objects are used as attachments in subsequent API calls

## Key Features

### 🎯 Two-Step Process
- **Upload Phase**: User uploads documents using `UPLOAD_ENUM` types
- **Integration Phase**: Uploaded `File` objects are used in subsequent API calls

### 🔧 Core Components Documented
- **`use-file-upload.ts` Hook** - Your existing hook with predefined file types
- **File Upload Service** - Service layer implementation
- **File Models** - Standardized `File` object structure
- **`UPLOAD_ENUM`** - Predefined file type categories

### 💡 Usage Patterns
- **Single File Upload**: `uploadVehicleImage(file)`
- **Multiple File Upload**: `uploadMultipleFiles(files, UPLOAD_ENUM.TEMPLATE_ATTACHMENT)`
- **Integration Examples**: Template creation, vehicle creation, onboarding documents

### 🛡️ Best Practices
- File type validation
- File size validation
- Error handling
- Loading states
- Progress tracking

### 🔗 Integration Examples
- **Template Creation**: Upload attachments → Use `File` objects in template payload
- **Vehicle Creation**: Upload images → Use `File` objects in vehicle payload
- **Onboarding**: Upload documents → Use `File` objects in user profile

### 🚀 Key Benefits
- **Consistent**: Standardized approach across the platform
- **Type-Safe**: TypeScript interfaces for all components
- **Reusable**: Helper functions for common upload types
- **Testable**: Comprehensive testing examples
- **Scalable**: Easy to add new upload types

This documentation serves as the definitive guide for implementing upload functionality using your existing `use-file-upload.ts` architecture, ensuring consistency and proper integration with subsequent API calls.

## Table of Contents

1. [Upload Architecture](#upload-architecture)
2. [Available Upload Types](#available-upload-types)
3. [File Models](#file-models)
4. [Usage Patterns](#usage-patterns)
5. [Integration Examples](#integration-examples)
6. [Best Practices](#best-practices)
7. [Adding New Upload Types](#adding-new-upload-types)

## Upload Architecture

### Flow Overview

```mermaid
graph TD
    A[User Selects Files] --> B[Upload with UPLOAD_ENUM]
    B --> C[File Upload Service]
    C --> D[Returns File Object]
    D --> E[Use File in API Payload]
    E --> F[Create Template/Vehicle/etc]
```

### Key Components

- **`use-file-upload.ts`**: Main upload hook with predefined file types
- **`UPLOAD_ENUM`**: Predefined file type categories
- **`File` Model**: Standardized file object returned from uploads
- **Integration Pattern**: Upload files first, then use `File` objects in API payloads

## Available Upload Types

### Upload Enum

The platform supports predefined upload types through `UPLOAD_ENUM`:

```typescript
// lib/constants/upload.ts
export const UPLOAD_ENUM = {
  VEHICLE_IMAGE: 'VEHICLE_IMAGE',
  TEMPLATE_ATTACHMENT: 'TEMPLATE_ATTACHMENT',
  DOCUMENT_ATTACHMENT: 'DOCUMENT_ATTACHMENT',
  PROFILE_IMAGE: 'PROFILE_IMAGE',
  INSURANCE_DOCUMENT: 'INSURANCE_DOCUMENT',
  LICENSE_DOCUMENT: 'LICENSE_DOCUMENT'
} as const
```

### Hook Methods

The `useFileUpload()` hook provides these methods:

```typescript
const {
  // Generic upload methods
  uploadFile,           // (file: File, fileType: string) => Promise<FileUploadResponse>
  uploadMultipleFiles,  // (files: File[], fileType: string) => Promise<FileUploadResponse[]>
  
  // Predefined helper methods
  uploadVehicleImage,   // (file: File) => Promise<FileUploadResponse>
  uploadMultipleVehicleImages, // (files: File[]) => Promise<FileUploadResponse[]>
  
  // Status
  isUploading,         // boolean
  
  // Errors
  uploadError,         // Error | null
  multiUploadError     // Error | null
} = useFileUpload()
```

## File Models

### File Object Structure

The upload service returns a standardized `File` object:

```typescript
// lib/services/api/models/common.models.ts
export interface File {
  id: string
  name: string
  relativePath: string
}

// Response structure
export interface FileUploadResponse {
  data: File
  message: string
}
```

## Usage Patterns

### 1. Single File Upload

```typescript
// Component usage
function VehicleImageUpload({ onImageUploaded }: VehicleImageUploadProps) {
  const { uploadVehicleImage, isUploading } = useFileUpload()

  const handleFileSelect = async (file: File) => {
    try {
      const response = await uploadVehicleImage(file)
      onImageUploaded(response.data) // File object
      toast.success('Image uploaded successfully!')
    } catch (error) {
      toast.error('Failed to upload image')
    }
  }

  return (
    <div>
      <input 
        type="file" 
        onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
        disabled={isUploading}
      />
      {isUploading && <div>Uploading...</div>}
    </div>
  )
}
```

### 2. Multiple File Upload with React Dropzone (Recommended)

```typescript
// Install react-dropzone: npm install react-dropzone
import { useDropzone } from 'react-dropzone'

// Component usage
function TemplateAttachments({ onAttachmentsChange }: TemplateAttachmentsProps) {
  const { uploadMultipleFiles, isUploading } = useFileUpload()

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    try {
      const responses = await uploadMultipleFiles(
        acceptedFiles, 
        UPLOAD_ENUM.TEMPLATE_ATTACHMENT
      )
      
      const uploadedFiles = responses.map(response => response.data)
      onAttachmentsChange(uploadedFiles)
      toast.success(`${acceptedFiles.length} files uploaded successfully!`)
    } catch (error) {
      toast.error('Failed to upload files')
    }
  }, [uploadMultipleFiles, onAttachmentsChange])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.jpg', '.jpeg', '.png'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    },
    maxSize: 5 * 1024 * 1024, // 5MB
    disabled: isUploading
  })

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
          isDragActive 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
        } ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
      >
        <input {...getInputProps()} />
        <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
        <p className="text-sm text-gray-600 mb-2">
          {isDragActive 
            ? 'Drop files here...' 
            : 'Drag and drop files here, or click to select'
          }
        </p>
        <Button variant="outline" size="sm" className="mb-2" disabled={isUploading}>
          {isUploading ? 'Uploading...' : 'Choose Files'}
        </Button>
        <p className="text-xs text-gray-500">
          Supported: PDF, JPG, PNG, DOC, DOCX (Max 5MB each)
        </p>
      </div>
      
      {isUploading && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Uploading files...</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300 animate-pulse"
              style={{ width: '100%' }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
```

### 3. Basic File Input (Fallback)

```typescript
// Component usage
function TemplateAttachments({ onAttachmentsChange }: TemplateAttachmentsProps) {
  const { uploadMultipleFiles, isUploading } = useFileUpload()

  const handleFilesSelect = async (files: File[]) => {
    try {
      const responses = await uploadMultipleFiles(
        files, 
        UPLOAD_ENUM.TEMPLATE_ATTACHMENT
      )
      
      const uploadedFiles = responses.map(response => response.data)
      onAttachmentsChange(uploadedFiles)
      toast.success(`${files.length} files uploaded successfully!`)
    } catch (error) {
      toast.error('Failed to upload files')
    }
  }

  return (
    <div>
      <input 
        type="file" 
        multiple
        onChange={(e) => e.target.files && handleFilesSelect(Array.from(e.target.files))}
        disabled={isUploading}
        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt"
      />
      {isUploading && <div>Uploading files...</div>}
    </div>
  )
}
```

## React Dropzone Integration

### Installation

```bash
npm install react-dropzone
```

### Benefits

- ✅ Built-in drag and drop support
- ✅ File type validation
- ✅ File size validation
- ✅ Accessibility features
- ✅ Mobile support
- ✅ Customizable styling
- ✅ Error handling
- ✅ Progress tracking

### Usage with Upload Flow

```typescript
import { useDropzone } from 'react-dropzone'
import { useCallback } from 'react'

function TemplateAttachments({ onAttachmentsChange }: TemplateAttachmentsProps) {
  const { uploadMultipleFiles, isUploading } = useFileUpload()

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    try {
      const responses = await uploadMultipleFiles(
        acceptedFiles, 
        UPLOAD_ENUM.TEMPLATE_ATTACHMENT
      )
      
      const uploadedFiles = responses.map(response => response.data)
      onAttachmentsChange(uploadedFiles)
      toast.success(`${acceptedFiles.length} files uploaded successfully!`)
    } catch (error) {
      toast.error('Failed to upload files')
    }
  }, [uploadMultipleFiles, onAttachmentsChange])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.jpg', '.jpeg', '.png'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    },
    maxSize: 5 * 1024 * 1024, // 5MB
    disabled: isUploading
  })

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
          isDragActive 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
        } ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
      >
        <input {...getInputProps()} />
        <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
        <p className="text-sm text-gray-600 mb-2">
          {isDragActive 
            ? 'Drop files here...' 
            : 'Drag and drop files here, or click to select'
          }
        </p>
        <Button variant="outline" size="sm" className="mb-2" disabled={isUploading}>
          {isUploading ? 'Uploading...' : 'Choose Files'}
        </Button>
        <p className="text-xs text-gray-500">
          Supported: PDF, JPG, PNG, DOC, DOCX (Max 5MB each)
        </p>
      </div>
      
      {isUploading && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Uploading files...</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300 animate-pulse"
              style={{ width: '100%' }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
```

### Real Implementation Example

This pattern is now implemented in `components/templates/CreateTemplateModal.tsx`:

```typescript
// CreateTemplateModal.tsx - React Dropzone Integration
const onDrop = useCallback(async (acceptedFiles: globalThis.File[]) => {
  if (acceptedFiles.length === 0) return

  try {
    const responses = await uploadMultipleFiles({ 
      files: acceptedFiles, 
      fileType: UPLOAD_ENUM.TEMPLATE_ATTACHMENT 
    })
    
    const uploadedFiles: File[] = responses.map(response => ({
      id: response.id,
      name: response.originalFileName,
      relativePath: response.relativePath
    }))
    
    setFormData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...uploadedFiles]
    }))
    
    toast.success(`${acceptedFiles.length} file(s) uploaded successfully!`)
  } catch (error) {
    toast.error('Failed to upload files. Please try again.')
  }
}, [uploadMultipleFiles])

const { getRootProps, getInputProps, isDragActive } = useDropzone({
  onDrop,
  accept: {
    'application/pdf': ['.pdf'],
    'image/*': ['.jpg', '.jpeg', '.png'],
    'application/msword': ['.doc'],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    'text/plain': ['.txt']
  },
  maxSize: 5 * 1024 * 1024, // 5MB
  disabled: isUploading
})
```

## Integration Examples

### 1. Template Creation with Attachments

```typescript
// Create template with uploaded files
function CreateTemplateModal() {
  const { createTemplateAsync } = useTemplates()
  const [attachments, setAttachments] = useState<File[]>([])

  const handleSave = async () => {
    const templateData = {
      name: formData.name,
      category: formData.category,
      useCase: formData.useCase,
      vehicleIds: formData.vehicleIds,
      timingConfig: formData.timingConfig,
      messageVariables: formData.messageVariables,
      messageBody: formData.messageBody,
      attachments: attachments // Use uploaded File objects
    }

    await createTemplateAsync(templateData)
  }

  return (
    <div>
      {/* Template form fields */}
      <TemplateAttachments onAttachmentsChange={setAttachments} />
      <Button onClick={handleSave}>Save Template</Button>
    </div>
  )
}
```

### 2. Vehicle Creation with Images

```typescript
// Create vehicle with uploaded images
function VehicleForm() {
  const { createVehicleAsync } = useVehicles()
  const [vehicleImages, setVehicleImages] = useState<File[]>([])

  const handleSave = async () => {
    const vehicleData = {
      make: formData.make,
      model: formData.model,
      year: formData.year,
      images: vehicleImages // Use uploaded File objects
    }

    await createVehicleAsync(vehicleData)
  }

  return (
    <div>
      {/* Vehicle form fields */}
      <VehicleImageUpload onImagesChange={setVehicleImages} />
      <Button onClick={handleSave}>Save Vehicle</Button>
    </div>
  )
}
```

### 3. Document Upload for Onboarding

```typescript
// Upload documents during onboarding
function OnboardingDocuments() {
  const { uploadFile } = useFileUpload()
  const [documents, setDocuments] = useState<Record<string, File>>({})

  const handleDocumentUpload = async (file: File, documentType: string) => {
    try {
      const response = await uploadFile(file, documentType)
      setDocuments(prev => ({
        ...prev,
        [documentType]: response.data
      }))
      toast.success('Document uploaded successfully!')
    } catch (error) {
      toast.error('Failed to upload document')
    }
  }

  return (
    <div>
      <div>
        <label>Driver's License</label>
        <input 
          type="file" 
          onChange={(e) => e.target.files?.[0] && 
            handleDocumentUpload(e.target.files[0], UPLOAD_ENUM.LICENSE_DOCUMENT)
          }
        />
      </div>
      
      <div>
        <label>Insurance Document</label>
        <input 
          type="file" 
          onChange={(e) => e.target.files?.[0] && 
            handleDocumentUpload(e.target.files[0], UPLOAD_ENUM.INSURANCE_DOCUMENT)
          }
        />
      </div>
    </div>
  )
}
```

## Best Practices

### 1. File Type Validation

```typescript
// Validate file types before upload
const validateFileType = (file: File, allowedTypes: string[]): boolean => {
  const fileExtension = file.name.split('.').pop()?.toLowerCase()
  return allowedTypes.includes(`.${fileExtension}`)
}

const handleFileSelect = async (file: File) => {
  const allowedTypes = ['.jpg', '.jpeg', '.png', '.pdf']
  
  if (!validateFileType(file, allowedTypes)) {
    toast.error('File type not supported')
    return
  }

  // Proceed with upload
  await uploadFile(file, UPLOAD_ENUM.TEMPLATE_ATTACHMENT)
}
```

### 2. File Size Validation

```typescript
// Validate file size before upload
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

const validateFileSize = (file: File): boolean => {
  return file.size <= MAX_FILE_SIZE
}

const handleFileSelect = async (file: File) => {
  if (!validateFileSize(file)) {
    toast.error('File size exceeds 5MB limit')
    return
  }

  // Proceed with upload
  await uploadFile(file, UPLOAD_ENUM.TEMPLATE_ATTACHMENT)
}
```

### 3. Error Handling

```typescript
// Comprehensive error handling
const handleFileUpload = async (file: File, fileType: string) => {
  try {
    const response = await uploadFile(file, fileType)
    return response.data
  } catch (error) {
    if (error.message.includes('413')) {
      toast.error('File too large')
    } else if (error.message.includes('415')) {
      toast.error('File type not supported')
    } else if (error.message.includes('401')) {
      toast.error('Authentication required')
    } else {
      toast.error('Upload failed. Please try again.')
    }
    throw error
  }
}
```

### 4. Loading States

```typescript
// Proper loading state management
function FileUploadComponent() {
  const { uploadFile, isUploading } = useFileUpload()
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({})

  const handleFileUpload = async (file: File) => {
    setUploadProgress(prev => ({ ...prev, [file.name]: 0 }))
    
    try {
      const response = await uploadFile(file, UPLOAD_ENUM.TEMPLATE_ATTACHMENT)
      setUploadProgress(prev => ({ ...prev, [file.name]: 100 }))
      return response.data
    } catch (error) {
      setUploadProgress(prev => ({ ...prev, [file.name]: 0 }))
      throw error
    }
  }

  return (
    <div>
      {Object.entries(uploadProgress).map(([fileName, progress]) => (
        <div key={fileName}>
          <span>{fileName}</span>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
```

## Adding New Upload Types

### Step 1: Add to UPLOAD_ENUM

```typescript
// lib/constants/upload.ts
export const UPLOAD_ENUM = {
  // ... existing types
  NEW_DOCUMENT_TYPE: 'NEW_DOCUMENT_TYPE'
} as const
```

### Step 2: Add Helper Method to Hook

```typescript
// lib/hooks/use-file-upload.ts
const uploadNewDocument = async (file: File): Promise<FileUploadResponse> => {
  return uploadMutation.mutateAsync({ 
    file, 
    fileType: UPLOAD_ENUM.NEW_DOCUMENT_TYPE
  })
}

// Add to return object
return {
  // ... existing methods
  uploadNewDocument,
}
```

### Step 3: Use in Component

```typescript
function NewDocumentUpload({ onDocumentUploaded }: NewDocumentUploadProps) {
  const { uploadNewDocument, isUploading } = useFileUpload()

  const handleFileSelect = async (file: File) => {
    try {
      const response = await uploadNewDocument(file)
      onDocumentUploaded(response.data)
      toast.success('Document uploaded successfully!')
    } catch (error) {
      toast.error('Failed to upload document')
    }
  }

  return (
    <div>
      <input 
        type="file" 
        onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
        disabled={isUploading}
      />
      {isUploading && <div>Uploading...</div>}
    </div>
  )
}
```

## Quick Reference

### Common Upload Patterns

| Use Case | Hook Method | File Type | Integration |
|----------|-------------|-----------|-------------|
| Vehicle Images | `uploadVehicleImage()` | `VEHICLE_IMAGE` | Vehicle creation/update |
| Template Attachments | `uploadFile(file, UPLOAD_ENUM.TEMPLATE_ATTACHMENT)` | `TEMPLATE_ATTACHMENT` | Template creation/update |
| Profile Images | `uploadFile(file, UPLOAD_ENUM.PROFILE_IMAGE)` | `PROFILE_IMAGE` | User profile update |
| Insurance Documents | `uploadFile(file, UPLOAD_ENUM.INSURANCE_DOCUMENT)` | `INSURANCE_DOCUMENT` | Onboarding/verification |
| License Documents | `uploadFile(file, UPLOAD_ENUM.LICENSE_DOCUMENT)` | `LICENSE_DOCUMENT` | Onboarding/verification |

### File Validation

```typescript
// Always validate before upload
const validateFile = (file: File, maxSize: number, allowedTypes: string[]) => {
  const isValidSize = file.size <= maxSize
  const isValidType = allowedTypes.some(type => file.name.toLowerCase().endsWith(type))
  return isValidSize && isValidType
}
```

### Error Handling

```typescript
// Standard error handling pattern
try {
  const response = await uploadFile(file, fileType)
  return response.data
} catch (error) {
  toast.error('Upload failed. Please try again.')
  throw error
}
```

 