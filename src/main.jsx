import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)

// Test/demo hook (used by automated checks)
import('./lib/store').then((m) => { window.__zaba = m })
