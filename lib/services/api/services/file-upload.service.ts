import { fileUploadEndpoints, FileUploadResponse } from '../endpoints/file-upload.endpoints'

/**
 * File upload service for handling image uploads
 */
export const fileUploadService = {
  /**
   * Upload a file to the server using FormData for proper multipart/form-data handling
   * 
   * @param file - The file to upload
   * @param fileType - The type of file (e.g., 'VEHICLE_IMAGE')
   * @returns Promise with the upload response
   */
  async uploadFile(file: File, fileType: string): Promise<FileUploadResponse> {
    try {
      console.log('Uploading file:', { name: file.name, type: file.type, size: file.size, fileType })
      
      // Create FormData matching the exact order used in the working curl command
      // The order of form fields can matter in some API implementations
      const formData = new FormData()
      
      // First verify we're using the right fileType value
      // Always use 'VEHICLE_IMAGE' for vehicle images
      const actualFileType = fileType || 'VEHICLE_IMAGE';
      console.log('Using fileType:', actualFileType);
      
      // Add fileType field - exactly match the curl command
      // Note: curl command uses --form 'fileType="VEHICLE_IMAGE"'
      formData.append('fileType', actualFileType)
      
      // Add file field - exactly match the curl command
      // Note: curl command uses --form 'file=@"filepath"'
      formData.append('file', file)
      
      // Log FormData entries for debugging
      console.log('FormData entries:')
      for (const pair of formData.entries()) {
        if (pair[1] instanceof File) {
          console.log(`${pair[0]}: File(${(pair[1] as File).name}, ${(pair[1] as File).type}, ${(pair[1] as File).size} bytes)`)
        } else {
          console.log(`${pair[0]}: ${pair[1]}`)
        }
      }
      
      // Use the endpoint to upload the file
      const response = await fileUploadEndpoints.uploadFile(formData)
      console.log('Upload response:', response)
      return response
    } catch (error) {
      console.error('Error uploading file:', error)
      throw error
    }
  },
  
  /**
   * Upload multiple files to the server
   * 
   * @param files - The files to upload
   * @param fileType - The type of files (e.g., 'VEHICLE_IMAGE')
   * @returns Promise with array of upload responses
   */
  async uploadMultipleFiles(files: File[], fileType: string): Promise<FileUploadResponse[]> {
    try {
      // Upload each file sequentially
      const uploadPromises = files.map(file => this.uploadFile(file, fileType))
      return Promise.all(uploadPromises)
    } catch (error) {
      console.error('Error uploading multiple files:', error)
      throw error
    }
  }
} 