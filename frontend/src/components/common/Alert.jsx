import React from 'react'
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react'

const variants = {
  error: {
    classes:
      'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/40 dark:bg-rose-900/20 dark:text-rose-100',
    icon: AlertCircle,
  },
  warning: {
    classes:
      'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-100',
    icon: AlertTriangle,
  },
  success: {
    classes:
      'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-900/20 dark:text-emerald-100',
    icon: CheckCircle2,
  },
  info: {
    classes:
      'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-900/40 dark:bg-sky-900/20 dark:text-sky-100',
    icon: Info,
  },
}

export function Alert({
  title,
  children,
  message,
  variant = 'info',
  className = '',
  role = 'alert',
}) {
  const config = variants[variant] || variants.info
  const Icon = config.icon
  const body = message || children

  return (
    <div role={role} className={`rounded-lg border p-3 ${config.classes} ${className}`}>
      <div className="flex items-start gap-2">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          {title ? <p className="text-sm font-semibold">{title}</p> : null}
          {body ? <p className="text-sm leading-relaxed">{body}</p> : null}
        </div>
      </div>
    </div>
  )
}

export default Alert
