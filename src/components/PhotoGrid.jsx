import React, { useState } from 'react'
import { useClaim } from '../context/ClaimContext'
import { Filter, Grid, List, Download, Tag, AlertTriangle, CheckCircle, X } from 'lucide-react'

export function PhotoGrid({ claimId }) {
  const { photos, updatePhoto, removePhoto } = useClaim()
  const [viewMode, setViewMode] = useState('grid')
  const [filter, setFilter] = useState('all')
  const [selectedPhoto, setSelectedPhoto] = useState(null)

  const claimPhotos = photos.filter(photo => photo.claimId === claimId)
  
  const filteredPhotos = claimPhotos.filter(photo => {
    switch (filter) {
      case 'duplicates': return photo.isDuplicate
      case 'quality-issues': return photo.qualityScore < 0.7
      case 'untagged': return !photo.tags || photo.tags.length === 0
      default: return true
    }
  })

  const handleTagUpdate = (photoId, newTags) => {
    updatePhoto(photoId, { tags: newTags })
  }

  const handleQualityToggle = (photoId, include) => {
    updatePhoto(photoId, { reportIncluded: include })
  }

  if (claimPhotos.length === 0) {
    return null
  }

  return (
    <div className="bg-surface rounded-lg shadow-card">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-text-primary">
            Claim Photos ({filteredPhotos.length})
          </h2>
          
          <div className="flex items-center space-x-4">
            {/* Filter */}
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
            >
              <option value="all">All Photos</option>
              <option value="duplicates">Duplicates</option>
              <option value="quality-issues">Quality Issues</option>
              <option value="untagged">Untagged</option>
            </select>

            {/* View Mode */}
            <div className="flex border border-gray-300 rounded-md">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-primary text-white' : 'text-text-secondary'}`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-primary text-white' : 'text-text-secondary'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {filteredPhotos.length === 0 ? (
          <div className="text-center py-8">
            <Filter className="w-12 h-12 text-text-secondary mx-auto mb-4" />
            <p className="text-text-secondary">No photos match the current filter</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredPhotos.map((photo) => (
              <PhotoCard
                key={photo.id}
                photo={photo}
                onClick={() => setSelectedPhoto(photo)}
                onTagUpdate={handleTagUpdate}
                onQualityToggle={handleQualityToggle}
                onRemove={removePhoto}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPhotos.map((photo) => (
              <PhotoListItem
                key={photo.id}
                photo={photo}
                onClick={() => setSelectedPhoto(photo)}
                onTagUpdate={handleTagUpdate}
                onQualityToggle={handleQualityToggle}
                onRemove={removePhoto}
              />
            ))}
          </div>
        )}
      </div>

      {/* Photo Detail Modal */}
      {selectedPhoto && (
        <PhotoDetailModal
          photo={selectedPhoto}
          onClose={() => setSelectedPhoto(null)}
          onTagUpdate={handleTagUpdate}
          onQualityToggle={handleQualityToggle}
        />
      )}
    </div>
  )
}

function PhotoCard({ photo, onClick, onTagUpdate, onQualityToggle, onRemove }) {
  return (
    <div className="relative group cursor-pointer" onClick={onClick}>
      <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
        <img
          src={photo.url}
          alt={photo.filename}
          className="w-full h-full object-cover"
        />
      </div>
      
      {/* Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all rounded-lg flex items-center justify-center">
        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
          <Download className="w-6 h-6 text-white" />
        </div>
      </div>

      {/* Status Indicators */}
      <div className="absolute top-2 left-2 flex space-x-1">
        {photo.isDuplicate && (
          <span className="px-2 py-1 bg-red-500 text-white text-xs rounded">
            Duplicate
          </span>
        )}
        {photo.qualityScore < 0.7 && (
          <span className="px-2 py-1 bg-yellow-500 text-white text-xs rounded">
            Low Quality
          </span>
        )}
      </div>

      {/* Tags */}
      {photo.tags && photo.tags.length > 0 && (
        <div className="absolute bottom-2 left-2 right-2">
          <div className="flex flex-wrap gap-1">
            {photo.tags.slice(0, 2).map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-primary text-white text-xs rounded"
              >
                {tag}
              </span>
            ))}
            {photo.tags.length > 2 && (
              <span className="px-2 py-1 bg-gray-500 text-white text-xs rounded">
                +{photo.tags.length - 2}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function PhotoListItem({ photo, onClick, onTagUpdate, onQualityToggle, onRemove }) {
  return (
    <div className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
      <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
        <img
          src={photo.url}
          alt={photo.filename}
          className="w-full h-full object-cover cursor-pointer"
          onClick={onClick}
        />
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-text-primary truncate">{photo.filename}</h3>
        <p className="text-sm text-text-secondary">
          {photo.damageType} • {photo.location}
        </p>
        <div className="flex items-center space-x-2 mt-1">
          {photo.tags?.map((tag, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center space-x-2">
        {photo.isDuplicate && <AlertTriangle className="w-5 h-5 text-red-500" />}
        {photo.qualityScore < 0.7 && <AlertTriangle className="w-5 h-5 text-yellow-500" />}
        {photo.reportIncluded && <CheckCircle className="w-5 h-5 text-green-500" />}
        
        <button
          onClick={() => onRemove(photo.id)}
          className="p-1 hover:bg-gray-100 rounded transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

function PhotoDetailModal({ photo, onClose, onTagUpdate, onQualityToggle }) {
  const [tags, setTags] = useState(photo.tags || [])
  const [newTag, setNewTag] = useState('')

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      const updatedTags = [...tags, newTag.trim()]
      setTags(updatedTags)
      onTagUpdate(photo.id, updatedTags)
      setNewTag('')
    }
  }

  const removeTag = (tagToRemove) => {
    const updatedTags = tags.filter(tag => tag !== tagToRemove)
    setTags(updatedTags)
    onTagUpdate(photo.id, updatedTags)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-text-primary">{photo.filename}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex h-[calc(90vh-140px)]">
          <div className="flex-1 p-6">
            <img
              src={photo.url}
              alt={photo.filename}
              className="w-full h-full object-contain rounded-lg"
            />
          </div>

          <div className="w-80 p-6 border-l border-gray-200 overflow-y-auto">
            <div className="space-y-6">
              <div>
                <h3 className="font-medium text-text-primary mb-2">Details</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-text-secondary">Type:</span>
                    <span className="ml-2 text-text-primary">{photo.damageType}</span>
                  </div>
                  <div>
                    <span className="text-text-secondary">Location:</span>
                    <span className="ml-2 text-text-primary">{photo.location}</span>
                  </div>
                  <div>
                    <span className="text-text-secondary">Quality Score:</span>
                    <span className="ml-2 text-text-primary">
                      {Math.round(photo.qualityScore * 100)}%
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-text-primary mb-2">Tags</h3>
                <div className="flex flex-wrap gap-2 mb-3">
                  {tags.map((tag, index) => (
                    <span
                      key={index}
                      className="flex items-center px-2 py-1 bg-primary text-white text-sm rounded"
                    >
                      {tag}
                      <button
                        onClick={() => removeTag(tag)}
                        className="ml-2 hover:bg-blue-600 rounded"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addTag()}
                    placeholder="Add tag..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                  <button
                    onClick={addTag}
                    className="px-3 py-2 bg-primary text-white rounded-md text-sm hover:bg-blue-600"
                  >
                    <Tag className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-text-primary mb-2">Report Inclusion</h3>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => onQualityToggle(photo.id, true)}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      photo.reportIncluded
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Include
                  </button>
                  <button
                    onClick={() => onQualityToggle(photo.id, false)}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      !photo.reportIncluded
                        ? 'bg-red-500 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Exclude
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}