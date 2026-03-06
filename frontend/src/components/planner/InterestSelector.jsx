import React from 'react'
import { INTEREST_OPTIONS } from '../../utils/constants'

export function InterestSelector({ values = [], onToggle, error }) {
  return (
    <fieldset aria-describedby={error ? 'interests-error' : undefined}>
      <legend className="mb-2 text-sm font-medium text-dark-700">
        Interests <span className="text-rose-600">*</span>
      </legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {INTEREST_OPTIONS.map((interest) => {
          const checked = values.includes(interest.value)
          return (
            <label
              key={interest.value}
              className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                checked
                  ? 'border-primary-300 bg-primary-50 text-primary-700'
                  : 'border-dark-200 bg-white text-dark-700 hover:border-primary-200'
              }`}
            >
              <input
                type="checkbox"
                className="h-4 w-4 accent-primary-500"
                checked={checked}
                onChange={() => onToggle(interest.value)}
                aria-label={interest.label}
              />
              <span>{interest.label}</span>
            </label>
          )
        })}
      </div>
      {error ? (
        <p id="interests-error" className="mt-1 text-xs text-rose-600">
          {error}
        </p>
      ) : null}
    </fieldset>
  )
}

export default InterestSelector
