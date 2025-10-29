'use client'

import { useState } from 'react'
import { FileManager } from '@/components/FileManager'
import { PageHeader } from '@demo-saas/ui'

export default function FilesPage({ params }: { params: { tenant: string } }) {
  const [selectedFile, setSelectedFile] = useState<any>(null)

  return (
    <div className="container mx-auto py-8">
      <PageHeader
        title="File Manager"
        description="Upload, organize, and manage your files"
      />

      <div className="mt-8 bg-white rounded-lg shadow p-6">
        <FileManager
          tenantId={params.tenant}
          initialPath="/"
          onFileSelect={(file) => setSelectedFile(file)}
          allowUpload={true}
          allowDelete={true}
          allowNavigate={true}
        />
      </div>

      {selectedFile && (
        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium mb-4">Selected File Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Name</p>
              <p>{selectedFile.name}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Type</p>
              <p>{selectedFile.type}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Size</p>
              <p>{formatFileSize(selectedFile.size)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">URL</p>
              <p className="truncate">
                <a 
                  href={selectedFile.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary-600 hover:underline"
                >
                  {selectedFile.url}
                </a>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
