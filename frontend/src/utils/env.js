const PLACEHOLDER_TOKENS = ['YOUR_GOOGLE_MAPS_API_KEY_HERE', 'YOUR_API_KEY_HERE', 'changeme']

export function isPlaceholderValue(value) {
  if (!value) return true
  const normalized = String(value).trim()
  if (!normalized) return true
  return PLACEHOLDER_TOKENS.some((token) => normalized.includes(token))
}

export function hasFrontendGoogleMapsKey() {
  return !isPlaceholderValue(import.meta.env.VITE_GOOGLE_MAPS_API_KEY)
}

export function getApiBaseUrl() {
  return import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'
}

export function getBackendOriginFromApiBase() {
  const apiBase = getApiBaseUrl()
  try {
    const url = new URL(apiBase)
    return `${url.protocol}//${url.host}`
  } catch {
    return 'http://localhost:5000'
  }
}

export default {
  isPlaceholderValue,
  hasFrontendGoogleMapsKey,
  getApiBaseUrl,
  getBackendOriginFromApiBase,
}
