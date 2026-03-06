import React from 'react'
import { MapPin } from 'lucide-react'
import { Input } from '../common/Input'

export function LocationInput({ value, onChange, error }) {
  return (
    <div>
      <Input
        id="destination"
        name="destination"
        label="Destination"
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Enter a city (e.g. Paris, Tokyo)"
        aria-label="Destination city"
        error={error}
      />
      <div className="mt-1 inline-flex items-center gap-1 text-xs text-dark-500">
        <MapPin className="h-3.5 w-3.5" />
        City name or coordinates are accepted
      </div>
    </div>
  )
}

export default LocationInput
