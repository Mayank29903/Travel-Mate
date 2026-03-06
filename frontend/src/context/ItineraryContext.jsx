import React, { createContext, useContext, useMemo, useState } from 'react'

const ItineraryContext = createContext(undefined)

export function ItineraryProvider({ children }) {
  const [currentItinerary, setCurrentItinerary] = useState(null)
  const [selectedPOI, setSelectedPOI] = useState(null)

  const value = useMemo(
    () => ({
      currentItinerary,
      selectedPOI,
      setCurrentItinerary,
      setSelectedPOI,
      clearItinerary() {
        setCurrentItinerary(null)
        setSelectedPOI(null)
      },
    }),
    [currentItinerary, selectedPOI]
  )

  return <ItineraryContext.Provider value={value}>{children}</ItineraryContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useItineraryContext() {
  const context = useContext(ItineraryContext)
  if (!context) {
    throw new Error('useItineraryContext must be used within ItineraryProvider')
  }
  return context
}

export default ItineraryContext
