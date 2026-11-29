import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { SignalsProvider } from './context/SignalsContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <SignalsProvider>
        <App />
      </SignalsProvider>
    </AuthProvider>
  </StrictMode>,
)
