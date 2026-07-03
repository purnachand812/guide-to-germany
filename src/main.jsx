import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App'
import { initNativeShell } from './native'

initNativeShell()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
