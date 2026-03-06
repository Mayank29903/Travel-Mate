import React from 'react'
import { useParams } from 'react-router-dom'
import { Layout } from '../components/layout/Layout'
import { Alert } from '../components/common/Alert'
import { Card } from '../components/common/Card'
import { Spinner } from '../components/common/Spinner'
import { DayItinerary } from '../components/planner/DayItinerary'
import { TravelMap } from '../components/map/TravelMap'
import { useItineraryDetail } from '../hooks/useItinerary'

export function ItineraryDetail() {
  const { id } = useParams()
  const { data: itinerary, isLoading, error } = useItineraryDetail(id)
  const [dayNumber, setDayNumber] = React.useState(1)
  const [selectedPOI, setSelectedPOI] = React.useState(null)

  React.useEffect(() => {
    if (itinerary?.days?.[0]?.dayNumber) {
      setDayNumber(itinerary.days[0].dayNumber)
    }
  }, [itinerary])

  const day = itinerary?.days?.find((entry) => entry.dayNumber === dayNumber) || itinerary?.days?.[0]
  const center =
    itinerary?.destination?.coordinates || day?.pois?.[0]?.coordinates || { lat: 40.7128, lng: -74.006 }

  return (
    <Layout>
      {isLoading ? <Spinner label="Loading itinerary..." /> : null}
      {error ? (
        <Alert variant="error" message={error.response?.data?.message || 'Failed to load itinerary'} />
      ) : null}

      {itinerary ? (
        <div className="space-y-4">
          <Card>
            <h1 className="text-xl font-semibold text-dark-900">{itinerary.title}</h1>
            <p className="text-sm text-dark-600">
              {itinerary.destination?.city} | {itinerary.dates?.totalDays || itinerary.days?.length} days
            </p>
          </Card>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,0.9fr)]">
            <Card>
              <TravelMap
                center={center}
                pois={day?.pois || []}
                route={day?.route || null}
                selectedPOI={selectedPOI}
                onPOIClick={setSelectedPOI}
                className="min-h-[400px]"
              />
            </Card>

            <Card className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {itinerary.days?.map((entry) => (
                  <button
                    key={entry.dayNumber}
                    type="button"
                    onClick={() => setDayNumber(entry.dayNumber)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      dayNumber === entry.dayNumber
                        ? 'bg-primary-500 text-white'
                        : 'bg-dark-100 text-dark-700 hover:bg-primary-100'
                    }`}
                  >
                    Day {entry.dayNumber}
                  </button>
                ))}
              </div>
              {day ? (
                <DayItinerary
                  day={day}
                  selectedPOI={selectedPOI}
                  onPOISelect={setSelectedPOI}
                  destination={itinerary.destination?.city}
                  itineraryTitle={itinerary.title}
                />
              ) : (
                <Alert variant="info" message="No itinerary data available." />
              )}
            </Card>
          </div>
        </div>
      ) : null}
    </Layout>
  )
}

export default ItineraryDetail
