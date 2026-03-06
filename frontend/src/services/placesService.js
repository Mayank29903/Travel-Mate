import api from './api'

const FALLBACK_PLACE_CATEGORIES = ['museum', 'food', 'nature', 'shopping', 'attraction']

function createFallbackPlaces(destination = 'Destination') {
  return [
    {
      placeId: 'demo-1',
      name: `${destination} Heritage Museum`,
      address: `Central ${destination}`,
      rating: 4.6,
      coordinates: { lat: 40.7128, lng: -74.006 },
      category: 'museum',
      photos: [],
    },
    {
      placeId: 'demo-2',
      name: `${destination} Street Food Market`,
      address: `Old Quarter, ${destination}`,
      rating: 4.5,
      coordinates: { lat: 40.716, lng: -74.001 },
      category: 'food',
      photos: [],
    },
    {
      placeId: 'demo-3',
      name: `${destination} Riverside Park`,
      address: `Riverfront Walk, ${destination}`,
      rating: 4.4,
      coordinates: { lat: 40.709, lng: -74.01 },
      category: 'nature',
      photos: [],
    },
    {
      placeId: 'demo-4',
      name: `${destination} Local Crafts Arcade`,
      address: `Art District, ${destination}`,
      rating: 4.3,
      coordinates: { lat: 40.714, lng: -74.012 },
      category: 'shopping',
      photos: [],
    },
    {
      placeId: 'demo-5',
      name: `${destination} Skyline Viewpoint`,
      address: `Sunset Hill, ${destination}`,
      rating: 4.7,
      coordinates: { lat: 40.719, lng: -74.008 },
      category: 'attraction',
      photos: [],
    },
  ].map((item, index) => ({
    ...item,
    category: FALLBACK_PLACE_CATEGORIES[index % FALLBACK_PLACE_CATEGORIES.length],
  }))
}

export const searchPlaces = async (params) => {
  try {
    const response = await api.get('/places/search', { params })
    return response.data?.pois || response.data?.data || []
  } catch {
    const destinationText = params?.location || params?.destination || 'Destination'
    return createFallbackPlaces(destinationText)
  }
}

export const getPlaceDetails = async (placeId) => {
  const response = await api.get(`/places/${placeId}`)
  return response.data?.place || response.data?.data || response.data
}

export const previewPlaces = async ({ destination, interests = [] }) => {
  const categories = interests.join(',')
  return searchPlaces({
    location: destination,
    interests: categories,
    radius: 8000,
    maxResults: 10,
  })
}

export default {
  searchPlaces,
  getPlaceDetails,
  previewPlaces,
}
