import { AIRankingService } from './aiRankingService.js'
import { DirectionsService } from './googleMaps/directionsService.js'
import { DistanceMatrixService } from './googleMaps/distanceMatrixService.js'
import { ElevationService } from './googleMaps/elevationService.js'
import { GeocodingService } from './googleMaps/geocodingService.js'
import { PlacesService } from './googleMaps/placesService.js'
import { ItineraryService } from './itineraryService.js'
import { PDFService } from './pdfService.js'

export {
  PlacesService,
  DirectionsService,
  DistanceMatrixService,
  GeocodingService,
  ElevationService,
  AIRankingService,
  ItineraryService,
  PDFService,
}

export const services = {
  places: PlacesService,
  directions: DirectionsService,
  distanceMatrix: DistanceMatrixService,
  geocoding: GeocodingService,
  elevation: ElevationService,
  aiRanking: AIRankingService,
  itinerary: ItineraryService,
  pdf: PDFService,
}

export function checkServiceHealth() {
  return {
    healthy: true,
    services: {
      places: true,
      directions: true,
      geocoding: true,
      aiRanking: true,
      itinerary: true,
      pdf: true,
    },
  }
}

export default {
  ...services,
  checkServiceHealth,
}
