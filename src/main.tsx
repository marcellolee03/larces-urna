import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

// Load the font before drawing the key labels into their canvas textures.
void document.fonts.load('700 16px "Space Grotesk"').catch(() => []).then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
})
