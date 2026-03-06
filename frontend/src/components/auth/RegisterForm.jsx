import React from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { Alert } from '../common/Alert'
import { Button } from '../common/Button'
import { Input } from '../common/Input'

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Enter a valid email'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Please confirm password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

export function RegisterForm() {
  const navigate = useNavigate()
  const { register: registerUser } = useAuth()
  const [formError, setFormError] = React.useState('')

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  })

  const onSubmit = async (values) => {
    setFormError('')
    const parsed = registerSchema.safeParse(values)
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
      await registerUser(parsed.data.name, parsed.data.email, parsed.data.password)
      toast.success('Account created')
      navigate('/planner', { replace: true })
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed'
      setFormError(message)
      toast.error(message)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" aria-label="Register form">
      {formError ? <Alert variant="error" message={formError} /> : null}

      <Input
        label="Name"
        id="name"
        required
        aria-required="true"
        error={errors.name?.message}
        {...register('name')}
      />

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
        type="password"
        autoComplete="new-password"
        required
        aria-required="true"
        error={errors.password?.message}
        {...register('password')}
      />

      <Input
        label="Confirm password"
        id="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        aria-required="true"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Creating account...' : 'Create account'}
      </Button>
    </form>
  )
}

export default RegisterForm
