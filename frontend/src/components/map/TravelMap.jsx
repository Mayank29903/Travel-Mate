import React from 'react'
import { GoogleMap, InfoWindow, LoadScript, Marker, Polyline } from '@react-google-maps/api'
import { AlertTriangle, MapPin } from 'lucide-react'
import { hasFrontendGoogleMapsKey } from '../../utils/env'

const libraries = ['places']

const categoryColorMap = {
  museum: '#ef4444',
  food: '#f97316',
  nature: '#16a34a',
  shopping: '#3b82f6',
  historical: '#8b5cf6',
  religious: '#7c3aed',
  entertainment: '#ec4899',
  attraction: '#0ea5e9',
}

function decodePolyline(encoded = '') {
  if (!encoded) return []

  let index = 0
  let lat = 0
  let lng = 0
  const coordinates = []

  while (index < encoded.length) {
    let shift = 0
    let result = 0
    let byte

    do {
      byte = encoded.charCodeAt(index++) - 63
      result |= (byte & 0x1f) << shift
      shift += 5
    } while (byte >= 0x20)

    const deltaLat = result & 1 ? ~(result >> 1) : result >> 1
    lat += deltaLat

    shift = 0
    result = 0
    do {
      byte = encoded.charCodeAt(index++) - 63
      result |= (byte & 0x1f) << shift
      shift += 5
    } while (byte >= 0x20)

    const deltaLng = result & 1 ? ~(result >> 1) : result >> 1
    lng += deltaLng

    coordinates.push({ lat: lat / 1e5, lng: lng / 1e5 })
  }

  return coordinates
}

export function TravelMap({
  center = { lat: 40.7128, lng: -74.006 },
  zoom = 12,
  pois = [],
  route = null,
  selectedPOI = null,
  onPOIClick,
  onMapClick,
  className = '',
}) {
  const mapKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  const hasValidMapKey = hasFrontendGoogleMapsKey()
  const [loadError, setLoadError] = React.useState(false)
  const path = React.useMemo(() => decodePolyline(route?.polyline || ''), [route?.polyline])

  const markerIcon = React.useCallback((poi, isSelected) => {
    if (!window.google?.maps) return undefined
    const fillColor = isSelected ? '#be123c' : categoryColorMap[poi.category] || '#0ea5e9'

    return {
      path: window.google.maps.SymbolPath.CIRCLE,
      fillColor,
      fillOpacity: 1,
      strokeColor: '#ffffff',
      strokeWeight: 2,
      scale: isSelected ? 8 : 6,
    }
  }, [])

  if (!hasValidMapKey || loadError) {
    return (
      <div
        className={`min-h-[400px] overflow-hidden rounded-xl border border-dark-100 bg-gradient-to-br from-primary-50 to-secondary-50 p-4 ${className}`}
      >
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-dark-700">
          <AlertTriangle className="h-4 w-4 text-secondary-600" />
          Map preview mode
        </div>
        <p className="text-sm text-dark-600">
          Add a valid <code>VITE_GOOGLE_MAPS_API_KEY</code> in <code>frontend/.env</code> for live
          maps. Route and place data are still shown below.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {pois.slice(0, 6).map((poi) => (
            <div
              key={poi.placeId}
              className="rounded-xl border border-white/70 bg-white/80 p-3 shadow-sm backdrop-blur"
            >
              <p className="text-sm font-semibold text-dark-900">{poi.name}</p>
              <p className="mt-1 line-clamp-2 text-xs text-dark-600">{poi.address}</p>
              <div className="mt-2 inline-flex items-center gap-1 text-xs text-primary-700">
                <MapPin className="h-3.5 w-3.5" />
                {poi.coordinates?.lat?.toFixed?.(3)}, {poi.coordinates?.lng?.toFixed?.(3)}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <LoadScript googleMapsApiKey={mapKey} libraries={libraries} onError={() => setLoadError(true)}>
      <div className={`w-full overflow-hidden rounded-xl shadow-lg ${className}`}>
        <GoogleMap
          mapContainerStyle={{ width: '100%', minHeight: '400px', height: '100%' }}
          center={center}
          zoom={zoom}
          onClick={onMapClick}
          options={{
            streetViewControl: false,
            mapTypeControl: false,
            fullscreenControl: true,
            zoomControl: true,
          }}
        >
          {path.length > 0 ? (
            <Polyline
              path={path}
              options={{
                strokeColor: '#0ea5e9',
                strokeOpacity: 0.95,
                strokeWeight: 4,
                geodesic: true,
              }}
            />
          ) : null}

          {pois.map((poi) => {
            const isSelected = selectedPOI?.placeId === poi.placeId
            return (
              <Marker
                key={poi.placeId}
                position={poi.coordinates}
                onClick={() => onPOIClick?.(poi)}
                icon={markerIcon(poi, isSelected)}
              />
            )
          })}

          {selectedPOI ? (
            <InfoWindow position={selectedPOI.coordinates} onCloseClick={() => onPOIClick?.(null)}>
              <div className="max-w-xs">
                <h3 className="text-sm font-semibold text-dark-900">{selectedPOI.name}</h3>
                <p className="mt-1 text-xs text-dark-700">{selectedPOI.address}</p>
                <p className="mt-2 text-xs text-dark-700">
                  Rating: <span className="font-semibold">{selectedPOI.rating || 'N/A'}</span>
                </p>
              </div>
            </InfoWindow>
          ) : null}
        </GoogleMap>
      </div>
    </LoadScript>
  )
}

export default TravelMap
