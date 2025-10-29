'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@demo-saas/ui'
import FileUploader from './FileUploader'
import FileList, { FileItem } from './FileList'
import { FiSearch, FiRefreshCw } from 'react-icons/fi'

interface FileManagerProps {
  tenantId: string
  initialPath?: string
  onFileSelect?: (file: FileItem) => void
  allowUpload?: boolean
  allowDelete?: boolean
  allowNavigate?: boolean
  fileTypes?: string
}

export const FileManager: React.FC<FileManagerProps> = ({
  tenantId,
  initialPath = '/',
  onFileSelect,
  allowUpload = true,
  allowDelete = true,
  allowNavigate = true,
  fileTypes = '*/*',
}) => {
  const [files, setFiles] = useState<FileItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [currentPath, setCurrentPath] = useState(initialPath)
  const [searchQuery, setSearchQuery] = useState('')
  const { toast } = useToast()

  // Fetch files from API
  const fetchFiles = async (path: string = currentPath) => {
    setIsLoading(true)
    try {
      // In a real app, this would be an API call
      const response = await fetch(`/api/v1/tenants/${tenantId}/files?path=${encodeURIComponent(path)}`);
      if (!response.ok) throw new Error('Failed to fetch files');
      
      const data = await response.json();
      setFiles(data.files);
    } catch (error) {
      console.error('Error fetching files:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch files',
        variant: 'destructive',
      });
      setFiles([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle file upload
  const handleFileUpload = async (files: File[]) => {
    try {
      // In a real app, this would be an API call with FormData
      toast({
        title: 'Uploading files...',
        description: `Uploading ${files.length} file(s)`,
      });
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      toast({
        title: 'Success',
        description: `${files.length} file(s) uploaded successfully`,
      });
      
      // Refresh file list
      fetchFiles();
    } catch (error) {
      console.error('Error uploading files:', error);
      toast({
        title: 'Error',
        description: 'Failed to upload files',
        variant: 'destructive',
      });
    }
  };

  // Handle file deletion
  const handleFileDelete = async (file: FileItem) => {
    if (!allowDelete) return;
    
    if (!confirm(`Are you sure you want to delete ${file.name}?`)) return;
    
    try {
      // In a real app, this would be an API call
      toast({
        title: 'Deleting file...',
        description: `Deleting ${file.name}`,
      });
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: 'Success',
        description: `${file.name} deleted successfully`,
      });
      
      // Refresh file list
      fetchFiles();
    } catch (error) {
      console.error('Error deleting file:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete file',
        variant: 'destructive',
      });
    }
  };

  // Handle file download
  const handleFileDownload = (file: FileItem) => {
    window.open(file.url, '_blank');
  };

  // Handle file URL copy
  const handleFileCopy = (file: FileItem) => {
    navigator.clipboard.writeText(file.url);
    toast({
      title: 'URL Copied',
      description: 'File URL copied to clipboard',
    });
  };

  // Handle navigation
  const handleNavigate = (path: string) => {
    if (!allowNavigate) return;
    setCurrentPath(path);
    fetchFiles(path);
  };

  // Handle file selection
  const handleFileSelect = (file: FileItem) => {
    if (onFileSelect) onFileSelect(file);
  };

  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      fetchFiles();
      return;
    }
    
    setIsLoading(true);
    // In a real app, this would be an API call with search params
    setTimeout(() => {
      const filteredFiles = files.filter(file => 
        file.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFiles(filteredFiles);
      setIsLoading(false);
    }, 500);
  };

  // Initial fetch
  useEffect(() => {
    fetchFiles(initialPath);
  }, [initialPath, tenantId]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <form onSubmit={handleSearch} className="flex w-full sm:w-96">
          <input
            type="text"
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 px-4 py-2 border rounded-l-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-primary-600 text-white rounded-r-md hover:bg-primary-700"
          >
            <FiSearch size={18} />
          </button>
        </form>
        
        <div className="flex gap-2">
          <button
            onClick={() => fetchFiles()}
            className="px-4 py-2 border rounded-md hover:bg-gray-50"
            title="Refresh"
          >
            <FiRefreshCw size={18} />
          </button>
        </div>
      </div>

      {allowUpload && (
        <FileUploader
          onUpload={handleFileUpload}
          accept={fileTypes}
          multiple={true}
          maxSize={50 * 1024 * 1024} // 50MB
        />
      )}

      <FileList
        files={files}
        currentPath={currentPath}
        onFileSelect={handleFileSelect}
        onFileDelete={handleFileDelete}
        onFileDownload={handleFileDownload}
        onFileCopy={handleFileCopy}
        onNavigate={allowNavigate ? handleNavigate : undefined}
        isLoading={isLoading}
      />
    </div>
  );
};

export default FileManager;
