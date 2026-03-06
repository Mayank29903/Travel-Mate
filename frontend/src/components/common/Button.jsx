import React from 'react'

const baseClasses =
  'inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 hover:-translate-y-0.5 active:translate-y-0'

const variants = {
  primary:
    'bg-gradient-to-r from-primary-500 to-primary-700 text-white shadow-sm hover:from-primary-600 hover:to-primary-800 focus-visible:ring-primary-500',
  secondary:
    'bg-gradient-to-r from-secondary-400 to-secondary-500 text-dark-900 shadow-sm hover:from-secondary-500 hover:to-secondary-600 focus-visible:ring-secondary-500',
  outline:
    'border border-dark-200 bg-white/90 text-dark-800 hover:bg-white focus-visible:ring-dark-400',
  ghost:
    'text-dark-700 hover:bg-primary-50 focus-visible:ring-dark-400',
  danger:
    'bg-rose-600 text-white shadow-sm hover:bg-rose-700 focus-visible:ring-rose-500',
}

const sizes = {
  sm: 'h-9 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
}

export const Button = React.forwardRef(
  (
    {
      as: Comp = 'button',
      className = '',
      variant = 'primary',
      size = 'md',
      type = 'button',
      ...props
    },
    ref
  ) => {
    const classes = `${baseClasses} ${variants[variant] || variants.primary} ${
      sizes[size] || sizes.md
    } ${className}`.trim()

    const componentProps = Comp === 'button' ? { type } : {}

    return <Comp ref={ref} className={classes} {...componentProps} {...props} />
  }
)

Button.displayName = 'Button'

export default Button
