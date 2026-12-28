import React from 'react'
import { createRoot } from 'react-dom/client'
import Home from './home/Home.jsx'
import './home/home.css'

createRoot(document.getElementById('root')).render(<Home />)

/* A link here from another page (/#join) lands before the page is painted, and
   rendering replaces the element the browser had scrolled to. */
if (location.hash) {
  requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView())
}
