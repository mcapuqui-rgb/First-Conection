import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { getBrandLogoPath } from './data/site.js'
import './styles/tokens.css'
import './styles/global.css'

const logoPath = getBrandLogoPath()
const logoType = logoPath.endsWith('.svg') ? 'image/svg+xml' : 'image/png'
document.querySelectorAll('link[rel~="icon"]').forEach(icon => {
  icon.setAttribute('href', logoPath)
  icon.setAttribute('type', logoType)
})

createRoot(document.getElementById('root')).render(<App />)
