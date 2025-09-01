import React, { useState } from 'react'
import { AppShell } from './components/AppShell'
import { Dashboard } from './components/Dashboard'
import { ClaimProvider } from './context/ClaimContext'
import { AuthProvider } from './context/AuthContext'
import { LoginForm } from './components/LoginForm'

function App() {
  return (
    <AuthProvider>
      <ClaimProvider>
        <AppContent />
      </ClaimProvider>
    </AuthProvider>
  )
}

function AppContent() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  if (!isAuthenticated) {
    return <LoginForm onLogin={() => setIsAuthenticated(true)} />
  }

  return (
    <AppShell>
      <Dashboard />
    </AppShell>
  )
}

export default App