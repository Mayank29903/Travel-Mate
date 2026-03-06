import { getBackendOriginFromApiBase } from '../utils/env'

export async function getBackendHealth() {
  const baseOrigin = getBackendOriginFromApiBase()
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 2500)
  let response

  try {
    response = await fetch(`${baseOrigin}/health`, { signal: controller.signal })
  } finally {
    window.clearTimeout(timeout)
  }

  if (!response.ok) {
    throw new Error('Backend health check failed')
  }

  return response.json()
}

export default {
  getBackendHealth,
}
