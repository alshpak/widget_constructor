import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@ui5/webcomponents-react/dist/Assets.js'
import { ThemeProvider } from '@ui5/webcomponents-react'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
