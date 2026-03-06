import React from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Alert } from '../common/Alert'
import { Button } from '../common/Button'
import { Input } from '../common/Input'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export function LoginForm() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [formError, setFormError] = React.useState('')
  const [showPassword, setShowPassword] = React.useState(false)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values) => {
    setFormError('')
    const parsed = loginSchema.safeParse(values)

    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0]
        if (field) {
          setError(field, { type: 'zod', message: issue.message })
        }
      })
      return
    }

    try {
      await login(parsed.data.email, parsed.data.password)
      toast.success('Welcome back')
      const targetPath = location.state?.from || '/planner'
      navigate(targetPath, { replace: true })
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed'
      setFormError(message)
      toast.error(message)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" aria-label="Login form">
      {formError ? <Alert variant="error" message={formError} /> : null}

      <Input
        label="Email"
        id="email"
        type="email"
        autoComplete="email"
        required
        aria-required="true"
        error={errors.email?.message}
        {...register('email')}
      />

      <Input
        label="Password"
        id="password"
        type={showPassword ? 'text' : 'password'}
        autoComplete="current-password"
        required
        aria-required="true"
        error={errors.password?.message}
        {...register('password')}
      />

      <div className="flex items-center justify-between gap-3 text-xs text-dark-600">
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-full border border-dark-200 bg-white px-2.5 py-1 hover:border-primary-200 hover:bg-primary-50"
          onClick={() => setShowPassword((value) => !value)}
        >
          {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {showPassword ? 'Hide password' : 'Show password'}
        </button>
        <span>Secure JWT login</span>
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Signing in...' : 'Login'}
      </Button>
    </form>
  )
}

export default LoginForm
