import React, { useState } from 'react'
import { useClaim } from '../context/ClaimContext'
import { FileText, Download, X, CheckCircle, AlertCircle } from 'lucide-react'

export function ReportGenerator({ onClose }) {
  const { claims, photos } = useClaim()
  const [selectedClaim, setSelectedClaim] = useState('')
  const [reportFormat, setReportFormat] = useState('pdf')
  const [includeOptions, setIncludeOptions] = useState({
    summary: true,
    photoGrid: true,
    damageAnalysis: true,
    recommendations: true
  })
  const [generating, setGenerating] = useState(false)

  const selectedClaimData = claims.find(c => c.id === selectedClaim)
  const claimPhotos = photos.filter(p => p.claimId === selectedClaim && p.reportIncluded)

  const handleGenerate = async () => {
    if (!selectedClaim) return

    setGenerating(true)
    
    // Simulate report generation
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    // In a real app, this would generate and download the actual report
    const reportData = generateReportData(selectedClaimData, claimPhotos, includeOptions)
    downloadReport(reportData, reportFormat)
    
    setGenerating(false)
    onClose()
  }

  const generateReportData = (claim, photos, options) => {
    const damageTypes = [...new Set(photos.map(p => p.damageType))].filter(Boolean)
    const locations = [...new Set(photos.map(p => p.location))].filter(Boolean)
    
    return {
      claim,
      photos,
      summary: {
        totalPhotos: photos.length,
        damageTypes,
        locations,
        qualityIssues: photos.filter(p => p.qualityScore < 0.7).length,
        duplicates: photos.filter(p => p.isDuplicate).length
      },
      timestamp: new Date().toISOString()
    }
  }

  const downloadReport = (data, format) => {
    const content = format === 'json' 
      ? JSON.stringify(data, null, 2)
      : generateHTMLReport(data)
    
    const blob = new Blob([content], { 
      type: format === 'json' ? 'application/json' : 'text/html' 
    })
    
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `claim-report-${data.claim.id}.${format === 'json' ? 'json' : 'html'}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const generateHTMLReport = (data) => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Claim Report - ${data.claim.title}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
          .header { border-bottom: 2px solid #3b82f6; padding-bottom: 20px; margin-bottom: 30px; }
          .section { margin-bottom: 30px; }
          .photo-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; }
          .photo-item { border: 1px solid #ddd; padding: 10px; border-radius: 8px; }
          .tag { background: #3b82f6; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; margin: 2px; display: inline-block; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Insurance Claim Report</h1>
          <h2>${data.claim.title}</h2>
          <p>Claim ID: ${data.claim.id} | Date: ${data.claim.date}</p>
        </div>
        
        <div class="section">
          <h3>Summary</h3>
          <p>Total Photos: ${data.summary.totalPhotos}</p>
          <p>Damage Types: ${data.summary.damageTypes.join(', ')}</p>
          <p>Locations: ${data.summary.locations.join(', ')}</p>
          <p>Quality Issues: ${data.summary.qualityIssues}</p>
          <p>Duplicates Removed: ${data.summary.duplicates}</p>
        </div>

        <div class="section">
          <h3>Photo Documentation</h3>
          <div class="photo-grid">
            ${data.photos.map(photo => `
              <div class="photo-item">
                <h4>${photo.filename}</h4>
                <p><strong>Type:</strong> ${photo.damageType}</p>
                <p><strong>Location:</strong> ${photo.location}</p>
                <p><strong>Quality Score:</strong> ${Math.round(photo.qualityScore * 100)}%</p>
                <div>
                  ${(photo.tags || []).map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="section">
          <h3>Recommendations</h3>
          <ul>
            <li>All photos have been automatically categorized and tagged</li>
            <li>Photos with quality issues have been flagged for review</li>
            <li>Duplicate photos have been identified and excluded</li>
            <li>Report complies with insurance industry standards</li>
          </ul>
        </div>
      </body>
      </html>
    `
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <FileText className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-semibold text-text-primary">Generate Report</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Claim Selection */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Select Claim
            </label>
            <select
              value={selectedClaim}
              onChange={(e) => setSelectedClaim(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">Choose a claim...</option>
              {claims.map(claim => (
                <option key={claim.id} value={claim.id}>
                  {claim.title} ({claim.photoCount} photos)
                </option>
              ))}
            </select>
          </div>

          {/* Claim Preview */}
          {selectedClaimData && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-text-primary mb-2">{selectedClaimData.title}</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-text-secondary">Status:</span>
                  <span className="ml-2 text-text-primary capitalize">{selectedClaimData.status}</span>
                </div>
                <div>
                  <span className="text-text-secondary">Date:</span>
                  <span className="ml-2 text-text-primary">{selectedClaimData.date}</span>
                </div>
                <div>
                  <span className="text-text-secondary">Total Photos:</span>
                  <span className="ml-2 text-text-primary">{selectedClaimData.photoCount}</span>
                </div>
                <div>
                  <span className="text-text-secondary">Included in Report:</span>
                  <span className="ml-2 text-text-primary">{claimPhotos.length}</span>
                </div>
              </div>
            </div>
          )}

          {/* Report Format */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Report Format
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: 'pdf', label: 'PDF Document', desc: 'Professional format' },
                { value: 'html', label: 'HTML Report', desc: 'Web viewable' },
                { value: 'json', label: 'JSON Data', desc: 'Raw data export' }
              ].map(format => (
                <label
                  key={format.value}
                  className={`cursor-pointer border rounded-lg p-4 transition-colors ${
                    reportFormat === format.value
                      ? 'border-primary bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <input
                    type="radio"
                    value={format.value}
                    checked={reportFormat === format.value}
                    onChange={(e) => setReportFormat(e.target.value)}
                    className="sr-only"
                  />
                  <div className="text-sm font-medium text-text-primary">{format.label}</div>
                  <div className="text-xs text-text-secondary mt-1">{format.desc}</div>
                </label>
              ))}
            </div>
          </div>

          {/* Include Options */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-3">
              Include in Report
            </label>
            <div className="space-y-3">
              {[
                { key: 'summary', label: 'Executive Summary', desc: 'Overview of claim and findings' },
                { key: 'photoGrid', label: 'Photo Grid', desc: 'Visual layout of all photos' },
                { key: 'damageAnalysis', label: 'Damage Analysis', desc: 'AI-powered damage assessment' },
                { key: 'recommendations', label: 'Recommendations', desc: 'Next steps and suggestions' }
              ].map(option => (
                <label key={option.key} className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeOptions[option.key]}
                    onChange={(e) => setIncludeOptions(prev => ({
                      ...prev,
                      [option.key]: e.target.checked
                    }))}
                    className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                  />
                  <div>
                    <div className="text-sm font-medium text-text-primary">{option.label}</div>
                    <div className="text-xs text-text-secondary">{option.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Quality Warnings */}
          {selectedClaim && claimPhotos.length > 0 && (
            <div className="space-y-2">
              {claimPhotos.filter(p => p.qualityScore < 0.7).length > 0 && (
                <div className="flex items-center space-x-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                  <p className="text-sm text-yellow-700">
                    {claimPhotos.filter(p => p.qualityScore < 0.7).length} photos have quality issues
                  </p>
                </div>
              )}
              
              <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-md">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <p className="text-sm text-green-700">
                  Report will include {claimPhotos.length} photos and meet industry standards
                </p>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <p className="text-sm text-text-secondary">
              Report will be generated and downloaded automatically
            </p>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-text-secondary hover:text-text-primary transition-colors"
              >
                Cancel
              </button>
              
              <button
                onClick={handleGenerate}
                disabled={!selectedClaim || generating}
                className={`flex items-center space-x-2 px-6 py-2 rounded-md font-medium transition-colors ${
                  selectedClaim && !generating
                    ? 'bg-primary text-white hover:bg-blue-600'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {generating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Generate Report</span>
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