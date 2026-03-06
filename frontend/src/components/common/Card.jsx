import React from 'react'

export function Card({ className = '', hover = true, children, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-dark-100/80 bg-white/90 p-4 shadow-lg shadow-dark-100/50 backdrop-blur transition-all duration-200 ${
        hover ? 'hover:-translate-y-1 hover:shadow-xl hover:shadow-primary-100/60' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export default Card
