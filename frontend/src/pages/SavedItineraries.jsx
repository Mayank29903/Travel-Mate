import React from 'react'
import { Link } from 'react-router-dom'
import { Layout } from '../components/layout/Layout'
import { Alert } from '../components/common/Alert'
import { Card } from '../components/common/Card'
import { Spinner } from '../components/common/Spinner'
import { useMyItineraries } from '../hooks/useItinerary'

export function SavedItineraries() {
  const { data, isLoading, error } = useMyItineraries()
  const itineraries = data?.items || []

  return (
    <Layout>
      <div className="space-y-4">
        <h1 className="text-xl font-semibold text-dark-900">Saved itineraries</h1>

        {isLoading ? <Spinner label="Loading itineraries..." /> : null}
        {error ? (
          <Alert variant="error" message={error.response?.data?.message || 'Failed to load itineraries'} />
        ) : null}

        {!isLoading && itineraries.length === 0 ? (
          <Alert variant="info" message="No saved itineraries yet." />
        ) : null}

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {itineraries.map((itinerary) => (
            <Card key={itinerary._id || itinerary.id} className="space-y-2">
              <h2 className="text-base font-semibold text-dark-900">{itinerary.title}</h2>
              <p className="text-sm text-dark-600">
                {itinerary.destination?.city} | {itinerary.dates?.totalDays || itinerary.days?.length} days
              </p>
              <Link
                to={`/itinerary/${itinerary._id || itinerary.id}`}
                className="text-sm font-medium text-primary-600 hover:text-primary-700"
              >
                View details
              </Link>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  )
}

export default SavedItineraries
