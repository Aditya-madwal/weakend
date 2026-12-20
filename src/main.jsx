import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/newsreader'
import '@fontsource-variable/jetbrains-mono'
import './index.css'
import App from './App'
import { LightboxProvider } from './components/media/Lightbox'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <LightboxProvider>
        <App />
      </LightboxProvider>
    </BrowserRouter>
  </StrictMode>,
)
