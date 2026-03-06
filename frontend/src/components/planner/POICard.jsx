import React from 'react'
import { MapPin, Star } from 'lucide-react'
import { Card } from '../common/Card'
import { TIME_SLOT_STYLES } from '../../utils/constants'

export function POICard({ poi, onSelect, isSelected = false }) {
  const slot = TIME_SLOT_STYLES[poi.timeSlot] || TIME_SLOT_STYLES.afternoon

  return (
    <Card
      hover
      className={`cursor-pointer border-l-4 ${slot.borderClass} ${isSelected ? 'ring-2 ring-primary-300' : ''}`}
      onClick={() => onSelect?.(poi)}
      aria-label={`POI ${poi.name}`}
    >
      <div className="mb-2 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-dark-900">{poi.name}</p>
          <div className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${slot.badgeClass}`}>
            {poi.timeSlot}
          </div>
        </div>
        <div className="inline-flex items-center gap-1 text-xs text-secondary-600">
          <Star className="h-3.5 w-3.5 fill-current" />
          <span>{poi.rating || 'N/A'}</span>
        </div>
      </div>

      <div className="inline-flex items-start gap-1 text-xs text-dark-600">
        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <p className="line-clamp-2">{poi.address}</p>
      </div>
    </Card>
  )
}

export default POICard
