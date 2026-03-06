import React from 'react'
import { Marker } from '@react-google-maps/api'

export function CustomMarker({ poi, selected = false, onClick }) {
  if (!poi) return null

  const colorMap = {
    museum: '#ef4444',
    food: '#f97316',
    nature: '#16a34a',
    shopping: '#3b82f6',
    historical: '#8b5cf6',
    religious: '#7c3aed',
    entertainment: '#ec4899',
    attraction: '#0ea5e9',
  }

  const color = selected ? '#be123c' : colorMap[poi.category] || '#0ea5e9'
  const icon = window.google?.maps
    ? {
        path: window.google.maps.SymbolPath.CIRCLE,
        fillColor: color,
        fillOpacity: 1,
        strokeColor: '#fff',
        strokeWeight: 2,
        scale: selected ? 8 : 6,
      }
    : undefined

  return <Marker position={poi.coordinates} onClick={onClick} icon={icon} />
}

export default CustomMarker
