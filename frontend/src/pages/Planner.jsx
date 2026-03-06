import React from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useQuery } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { CheckCircle2, CloudSun, MapPin, Save, Sparkles, TriangleAlert } from 'lucide-react'
import { Layout } from '../components/layout/Layout'
import { Alert } from '../components/common/Alert'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { Spinner } from '../components/common/Spinner'
import { TravelMap } from '../components/map/TravelMap'
import {
  DateRangePicker,
  DayItinerary,
  InterestSelector,
  LocationInput,
} from '../components/planner'
import { useAuth } from '../context/AuthContext'
import { useGenerateItinerary, useSaveItinerary } from '../hooks/useItinerary'
import { useItineraryContext } from '../context/ItineraryContext'
import { previewPlaces } from '../services/placesService'
import { getBackendHealth } from '../services/systemService'
import { getWeatherForDestination } from '../services/weatherService'
import { formatWeatherCode } from '../utils/formatters'
import { TRAVEL_STYLE_OPTIONS } from '../utils/constants'
import { hasFrontendGoogleMapsKey } from '../utils/env'
import { plannerSchema } from '../utils/validators'

const confettiPalette = ['#06b6d4', '#f97316', '#8b5cf6', '#22c55e', '#f43f5e']

function ConfettiBurst({ active }) {
  if (!active) return null
  return (
    <div className="confetti-wrap">
      {Array.from({ length: 32 }).map((_, index) => (
        <span
          key={index}
          className="confetti-piece"
          style={{
            left: `${(index % 8) * 12 + 5}%`,
            top: `${Math.floor(index / 8) * 10 + 45}%`,
            backgroundColor: confettiPalette[index % confettiPalette.length],
            '--confetti-x': `${(index % 2 === 0 ? 1 : -1) * (10 + (index % 5) * 8)}px`,
          }}
        />
      ))}
    </div>
  )
}

export function Planner() {
  const { isAuthenticated } = useAuth()
  const { currentItinerary, setCurrentItinerary } = useItineraryContext()
  const generateMutation = useGenerateItinerary()
  const saveMutation = useSaveItinerary()
  const [selectedPOI, setSelectedPOI] = React.useState(null)
  const [activeDay, setActiveDay] = React.useState(1)
  const [showConfetti, setShowConfetti] = React.useState(false)

  const {
    control,
    register,
    setValue,
    setError,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      destination: '',
      startDate: '',
      endDate: '',
      interests: [],
      travelStyle: 'moderate',
      isPublic: false,
    },
  })

  React.useEffect(() => {
    register('destination')
    register('startDate')
    register('endDate')
    register('interests')
    register('travelStyle')
    register('isPublic')
  }, [register])

  const values =
    useWatch({ control }) || {
      destination: '',
      startDate: '',
      endDate: '',
      interests: [],
      travelStyle: 'moderate',
      isPublic: false,
    }

  const itinerary = currentItinerary
  const days = itinerary?.days || []
  const currentDay = days.find((day) => day.dayNumber === activeDay) || days[0]
  const mapPOIs = currentDay?.pois || []
  const mapRoute = currentDay?.route || null
  const center =
    itinerary?.destination?.coordinates || mapPOIs[0]?.coordinates || { lat: 40.7128, lng: -74.006 }
  const frontendMapsReady = hasFrontendGoogleMapsKey()

  const healthQuery = useQuery({
    queryKey: ['backend-health'],
    queryFn: getBackendHealth,
    retry: 0,
    staleTime: 60 * 1000,
  })

  const backendOnline = healthQuery.isSuccess && healthQuery.data?.status === 'OK'
  const backendMapsReady = Boolean(healthQuery.data?.googleMapsConfigured)

  const previewPlacesQuery = useQuery({
    queryKey: ['places-preview', values.destination, values.interests?.join(',')],
    queryFn: () =>
      previewPlaces({
        destination: values.destination,
        interests: values.interests,
      }),
    enabled: Boolean(values.destination && values.destination.length >= 2),
  })

  const weatherQuery = useQuery({
    queryKey: ['weather', itinerary?.destination?.coordinates?.lat, itinerary?.destination?.coordinates?.lng],
    queryFn: () => getWeatherForDestination(itinerary.destination.coordinates),
    enabled: Boolean(itinerary?.destination?.coordinates?.lat && itinerary?.destination?.coordinates?.lng),
  })

  const onToggleInterest = (interest) => {
    const existing = values.interests || []
    const next = existing.includes(interest)
      ? existing.filter((item) => item !== interest)
      : [...existing, interest]
    setValue('interests', next, { shouldValidate: true })
  }

  const onSubmit = async (formValues) => {
    const parsed = plannerSchema.safeParse(formValues)
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0]
        if (field) {
          setError(field, { type: 'zod', message: issue.message })
        }
      })
      return
    }

    try {
      const payload = {
        destination: { city: parsed.data.destination },
        dates: { startDate: parsed.data.startDate, endDate: parsed.data.endDate },
        interests: parsed.data.interests,
        travelStyle: parsed.data.travelStyle,
        title: `${parsed.data.destination} Adventure`,
        isPublic: parsed.data.isPublic,
      }

      const generated = await generateMutation.mutateAsync(payload)
      setCurrentItinerary(generated)
      setSelectedPOI(null)
      setActiveDay(1)
      setShowConfetti(true)
      window.setTimeout(() => setShowConfetti(false), 1400)
      if (generated?._isDemo) {
        toast.success('Demo itinerary generated. Add Google Maps keys for live data.')
      } else {
        toast.success('Itinerary generated successfully')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate itinerary')
    }
  }

  const handleSave = async () => {
    if (!itinerary) return
    try {
      await saveMutation.mutateAsync(itinerary)
      toast.success('Itinerary saved')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save itinerary')
    }
  }

  return (
    <Layout>
      <div className="relative space-y-4">
        <ConfettiBurst active={showConfetti} />

        <Card className="space-y-4 border-primary-100/80 bg-gradient-to-br from-white to-primary-50/50">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h1 className="text-xl font-semibold text-dark-900">Build your itinerary</h1>
              <p className="text-sm text-dark-600">
                Discover places first, then generate a day-by-day route with maps and weather.
              </p>
            </div>
            {itinerary && isAuthenticated ? (
              <Button
                variant="secondary"
                className="inline-flex items-center gap-2"
                onClick={handleSave}
                disabled={saveMutation.isPending}
              >
                <Save className="h-4 w-4" />
                {saveMutation.isPending ? 'Saving...' : 'Save itinerary'}
              </Button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div
              className={`rounded-xl border px-3 py-2 text-xs ${
                frontendMapsReady
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              Frontend maps key: {frontendMapsReady ? 'Ready' : 'Demo mode'}
            </div>
            <div
              className={`rounded-xl border px-3 py-2 text-xs ${
                backendOnline
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-rose-200 bg-rose-50 text-rose-800'
              }`}
            >
              Backend API: {backendOnline ? 'Connected' : 'Offline'}
            </div>
            <div
              className={`rounded-xl border px-3 py-2 text-xs ${
                backendMapsReady
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              Backend Google key: {backendMapsReady ? 'Ready' : 'Fallback data'}
            </div>
          </div>
          {!backendOnline || !frontendMapsReady ? (
            <div className="inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              <TriangleAlert className="h-4 w-4" />
              Set keys and run backend to unlock live maps and places.
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
              <CheckCircle2 className="h-4 w-4" />
              Live APIs detected.
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} aria-label="Planner form">
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              <LocationInput
                value={values.destination}
                onChange={(value) => setValue('destination', value, { shouldValidate: true })}
                error={errors.destination?.message}
              />
              <div>
                <label htmlFor="travelStyle" className="mb-1.5 block text-sm font-medium text-dark-700">
                  Travel style
                </label>
                <select
                  id="travelStyle"
                  value={values.travelStyle}
                  onChange={(event) => setValue('travelStyle', event.target.value, { shouldValidate: true })}
                  className="h-11 w-full rounded-lg border border-dark-200 bg-white px-3 text-sm text-dark-900 shadow-sm focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-200"
                  aria-label="Travel style"
                >
                  {TRAVEL_STYLE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <DateRangePicker
              startDate={values.startDate}
              endDate={values.endDate}
              onStartChange={(value) => setValue('startDate', value, { shouldValidate: true })}
              onEndChange={(value) => setValue('endDate', value, { shouldValidate: true })}
              errors={{
                startDate: errors.startDate?.message,
                endDate: errors.endDate?.message,
              }}
            />

            <InterestSelector
              values={values.interests}
              onToggle={onToggleInterest}
              error={errors.interests?.message}
            />

            <label className="inline-flex items-center gap-2 text-sm text-dark-700">
              <input
                type="checkbox"
                checked={Boolean(values.isPublic)}
                onChange={(event) => setValue('isPublic', event.target.checked)}
                className="h-4 w-4 accent-primary-500"
              />
              Make itinerary public
            </label>

            <Button type="submit" className="w-full sm:w-auto" disabled={generateMutation.isPending}>
              {generateMutation.isPending ? 'Generating itinerary...' : 'Generate itinerary'}
            </Button>
          </form>
        </Card>

        <Card className="border-secondary-100/80 bg-gradient-to-br from-white to-secondary-50/40">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 text-base font-semibold text-dark-900">
              <Sparkles className="h-4 w-4 text-secondary-500" />
              Place preview
            </h2>
            {values.destination ? (
              <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-dark-600 ring-1 ring-dark-100">
                {values.destination}
              </span>
            ) : null}
          </div>

          {!values.destination ? (
            <Alert variant="info" message="Add a destination to preview suggested places." />
          ) : null}
          {previewPlacesQuery.isLoading ? <Spinner label="Finding places..." /> : null}
          {previewPlacesQuery.data?.length ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {previewPlacesQuery.data.slice(0, 6).map((place) => (
                <div
                  key={place.placeId}
                  className="rounded-xl border border-white/70 bg-white/80 p-3 shadow-sm backdrop-blur"
                >
                  <p className="text-sm font-semibold text-dark-900">{place.name}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-dark-600">{place.address}</p>
                  <div className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary-700">
                    <MapPin className="h-3.5 w-3.5" />
                    {place.category}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </Card>

        {generateMutation.isPending ? (
          <Card className="py-16">
            <Spinner label="Planning your route..." />
          </Card>
        ) : null}

        {generateMutation.error ? (
          <Alert
            variant="error"
            title="Generation failed"
            message={generateMutation.error?.response?.data?.message || generateMutation.error?.message}
          />
        ) : null}

        {itinerary ? (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,0.9fr)]">
            <Card className="space-y-3 border-primary-100/70 bg-white/90">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-dark-900">
                  {itinerary.title} ({itinerary.destination?.city})
                </h2>
                <p className="text-xs text-dark-600">
                  {itinerary.dates?.totalDays || days.length} day itinerary
                </p>
              </div>
              <TravelMap
                center={center}
                pois={mapPOIs}
                route={mapRoute}
                selectedPOI={selectedPOI}
                onPOIClick={setSelectedPOI}
                className="min-h-[400px]"
              />
            </Card>

            <div className="space-y-3">
              <Card className="border-secondary-100/70 bg-white/90">
                <div className="mb-2 flex items-center gap-2">
                  <CloudSun className="h-4 w-4 text-secondary-600" />
                  <h3 className="text-sm font-semibold text-dark-900">Destination weather</h3>
                </div>
                {weatherQuery.isLoading ? <Spinner label="Loading weather..." /> : null}
                {weatherQuery.error ? (
                  <Alert variant="warning" message="Weather unavailable right now." />
                ) : null}
                {weatherQuery.data?.current ? (
                  <div className="text-sm text-dark-700">
                    <p>
                      Current: {Math.round(weatherQuery.data.current.temperature_2m)}°C, wind{' '}
                      {Math.round(weatherQuery.data.current.wind_speed_10m)} km/h
                    </p>
                    {weatherQuery.data.daily?.weather_code?.[0] !== undefined ? (
                      <p className="mt-1 text-xs text-dark-600">
                        Today: {formatWeatherCode(weatherQuery.data.daily.weather_code[0])}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </Card>

              <Card className="border-primary-100/70 bg-white/90">
                <div className="mb-2 flex flex-wrap gap-2">
                  {days.map((day) => (
                    <button
                      key={day.dayNumber}
                      type="button"
                      onClick={() => setActiveDay(day.dayNumber)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                        activeDay === day.dayNumber
                          ? 'bg-primary-500 text-white'
                          : 'bg-dark-100 text-dark-700 hover:bg-primary-100'
                      }`}
                    >
                      Day {day.dayNumber}
                    </button>
                  ))}
                </div>
                {currentDay ? (
                  <DayItinerary
                    day={currentDay}
                    selectedPOI={selectedPOI}
                    onPOISelect={setSelectedPOI}
                    destination={itinerary.destination?.city}
                    itineraryTitle={itinerary.title}
                  />
                ) : (
                  <Alert variant="info" message="No day plan available yet." />
                )}
              </Card>
            </div>
          </div>
        ) : null}
      </div>
    </Layout>
  )
}

export default Planner


