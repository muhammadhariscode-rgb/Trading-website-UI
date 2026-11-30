import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary'
import { AuthProvider } from './context/AuthContext'
import { SignalsProvider } from './context/SignalsContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <SignalsProvider>
          <App />
        </SignalsProvider>
      </AuthProvider>
    </ErrorBoundary>
  </StrictMode>,
)
