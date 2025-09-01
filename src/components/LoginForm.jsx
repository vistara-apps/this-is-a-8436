import React, { useState } from 'react'
import { Camera, Shield, Zap, FileText } from 'lucide-react'

export function LoginForm({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    // Demo login - in production this would authenticate with backend
    onLogin()
  }

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <div className="max-w-4xl w-full grid md:grid-cols-2 gap-8 items-center">
        {/* Left side - Branding */}
        <div className="text-white space-y-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
              <Camera className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-bold">ClaimSnap</h1>
          </div>
          
          <h2 className="text-4xl font-semibold leading-tight">
            Instantly Organize Property Damage Photos for Faster Insurance Claims
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <Zap className="w-5 h-5" />
              <span>AI-Powered Photo Tagging & Sorting</span>
            </div>
            <div className="flex items-center space-x-3">
              <Shield className="w-5 h-5" />
              <span>Duplicate & Quality Flagging</span>
            </div>
            <div className="flex items-center space-x-3">
              <FileText className="w-5 h-5" />
              <span>Standardized Report Generation</span>
            </div>
          </div>
        </div>

        {/* Right side - Login Form */}
        <div className="bg-white rounded-lg p-8 shadow-xl">
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-text-primary">Welcome Back</h3>
            <p className="text-text-secondary mt-2">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="adjuster@insurance.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-primary text-white py-3 rounded-md font-medium hover:bg-blue-600 transition-colors"
            >
              Sign In
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-text-secondary">
              New to ClaimSnap?{' '}
              <button className="text-primary hover:underline">
                Start free trial
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}