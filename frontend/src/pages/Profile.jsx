import React from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { Layout } from '../components/layout/Layout'
import { Alert } from '../components/common/Alert'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { Input } from '../components/common/Input'
import { useAuth } from '../context/AuthContext'
import { AVATAR_OPTIONS } from '../utils/constants'

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
})

export function Profile() {
  const { user, updateUser } = useAuth()
  const [avatar, setAvatar] = React.useState(user?.avatar || AVATAR_OPTIONS[0])
  const [error, setError] = React.useState('')

  const {
    register,
    handleSubmit,
    reset,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
    },
  })

  React.useEffect(() => {
    reset({
      name: user?.name || '',
    })
  }, [user, reset])

  const onSubmit = async (values) => {
    setError('')
    const parsed = profileSchema.safeParse(values)
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0]
        if (field) {
          setFieldError(field, { type: 'zod', message: issue.message })
        }
      })
      return
    }

    try {
      await updateUser({ name: parsed.data.name, avatar })
      toast.success('Profile updated')
    } catch (updateError) {
      const message = updateError.response?.data?.message || 'Failed to update profile'
      setError(message)
      toast.error(message)
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-2xl space-y-4">
        <h1 className="text-xl font-semibold text-dark-900">Profile</h1>

        <Card className="space-y-4">
          <h2 className="text-sm font-semibold text-dark-900">Avatar customization</h2>
          <div className="flex flex-wrap gap-2">
            {AVATAR_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setAvatar(option)}
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full border text-lg transition ${
                  avatar === option
                    ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-200'
                    : 'border-dark-200 bg-white hover:border-primary-300'
                }`}
                aria-label={`Select avatar ${option}`}
              >
                {option}
              </button>
            ))}
          </div>
        </Card>

        <Card>
          {error ? <Alert variant="error" message={error} className="mb-3" /> : null}
          <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
            <Input label="Display name" id="name" error={errors.name?.message} {...register('name')} />
            <p className="text-sm text-dark-600">
              Current email: <span className="font-medium">{user?.email || 'Unknown'}</span>
            </p>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Updating...' : 'Update profile'}
            </Button>
          </form>
        </Card>
      </div>
    </Layout>
  )
}

export default Profile
