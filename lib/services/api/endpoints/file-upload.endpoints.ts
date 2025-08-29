import { createApiService } from '../client/endpointFactory'

export interface FileUploadRequest {
  file: File
  fileType: string
}

export interface FileUploadResponse {
  id: string
  contentType: string
  size: number
  originalFileName: string
  fileType: string
  relativePath: string
  fileExtension: string
  isActive: boolean
  createdBy: string
  createdAt: string
}

/**
 * File upload endpoints definition
 * Uses a custom endpoint factory for multipart/form-data handling
 */
export const fileUploadEndpoints = createApiService('', (endpoint, path) => {
  // Custom endpoint factory for multipart/form-data
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const uploadEndpoint = <TRequest extends FormData, TResponse>(url: string, method: string) => {
    return (formData: TRequest) => {
      return import('../client/apiClient').then(({ httpClient }) => 
        httpClient.upload<TResponse>(url, formData)
      )
    }
  }

  return {
    /**
     * Upload a file to the server
     * @param formData FormData with file and fileType
     * @returns Promise with upload response
     */
    uploadFile: uploadEndpoint<FormData, FileUploadResponse>(
      `${path}secure/generic-file-upload`,
      'POST'
    )
  }
}) 