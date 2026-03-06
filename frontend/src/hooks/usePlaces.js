import { useMutation } from '@tanstack/react-query'
import { searchPlaces } from '../services/placesService'

export function usePlaces() {
  return useMutation({
    mutationFn: searchPlaces,
  })
}

export default usePlaces
