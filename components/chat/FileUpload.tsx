'use client'

import React, { useRef } from 'react'

interface FileUploadProps {
  onFileUpload: (files: File[]) => void
  children: React.ReactNode
  accept?: string
  multiple?: boolean
  maxSizeMB?: number
}

export default function FileUpload({ 
  onFileUpload, 
  children, 
  accept = 'image/*,.pdf',
  multiple = true,
  maxSizeMB = 10 
}: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    
    // Filter files by size and type
    const validFiles = files.filter(file => {
      const sizeInMB = file.size / (1024 * 1024)
      
      if (sizeInMB > maxSizeMB) {
        alert(`File "${file.name}" is too large. Maximum size is ${maxSizeMB}MB.`)
        return false
      }
      
      return true
    })

    if (validFiles.length > 0) {
      onFileUpload(validFiles)
    }

    // Reset input value to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    const files = Array.from(e.dataTransfer.files)
    const validFiles = files.filter(file => {
      const sizeInMB = file.size / (1024 * 1024)
      
      if (sizeInMB > maxSizeMB) {
        alert(`File "${file.name}" is too large. Maximum size is ${maxSizeMB}MB.`)
        return false
      }
      
      // Check file type
      const isImage = file.type.startsWith('image/')
      const isPdf = file.type === 'application/pdf'
      
      if (!isImage && !isPdf) {
        alert(`File "${file.name}" is not supported. Please upload images or PDF files.`)
        return false
      }
      
      return true
    })

    if (validFiles.length > 0) {
      onFileUpload(validFiles)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleFileSelect}
        className="hidden"
        aria-label="Upload files"
      />
      
      <div onClick={handleClick} className="cursor-pointer">
        {children}
      </div>
    </div>
  )
} 