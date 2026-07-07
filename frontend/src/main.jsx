import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { ThemeProvider } from './contexts/ThemeContext.jsx'
import { WorksheetProvider } from './contexts/WorksheetContext.jsx'
import { BrowserRouter, Routes, Route } from 'react-router-dom'


ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <WorksheetProvider>
        <BrowserRouter>
          <Routes>
            <Route path='/:chapterId/*' element={<App />} />
            <Route path='/' element={<App />} />
          </Routes>
        </BrowserRouter>
      </WorksheetProvider>
    </ThemeProvider>
  </React.StrictMode>,
)
