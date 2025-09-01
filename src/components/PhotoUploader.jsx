import React, { useState, useCallback } from 'react'
import { Upload, X, Camera, AlertCircle, CheckCircle, FileImage } from 'lucide-react'
import { useClaim } from '../context/ClaimContext'
import { useAuth } from '../context/AuthContext'
import { processPhotosWithAI } from '../services/aiService'

export function PhotoUploader({ onClose }) {
  const [dragActive, setDragActive] = useState(false)
  const [files, setFiles] = useState([])
  const [uploading, setUploading] = useState(false)
  const [claimTitle, setClaimTitle] = useState('')
  const { addPhotos, setIsProcessing, setClaims } = useClaim()
  const { subscription, setSubscription } = useAuth()

  const handleDrag = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const droppedFiles = Array.from(e.dataTransfer.files).filter(file => 
      file.type.startsWith('image/')
    )
    setFiles(prev => [...prev, ...droppedFiles])
  }, [])

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files).filter(file => 
      file.type.startsWith('image/')
    )
    setFiles(prev => [...prev, ...selectedFiles])
  }

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleUpload = async () => {
    if (files.length === 0 || !claimTitle.trim()) return
    
    setUploading(true)
    setIsProcessing(true)
    
    try {
      // Create new claim
      const newClaim = {
        id: `claim-${Date.now()}`,
        title: claimTitle,
        status: 'processing',
        date: new Date().toISOString().split('T')[0],
        photoCount: files.length,
        progress: 0
      }

      // Add claim to list
      setClaims(prev => [newClaim, ...prev])

      // Process photos with AI
      const processedPhotos = await processPhotosWithAI(files, newClaim.id)
      
      // Add photos to context
      addPhotos(processedPhotos)

      // Update subscription usage
      setSubscription(prev => ({
        ...prev,
        photosUsed: prev.photosUsed + files.length
      }))

      // Update claim status
      setClaims(prev => prev.map(claim => 
        claim.id === newClaim.id 
          ? { ...claim, status: 'completed', progress: 100 }
          : claim
      ))

      onClose()
    } catch (error) {
      console.error('Error processing photos:', error)
    } finally {
      setUploading(false)
      setIsProcessing(false)
    }
  }

  const canUpload = files.length > 0 && 
    claimTitle.trim() && 
    (subscription.photosUsed + files.length) <= subscription.photosLimit

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Camera className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-semibold text-text-primary">Upload Photos</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Claim Title */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Claim Title
            </label>
            <input
              type="text"
              value={claimTitle}
              onChange={(e) => setClaimTitle(e.target.value)}
              placeholder="e.g., Water Damage - Kitchen"
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          {/* Upload Area */}
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive
                ? 'border-primary bg-blue-50'
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="w-12 h-12 text-text-secondary mx-auto mb-4" />
            <h3 className="text-lg font-medium text-text-primary mb-2">
              Drop photos here or click to browse
            </h3>
            <p className="text-text-secondary mb-4">
              Support for JPG, PNG, HEIC files up to 10MB each
            </p>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-600 cursor-pointer transition-colors"
            >
              <FileImage className="w-4 h-4 mr-2" />
              Browse Files
            </label>
          </div>

          {/* File List */}
          {files.length > 0 && (
            <div className="space-y-3 max-h-48 overflow-y-auto">
              <h4 className="font-medium text-text-primary">
                Selected Files ({files.length})
              </h4>
              {files.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                  <div className="flex items-center space-x-3">
                    <FileImage className="w-5 h-5 text-text-secondary" />
                    <div>
                      <p className="text-sm font-medium text-text-primary">{file.name}</p>
                      <p className="text-xs text-text-secondary">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFile(index)}
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Usage Warning */}
          {subscription.photosUsed + files.length > subscription.photosLimit && (
            <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-md">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <p className="text-sm text-red-700">
                This upload would exceed your plan limit of {subscription.photosLimit} photos.
                Please upgrade your plan or remove some files.
              </p>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <div className="text-sm text-text-secondary">
              {subscription.photosUsed + files.length}/{subscription.photosLimit} photos used
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-text-secondary hover:text-text-primary transition-colors"
              >
                Cancel
              </button>
              
              <button
                onClick={handleUpload}
                disabled={!canUpload || uploading}
                className={`flex items-center space-x-2 px-6 py-2 rounded-md font-medium transition-colors ${
                  canUpload && !uploading
                    ? 'bg-primary text-white hover:bg-blue-600'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {uploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>Upload & Process</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}