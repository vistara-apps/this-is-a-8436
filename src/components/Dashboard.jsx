import React, { useState } from 'react'
import { Plus, Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react'
import { useClaim } from '../context/ClaimContext'
import { useAuth } from '../context/AuthContext'
import { PhotoUploader } from './PhotoUploader'
import { PhotoGrid } from './PhotoGrid'
import { ReportGenerator } from './ReportGenerator'

export function Dashboard() {
  const { claims, currentClaim, setCurrentClaim } = useClaim()
  const { subscription } = useAuth()
  const [showUploader, setShowUploader] = useState(false)
  const [showReportGenerator, setShowReportGenerator] = useState(false)

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100'
      case 'processing': return 'text-blue-600 bg-blue-100'
      case 'pending': return 'text-yellow-600 bg-yellow-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return CheckCircle
      case 'processing': return AlertCircle
      default: return AlertCircle
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-text-primary">Dashboard</h1>
          <p className="text-text-secondary mt-1">
            Manage your property damage claims and photos
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowReportGenerator(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-accent text-white rounded-md hover:bg-teal-600 transition-colors"
          >
            <FileText className="w-4 h-4" />
            <span>Generate Report</span>
          </button>
          
          <button
            onClick={() => setShowUploader(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Claim</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-surface rounded-lg p-6 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-secondary text-sm">Total Claims</p>
              <p className="text-2xl font-semibold text-text-primary">{claims.length}</p>
            </div>
            <FileText className="w-8 h-8 text-primary" />
          </div>
        </div>

        <div className="bg-surface rounded-lg p-6 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-secondary text-sm">Photos Processed</p>
              <p className="text-2xl font-semibold text-text-primary">{subscription.photosUsed}</p>
            </div>
            <Upload className="w-8 h-8 text-accent" />
          </div>
        </div>

        <div className="bg-surface rounded-lg p-6 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-secondary text-sm">Photos Remaining</p>
              <p className="text-2xl font-semibold text-text-primary">
                {subscription.photosLimit - subscription.photosUsed}
              </p>
            </div>
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-4 h-4 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-surface rounded-lg p-6 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-text-secondary text-sm">Trial Days Left</p>
              <p className="text-2xl font-semibold text-text-primary">{subscription.daysLeft}</p>
            </div>
            <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
              <AlertCircle className="w-4 h-4 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Claims */}
      <div className="bg-surface rounded-lg shadow-card">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-text-primary">Recent Claims</h2>
        </div>
        
        <div className="p-6">
          {claims.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-text-secondary mx-auto mb-4" />
              <h3 className="text-lg font-medium text-text-primary mb-2">No claims yet</h3>
              <p className="text-text-secondary mb-4">
                Get started by uploading photos for your first claim
              </p>
              <button
                onClick={() => setShowUploader(true)}
                className="bg-primary text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors"
              >
                Upload Photos
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {claims.map((claim) => {
                const StatusIcon = getStatusIcon(claim.status)
                return (
                  <div
                    key={claim.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                      currentClaim?.id === claim.id ? 'border-primary bg-blue-50' : 'border-gray-200'
                    }`}
                    onClick={() => setCurrentClaim(claim)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <StatusIcon className={`w-5 h-5 ${getStatusColor(claim.status).split(' ')[0]}`} />
                        <div>
                          <h3 className="font-medium text-text-primary">{claim.title}</h3>
                          <p className="text-sm text-text-secondary">
                            {claim.photoCount} photos • {claim.date}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(claim.status)}`}>
                          {claim.status}
                        </span>
                        
                        {claim.status === 'processing' && (
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full transition-all duration-300"
                              style={{ width: `${claim.progress}%` }}
                            ></div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Current Claim Photos */}
      {currentClaim && <PhotoGrid claimId={currentClaim.id} />}

      {/* Modals */}
      {showUploader && (
        <PhotoUploader onClose={() => setShowUploader(false)} />
      )}

      {showReportGenerator && (
        <ReportGenerator onClose={() => setShowReportGenerator(false)} />
      )}
    </div>
  )
}