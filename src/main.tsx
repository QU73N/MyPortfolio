import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'

// Import order is load order: tokens define the custom properties, base consumes
// them for the reset and backdrop, utilities build the shared primitives on top.
// Component stylesheets are imported by their own components, after these.
import './style/tokens.css'
import './style/base.css'
import './style/utilities.css'

const container = document.getElementById('root')

// Fail loudly rather than letting a non-null assertion turn a missing mount
// point into an opaque "Cannot read properties of null" further down the stack.
if (!container) {
  throw new Error('Mount failed: #root is missing from index.html')
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
