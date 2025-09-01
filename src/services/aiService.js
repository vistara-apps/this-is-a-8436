import OpenAI from 'openai'

// Initialize OpenAI client (requires API key in production)
const openai = new OpenAI({
  apiKey: process.env.VITE_OPENAI_API_KEY || 'demo-key',
  baseURL: "https://openrouter.ai/api/v1",
  dangerouslyAllowBrowser: true,
})

// Demo data for when API is not available
const DEMO_DAMAGE_TYPES = [
  'Water Damage', 'Fire Damage', 'Storm Damage', 'Impact Damage', 
  'Roof Damage', 'Structural Damage', 'Electrical Damage', 'Cosmetic Damage'
]

const DEMO_LOCATIONS = [
  'Kitchen', 'Living Room', 'Bedroom', 'Bathroom', 'Basement', 'Attic',
  'Exterior Front', 'Exterior Back', 'Roof', 'Garage', 'Hallway', 'Dining Room'
]

const DEMO_TAGS = [
  'ceiling', 'floor', 'wall', 'window', 'door', 'appliance', 'fixture',
  'pipe', 'electrical', 'insulation', 'drywall', 'wood', 'tile', 'carpet'
]

export async function processPhotosWithAI(files, claimId) {
  const processedPhotos = []

  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    
    try {
      // Create object URL for demo purposes
      const url = URL.createObjectURL(file)
      
      // In production, this would upload to storage and get the actual URL
      const photo = {
        id: `photo-${Date.now()}-${i}`,
        claimId,
        filename: file.name,
        url,
        originalFilename: file.name,
        uploadTimestamp: new Date().toISOString(),
        size: file.size,
        type: file.type,
        
        // AI-generated metadata (demo data)
        damageType: getRandomItem(DEMO_DAMAGE_TYPES),
        location: getRandomItem(DEMO_LOCATIONS),
        tags: getRandomTags(),
        qualityScore: Math.random() * 0.4 + 0.6, // 0.6-1.0
        isDuplicate: Math.random() < 0.1, // 10% chance
        reportIncluded: true,
        
        // Analysis results
        analysisComplete: true,
        confidence: Math.random() * 0.3 + 0.7, // 0.7-1.0
      }

      // Simulate AI processing delay
      await new Promise(resolve => setTimeout(resolve, 500))
      
      processedPhotos.push(photo)
    } catch (error) {
      console.error('Error processing photo:', file.name, error)
    }
  }

  // Simulate duplicate detection
  simulateDuplicateDetection(processedPhotos)
  
  return processedPhotos
}

export async function analyzePhotoWithAI(imageUrl) {
  try {
    // This would use GPT-4 Vision API in production
    const response = await openai.chat.completions.create({
      model: "google/gemini-2.0-flash-001",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Analyze this property damage photo. Identify the type of damage, location, and relevant tags for insurance purposes. Respond in JSON format with 'damageType', 'location', 'tags', and 'description' fields."
            },
            {
              type: "image_url",
              image_url: { url: imageUrl }
            }
          ]
        }
      ],
      max_tokens: 500
    })

    const analysis = JSON.parse(response.choices[0].message.content)
    return analysis
  } catch (error) {
    console.error('AI analysis failed, using demo data:', error)
    
    // Fallback to demo data
    return {
      damageType: getRandomItem(DEMO_DAMAGE_TYPES),
      location: getRandomItem(DEMO_LOCATIONS),
      tags: getRandomTags(),
      description: "AI analysis unavailable - demo data generated"
    }
  }
}

export async function detectDuplicates(photos) {
  // In production, this would use image similarity algorithms
  // For demo, we'll simulate duplicate detection
  const duplicates = []
  
  for (let i = 0; i < photos.length; i++) {
    for (let j = i + 1; j < photos.length; j++) {
      // Simulate similarity detection (demo logic)
      if (photos[i].filename.includes(photos[j].filename.split('.')[0]) ||
          photos[j].filename.includes(photos[i].filename.split('.')[0])) {
        duplicates.push({
          photo1: photos[i].id,
          photo2: photos[j].id,
          similarity: Math.random() * 0.3 + 0.7
        })
      }
    }
  }
  
  return duplicates
}

export function assessPhotoQuality(file) {
  // In production, this would analyze image quality metrics
  // For demo, we'll generate a random quality score
  const factors = {
    resolution: Math.random() * 0.3 + 0.7,
    brightness: Math.random() * 0.3 + 0.7,
    focus: Math.random() * 0.3 + 0.7,
    composition: Math.random() * 0.3 + 0.7
  }
  
  const overallScore = Object.values(factors).reduce((a, b) => a + b) / 4
  
  return {
    score: overallScore,
    factors,
    issues: overallScore < 0.7 ? ['Low quality detected'] : []
  }
}

// Helper functions
function getRandomItem(array) {
  return array[Math.floor(Math.random() * array.length)]
}

function getRandomTags() {
  const numTags = Math.floor(Math.random() * 4) + 1 // 1-4 tags
  const shuffled = [...DEMO_TAGS].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, numTags)
}

function simulateDuplicateDetection(photos) {
  // Mark some photos as duplicates for demo
  photos.forEach((photo, index) => {
    if (index > 0 && Math.random() < 0.1) { // 10% chance
      photo.isDuplicate = true
      photo.duplicateOf = photos[Math.floor(Math.random() * index)].id
    }
  })
}