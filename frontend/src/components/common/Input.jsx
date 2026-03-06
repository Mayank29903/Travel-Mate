import React from 'react'

export const Input = React.forwardRef(
  ({ label, id, error, className = '', required = false, ...props }, ref) => {
    const inputId = id || props.name
    const describedBy = error ? `${inputId}-error` : undefined

    return (
      <div className="w-full">
        {label ? (
          <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-dark-700">
            {label}
            {required ? <span className="text-rose-600"> *</span> : null}
          </label>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`h-12 w-full rounded-xl border border-dark-200 bg-white/95 px-3 text-base text-dark-900 shadow-sm outline-none transition-all duration-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-200 focus:shadow-[0_0_0_4px_rgba(14,165,233,0.14)] sm:h-11 sm:text-sm disabled:cursor-not-allowed disabled:bg-dark-50 ${
            error ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-200' : ''
          } ${className}`}
          {...props}
        />
        {error ? (
          <p id={describedBy} className="mt-1 text-xs text-rose-600">
            {error}
          </p>
        ) : null}
      </div>
    )
  }
)

Input.displayName = 'Input'

export default Input
