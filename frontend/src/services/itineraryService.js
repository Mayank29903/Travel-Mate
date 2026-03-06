import api from './api'
import { previewPlaces } from './placesService'

function buildDemoDay(date, dayNumber, pois) {
  return {
    date,
    dayNumber,
    pois,
    route: {
      polyline: '',
      distance: `${(2.4 + dayNumber * 0.8).toFixed(1)} km`,
      duration: `${85 + dayNumber * 15} min`,
      bounds: null,
      isFallback: true,
    },
    totalDuration: 240,
    totalDistance: `${(2.4 + dayNumber * 0.8).toFixed(1)} km`,
  }
}

function buildDemoItinerary(input, places = []) {
  const startDate = new Date(input?.dates?.startDate || new Date())
  const endDate = new Date(input?.dates?.endDate || new Date())
  const totalDays = Math.max(
    1,
    Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1
  )

  const safePlaces =
    places.length > 0
      ? places
      : [
          {
            placeId: 'demo-1',
            name: `${input.destination.city} Museum`,
            address: `${input.destination.city} Center`,
            rating: 4.5,
            category: 'museum',
            coordinates: { lat: 40.7128, lng: -74.006 },
            photos: [],
          },
          {
            placeId: 'demo-2',
            name: `${input.destination.city} Food Street`,
            address: `${input.destination.city} Old Town`,
            rating: 4.4,
            category: 'food',
            coordinates: { lat: 40.716, lng: -74.001 },
            photos: [],
          },
          {
            placeId: 'demo-3',
            name: `${input.destination.city} Riverfront`,
            address: `${input.destination.city} Riverside`,
            rating: 4.6,
            category: 'nature',
            coordinates: { lat: 40.709, lng: -74.011 },
            photos: [],
          },
        ]

  const slots = ['morning', 'afternoon', 'evening']
  const days = Array.from({ length: totalDays }).map((_, index) => {
    const date = new Date(startDate)
    date.setDate(startDate.getDate() + index)
    const dayPlaces = safePlaces.slice(0, Math.min(5, safePlaces.length)).map((place, placeIndex) => ({
      ...place,
      timeSlot: slots[placeIndex % slots.length],
      aiScore: 75 + placeIndex * 4,
    }))
    return buildDemoDay(date.toISOString(), index + 1, dayPlaces)
  })

  return {
    title: input.title || `${input.destination.city} Adventure`,
    destination: {
      city: input.destination.city,
      country: input.destination.country || '',
      coordinates: days[0]?.pois?.[0]?.coordinates || { lat: 40.7128, lng: -74.006 },
    },
    dates: {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      totalDays,
    },
    interests: input.interests || [],
    travelStyle: input.travelStyle || 'moderate',
    description: `Demo itinerary for ${input.destination.city}`,
    days,
    budget: {
      accommodation: totalDays * 100,
      food: totalDays * 40,
      activities: totalDays * 50,
      transportation: totalDays * 25,
      shopping: 75,
      total: totalDays * 215 + 75,
      currency: 'USD',
    },
    isPublic: Boolean(input.isPublic),
    _isDemo: true,
  }
}

export const generateItinerary = async (data) => {
  try {
    const response = await api.post('/itineraries/generate', data)
    return response.data?.itinerary || response.data?.data || response.data
  } catch {
    const places = await previewPlaces({
      destination: data.destination?.city || data.destination,
      interests: data.interests || [],
    })
    return buildDemoItinerary(data, places)
  }
}

export const createItinerary = async (data) => {
  const response = await api.post('/itineraries', data)
  return response.data?.data || response.data
}

export const getUserItineraries = async (page = 1, limit = 10) => {
  const response = await api.get('/itineraries', { params: { page, limit } })
  return {
    items: response.data?.data || response.data?.itineraries || [],
    pagination: response.data?.pagination,
  }
}

export const getPublicItineraries = async (params = {}) => {
  const response = await api.get('/itineraries/public', { params })
  return {
    items: response.data?.data || [],
    pagination: response.data?.pagination,
  }
}

export const getItineraryById = async (id) => {
  const response = await api.get(`/itineraries/${id}`)
  return response.data?.itinerary || response.data?.data || response.data
}

export const exportPDF = async (id) => {
  const response = await api.get(`/itineraries/${id}/export`, { responseType: 'blob' })
  return response.data
}
