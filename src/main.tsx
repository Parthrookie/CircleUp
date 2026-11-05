import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'
import { CommunityProvider } from './context/CommunityContext'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <CommunityProvider>
        <App />
      </CommunityProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
