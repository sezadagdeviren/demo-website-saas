'use client'

import { useState } from 'react'
import Image from 'next/image'
import { 
  FiFile, FiImage, FiFileText, FiFilm, FiMusic, FiArchive, 
  FiTrash2, FiDownload, FiCopy, FiMoreVertical, FiFolder
} from 'react-icons/fi'
import { formatDistanceToNow } from 'date-fns'

export interface FileItem {
  id: string
  name: string
  type: string
  size: number
  url: string
  createdAt: string
  updatedAt: string
  isDirectory?: boolean
  thumbnailUrl?: string
}

interface FileListProps {
  files: FileItem[]
  currentPath: string
  onFileSelect: (file: FileItem) => void
  onFileDelete: (file: FileItem) => void
  onFileDownload: (file: FileItem) => void
  onFileCopy: (file: FileItem) => void
  onNavigate?: (path: string) => void
  isLoading?: boolean
}

export const FileList: React.FC<FileListProps> = ({
  files,
  currentPath,
  onFileSelect,
  onFileDelete,
  onFileDownload,
  onFileCopy,
  onNavigate,
  isLoading = false,
}) => {
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null)
  const [showMenu, setShowMenu] = useState<string | null>(null)

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getFileIcon = (file: FileItem) => {
    if (file.isDirectory) return <FiFolder className="text-yellow-500" size={24} />
    
    const type = file.type
    if (type.startsWith('image/')) return <FiImage className="text-blue-500" size={24} />
    if (type.startsWith('video/')) return <FiFilm className="text-purple-500" size={24} />
    if (type.startsWith('audio/')) return <FiMusic className="text-green-500" size={24} />
    if (type.startsWith('text/')) return <FiFileText className="text-yellow-500" size={24} />
    if (type.includes('zip') || type.includes('compressed') || type.includes('archive'))
      return <FiArchive className="text-orange-500" size={24} />
    return <FiFile className="text-gray-500" size={24} />
  }

  const handleFileClick = (file: FileItem) => {
    if (file.isDirectory && onNavigate) {
      onNavigate(`${currentPath}${currentPath.endsWith('/') ? '' : '/'}${file.name}`)
      return
    }
    
    setSelectedFile(file === selectedFile ? null : file)
    onFileSelect(file)
  }

  const toggleMenu = (fileId: string) => {
    setShowMenu(showMenu === fileId ? null : fileId)
  }

  const handleAction = (action: 'delete' | 'download' | 'copy', file: FileItem) => {
    setShowMenu(null)
    
    switch (action) {
      case 'delete':
        onFileDelete(file)
        break
      case 'download':
        onFileDownload(file)
        break
      case 'copy':
        onFileCopy(file)
        break
    }
  }

  const isImage = (file: FileItem) => file.type.startsWith('image/')

  const renderBreadcrumbs = () => {
    if (!onNavigate) return null
    
    const paths = currentPath.split('/').filter(Boolean)
    
    return (
      <div className="flex items-center text-sm mb-4 overflow-x-auto pb-2">
        <button
          onClick={() => onNavigate('/')}
          className="text-primary-600 hover:underline flex items-center"
        >
          <FiFolder className="mr-1" size={14} /> Root
        </button>
        
        {paths.map((path, index) => (
          <div key={index} className="flex items-center">
            <span className="mx-2 text-gray-400">/</span>
            <button
              onClick={() => onNavigate('/' + paths.slice(0, index + 1).join('/'))}
              className="text-primary-600 hover:underline truncate max-w-[150px]"
            >
              {path}
            </button>
          </div>
        ))}
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {renderBreadcrumbs()}
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  if (files.length === 0) {
    return (
      <div className="space-y-4">
        {renderBreadcrumbs()}
        <div className="flex flex-col items-center justify-center h-64 text-center">
          <FiFile className="h-16 w-16 text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No files found</h3>
          <p className="text-gray-500 mt-2">
            Upload files to see them here
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {renderBreadcrumbs()}
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {files.map((file) => (
          <div
            key={file.id}
            className={`border rounded-lg overflow-hidden hover:shadow-md transition-shadow cursor-pointer ${
              selectedFile?.id === file.id ? 'ring-2 ring-primary-500' : ''
            }`}
            onClick={() => handleFileClick(file)}
          >
            <div className="relative">
              {isImage(file) && file.thumbnailUrl ? (
                <div className="aspect-square relative">
                  <Image
                    src={file.thumbnailUrl}
                    alt={file.name}
                    fill
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-square bg-gray-100 flex items-center justify-center">
                  {getFileIcon(file)}
                </div>
              )}
            </div>
            
            <div className="p-3">
              <div className="flex items-start justify-between">
                <div className="truncate pr-2">
                  <h3 className="text-sm font-medium truncate" title={file.name}>
                    {file.name}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {!file.isDirectory && formatFileSize(file.size)}
                  </p>
                </div>
                
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleMenu(file.id)
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <FiMoreVertical size={18} />
                  </button>
                  
                  {showMenu === file.id && (
                    <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-md shadow-lg z-10 border">
                      {!file.isDirectory && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleAction('download', file)
                          }}
                          className="flex items-center w-full px-4 py-2 text-sm text-left hover:bg-gray-100"
                        >
                          <FiDownload className="mr-2" size={14} />
                          Download
                        </button>
                      )}
                      
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleAction('copy', file)
                        }}
                        className="flex items-center w-full px-4 py-2 text-sm text-left hover:bg-gray-100"
                      >
                        <FiCopy className="mr-2" size={14} />
                        Copy URL
                      </button>
                      
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleAction('delete', file)
                        }}
                        className="flex items-center w-full px-4 py-2 text-sm text-left text-red-600 hover:bg-gray-100"
                      >
                        <FiTrash2 className="mr-2" size={14} />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
              
              <p className="text-xs text-gray-400 mt-1">
                {formatDistanceToNow(new Date(file.updatedAt), { addSuffix: true })}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default FileList
