'use client'

import { useState, useRef } from 'react'
import { FiUpload, FiX, FiFile, FiImage, FiFileText, FiFilm, FiMusic, FiArchive } from 'react-icons/fi'
import { Button } from '@demo-saas/ui'

interface FileUploaderProps {
  onUpload: (files: File[]) => Promise<void>
  accept?: string
  multiple?: boolean
  maxSize?: number // in bytes
  className?: string
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  onUpload,
  accept = '*/*',
  multiple = true,
  maxSize = 10 * 1024 * 1024, // 10MB default
  className = '',
}) => {
  const [isDragging, setIsDragging] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isDragging) {
      setIsDragging(true)
    }
  }

  const validateFiles = (files: File[]): { validFiles: File[]; errors: string[] } => {
    const validFiles: File[] = []
    const newErrors: string[] = []

    Array.from(files).forEach(file => {
      // Check file size
      if (file.size > maxSize) {
        newErrors.push(`"${file.name}" exceeds the maximum file size (${formatFileSize(maxSize)})`)
        return
      }

      // Check file type if accept is specified and not '*/*'
      if (accept !== '*/*') {
        const acceptTypes = accept.split(',').map(type => type.trim())
        const fileType = file.type || ''
        
        // Check if the file type matches any of the accepted types
        const isAccepted = acceptTypes.some(acceptType => {
          if (acceptType.endsWith('/*')) {
            // Handle wildcards like 'image/*'
            const acceptCategory = acceptType.split('/')[0]
            const fileCategory = fileType.split('/')[0]
            return acceptCategory === fileCategory
          }
          return acceptType === fileType
        })

        if (!isAccepted) {
          newErrors.push(`"${file.name}" is not an accepted file type`)
          return
        }
      }

      validFiles.push(file)
    })

    return { validFiles, errors: newErrors }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return

    const { validFiles, errors } = validateFiles(Array.from(e.target.files))
    setErrors(errors)

    if (multiple) {
      setSelectedFiles(prev => [...prev, ...validFiles])
    } else {
      setSelectedFiles(validFiles.slice(0, 1))
    }

    // Reset the input value so the same file can be selected again
    e.target.value = ''
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    if (!e.dataTransfer.files || e.dataTransfer.files.length === 0) return

    const { validFiles, errors } = validateFiles(Array.from(e.dataTransfer.files))
    setErrors(errors)

    if (multiple) {
      setSelectedFiles(prev => [...prev, ...validFiles])
    } else {
      setSelectedFiles(validFiles.slice(0, 1))
    }
  }

  const handleRemoveFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return

    setIsUploading(true)
    setErrors([])

    try {
      await onUpload(selectedFiles)
      setSelectedFiles([])
    } catch (error) {
      setErrors([`Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`])
    } finally {
      setIsUploading(false)
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getFileIcon = (file: File) => {
    const type = file.type
    if (type.startsWith('image/')) return <FiImage className="text-blue-500" size={24} />
    if (type.startsWith('video/')) return <FiFilm className="text-purple-500" size={24} />
    if (type.startsWith('audio/')) return <FiMusic className="text-green-500" size={24} />
    if (type.startsWith('text/')) return <FiFileText className="text-yellow-500" size={24} />
    if (type.includes('zip') || type.includes('compressed') || type.includes('archive'))
      return <FiArchive className="text-orange-500" size={24} />
    return <FiFile className="text-gray-500" size={24} />
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Drag and drop area */}
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
          isDragging
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-300 hover:border-primary-400'
        }`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={handleFileSelect}
        />
        <FiUpload className="mx-auto h-12 w-12 text-gray-400" />
        <p className="mt-2 text-sm font-medium">
          {isDragging ? (
            <span className="text-primary-600">Drop files here</span>
          ) : (
            <span>
              Drag and drop files, or <span className="text-primary-600">click to browse</span>
            </span>
          )}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          {multiple ? 'Upload multiple files' : 'Upload a single file'} up to {formatFileSize(maxSize)}
        </p>
        {accept !== '*/*' && (
          <p className="mt-1 text-xs text-gray-500">
            Accepted file types: {accept}
          </p>
        )}
      </div>

      {/* Error messages */}
      {errors.length > 0 && (
        <div className="bg-red-50 text-red-700 p-3 rounded-md">
          <p className="font-medium text-sm">The following errors occurred:</p>
          <ul className="mt-1 text-xs list-disc list-inside">
            {errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Selected files list */}
      {selectedFiles.length > 0 && (
        <div className="bg-gray-50 rounded-md p-3">
          <p className="text-sm font-medium mb-2">Selected Files ({selectedFiles.length})</p>
          <ul className="space-y-2 max-h-60 overflow-y-auto">
            {selectedFiles.map((file, index) => (
              <li
                key={index}
                className="flex items-center justify-between bg-white p-2 rounded border text-sm"
              >
                <div className="flex items-center space-x-2 truncate">
                  {getFileIcon(file)}
                  <span className="truncate">{file.name}</span>
                  <span className="text-gray-400 text-xs">{formatFileSize(file.size)}</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleRemoveFile(index)
                  }}
                  className="text-gray-400 hover:text-red-500"
                >
                  <FiX size={18} />
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex justify-end">
            <Button
              onClick={handleUpload}
              disabled={isUploading || selectedFiles.length === 0}
              className="flex items-center"
            >
              {isUploading ? 'Uploading...' : 'Upload Files'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default FileUploader
