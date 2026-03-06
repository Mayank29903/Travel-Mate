import React from 'react'
import { Layout } from '../components/layout/Layout'
import { Alert } from '../components/common/Alert'
import { Card } from '../components/common/Card'
import { TravelMap } from '../components/map/TravelMap'
import { useItineraryContext } from '../context/ItineraryContext'

export function MapView() {
  const { currentItinerary } = useItineraryContext()
  const [selectedPOI, setSelectedPOI] = React.useState(null)
  const firstDay = currentItinerary?.days?.[0]
  const center =
    currentItinerary?.destination?.coordinates || firstDay?.pois?.[0]?.coordinates || {
      lat: 40.7128,
      lng: -74.006,
    }

  return (
    <Layout>
      {currentItinerary ? (
        <Card className="p-0">
          <TravelMap
            center={center}
            pois={firstDay?.pois || []}
            route={firstDay?.route || null}
            selectedPOI={selectedPOI}
            onPOIClick={setSelectedPOI}
            className="min-h-[75vh]"
          />
        </Card>
      ) : (
        <Alert variant="info" message="Generate an itinerary to use full-screen map view." />
      )}
    </Layout>
  )
}

export default MapView
