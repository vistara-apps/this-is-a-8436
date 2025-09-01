import React, { createContext, useContext, useState } from 'react'

const ClaimContext = createContext()

export function useClaim() {
  const context = useContext(ClaimContext)
  if (!context) {
    throw new Error('useClaim must be used within a ClaimProvider')
  }
  return context
}

export function ClaimProvider({ children }) {
  const [claims, setClaims] = useState([
    {
      id: 'claim-001',
      title: 'Water Damage - Kitchen',
      status: 'processing',
      date: '2024-01-15',
      photoCount: 8,
      progress: 75
    },
    {
      id: 'claim-002', 
      title: 'Roof Storm Damage',
      status: 'completed',
      date: '2024-01-10',
      photoCount: 15,
      progress: 100
    }
  ])

  const [currentClaim, setCurrentClaim] = useState(null)
  const [photos, setPhotos] = useState([])
  const [isProcessing, setIsProcessing] = useState(false)

  const addPhotos = (newPhotos) => {
    setPhotos(prev => [...prev, ...newPhotos])
  }

  const removePhoto = (photoId) => {
    setPhotos(prev => prev.filter(photo => photo.id !== photoId))
  }

  const updatePhoto = (photoId, updates) => {
    setPhotos(prev => prev.map(photo => 
      photo.id === photoId ? { ...photo, ...updates } : photo
    ))
  }

  const value = {
    claims,
    setClaims,
    currentClaim,
    setCurrentClaim,
    photos,
    setPhotos,
    addPhotos,
    removePhoto,
    updatePhoto,
    isProcessing,
    setIsProcessing
  }

  return (
    <ClaimContext.Provider value={value}>
      {children}
    </ClaimContext.Provider>
  )
}