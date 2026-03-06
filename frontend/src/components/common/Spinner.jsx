import React from 'react'
import { Plane } from 'lucide-react'

export function Spinner({ label = 'Loading...', className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-2 ${className}`} role="status">
      <div className="relative h-12 w-12">
        <div className="absolute inset-0 rounded-full border-2 border-primary-200" />
        <div className="travel-spinner-ring absolute inset-0 rounded-full border-2 border-transparent border-t-primary-500 border-r-secondary-500" />
        <Plane className="travel-spinner-plane absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 text-primary-600" />
      </div>
      <p className="text-xs font-medium text-dark-600">{label}</p>
    </div>
  )
}

export default Spinner
