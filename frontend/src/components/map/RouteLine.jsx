import React from 'react'
import { Polyline } from '@react-google-maps/api'

function decodePolyline(encoded = '') {
  if (!encoded) return []
  let index = 0
  let lat = 0
  let lng = 0
  const points = []

  while (index < encoded.length) {
    let shift = 0
    let result = 0
    let byte

    do {
      byte = encoded.charCodeAt(index++) - 63
      result |= (byte & 0x1f) << shift
      shift += 5
    } while (byte >= 0x20)
    const dlat = result & 1 ? ~(result >> 1) : result >> 1
    lat += dlat

    shift = 0
    result = 0
    do {
      byte = encoded.charCodeAt(index++) - 63
      result |= (byte & 0x1f) << shift
      shift += 5
    } while (byte >= 0x20)
    const dlng = result & 1 ? ~(result >> 1) : result >> 1
    lng += dlng

    points.push({ lat: lat / 1e5, lng: lng / 1e5 })
  }

  return points
}

export function RouteLine({ polyline }) {
  const path = React.useMemo(() => decodePolyline(polyline), [polyline])
  if (!path.length) return null

  return (
    <Polyline
      path={path}
      options={{ strokeColor: '#0ea5e9', strokeOpacity: 0.95, strokeWeight: 4, geodesic: true }}
    />
  )
}

export default RouteLine
