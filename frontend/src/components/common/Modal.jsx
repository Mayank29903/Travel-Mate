import React from 'react'
import { X } from 'lucide-react'
import { Button } from './Button'

export function Modal({ open, title, children, onClose }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-900/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-4 shadow-2xl">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-dark-900">{title}</h2>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Close modal"
            onClick={onClose}
            className="px-2"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  )
}

export default Modal
