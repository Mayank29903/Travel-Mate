import React from 'react'
import { Link } from 'react-router-dom'
import { Layout } from '../components/layout/Layout'
import { Button } from '../components/common/Button'

export function NotFound() {
  return (
    <Layout>
      <div className="mx-auto max-w-xl rounded-2xl border border-dark-100 bg-white p-8 text-center">
        <h1 className="text-3xl font-bold text-dark-900">404</h1>
        <p className="mt-2 text-sm text-dark-600">The page you requested was not found.</p>
        <Link to="/" className="mt-4 inline-block">
          <Button>Go home</Button>
        </Link>
      </div>
    </Layout>
  )
}

export default NotFound
