import React from 'react'
import { Input } from '../common/Input'

export function DateRangePicker({ startDate, endDate, onStartChange, onEndChange, errors = {} }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Input
        id="startDate"
        name="startDate"
        type="date"
        label="Start date"
        required
        value={startDate}
        onChange={(event) => onStartChange(event.target.value)}
        min={new Date().toISOString().split('T')[0]}
        aria-label="Trip start date"
        error={errors.startDate}
      />
      <Input
        id="endDate"
        name="endDate"
        type="date"
        label="End date"
        required
        value={endDate}
        onChange={(event) => onEndChange(event.target.value)}
        min={startDate || new Date().toISOString().split('T')[0]}
        aria-label="Trip end date"
        error={errors.endDate}
      />
    </div>
  )
}

export default DateRangePicker
