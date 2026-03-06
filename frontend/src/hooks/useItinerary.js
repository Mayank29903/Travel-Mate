import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createItinerary,
  generateItinerary,
  getItineraryById,
  getUserItineraries,
} from '../services/itineraryService'
import { useItineraryContext } from '../context/ItineraryContext'

export function useGenerateItinerary() {
  const { setCurrentItinerary } = useItineraryContext()
  return useMutation({
    mutationFn: generateItinerary,
    onSuccess: (itinerary) => {
      setCurrentItinerary(itinerary)
    },
  })
}

export function useSaveItinerary() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createItinerary,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['itineraries', 'mine'] })
    },
  })
}

export function useMyItineraries(page = 1, limit = 10) {
  return useQuery({
    queryKey: ['itineraries', 'mine', page, limit],
    queryFn: () => getUserItineraries(page, limit),
  })
}

export function useItineraryDetail(id) {
  return useQuery({
    queryKey: ['itineraries', id],
    queryFn: () => getItineraryById(id),
    enabled: Boolean(id),
  })
}

export default {
  useGenerateItinerary,
  useSaveItinerary,
  useMyItineraries,
  useItineraryDetail,
}
