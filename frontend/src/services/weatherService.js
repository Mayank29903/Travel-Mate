export async function getWeatherForDestination(coordinates) {
  if (typeof coordinates?.lat !== 'number' || typeof coordinates?.lng !== 'number') {
    return null
  }

  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.searchParams.set('latitude', String(coordinates.lat))
  url.searchParams.set('longitude', String(coordinates.lng))
  url.searchParams.set(
    'daily',
    'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'
  )
  url.searchParams.set('current', 'temperature_2m,wind_speed_10m')
  url.searchParams.set('timezone', 'auto')
  url.searchParams.set('forecast_days', '5')

  const response = await fetch(url.toString())
  if (!response.ok) {
    throw new Error('Weather service unavailable')
  }

  return response.json()
}

export default {
  getWeatherForDestination,
}
