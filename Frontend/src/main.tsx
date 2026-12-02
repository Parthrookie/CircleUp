import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import AppToaster from "./components/ui/AppToaster";
import App from './App'
import './index.css'

import { AuthProvider } from './context/AuthContext'
import { CommunityProvider } from './context/CommunityContext'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CommunityProvider>
          <App />
        </CommunityProvider>
      </AuthProvider>

     <AppToaster />
    </BrowserRouter>
  </React.StrictMode>,
)