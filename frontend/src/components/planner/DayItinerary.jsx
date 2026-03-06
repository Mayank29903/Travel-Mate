import React from 'react'
import toast from 'react-hot-toast'
import { Share2 } from 'lucide-react'
import { Card } from '../common/Card'
import { Button } from '../common/Button'
import { POICard } from './POICard'
import { formatDayDate } from '../../utils/formatters'

export function DayItinerary({ day, selectedPOI, onPOISelect, destination, itineraryTitle }) {
  const handleShare = async () => {
    const text = `${itineraryTitle} - Day ${day.dayNumber} in ${destination}\n${day.pois
      .map((poi, index) => `${index + 1}. ${poi.name}`)
      .join('\n')}`

    try {
      if (navigator.share) {
        await navigator.share({
          title: `${itineraryTitle} - Day ${day.dayNumber}`,
          text,
        })
      } else {
        await navigator.clipboard.writeText(text)
      }
      toast.success('Itinerary card shared')
    } catch {
      toast.error('Unable to share itinerary card')
    }
  }

  return (
    <Card className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-dark-900">Day {day.dayNumber}</h3>
          <p className="text-xs text-dark-600">{formatDayDate(day.date)}</p>
          <p className="text-xs text-dark-500">
            Route: {day.route?.distance || day.totalDistance || 'N/A'} |{' '}
            {day.route?.duration || 'No route'}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="inline-flex items-center gap-1"
          onClick={handleShare}
          aria-label={`Share day ${day.dayNumber} itinerary`}
        >
          <Share2 className="h-3.5 w-3.5" />
          Share
        </Button>
      </div>

      <div className="space-y-2">
        {day.pois?.map((poi) => (
          <POICard
            key={`${day.dayNumber}-${poi.placeId}`}
            poi={poi}
            onSelect={onPOISelect}
            isSelected={selectedPOI?.placeId === poi.placeId}
          />
        ))}
      </div>
    </Card>
  )
}

export default DayItinerary
