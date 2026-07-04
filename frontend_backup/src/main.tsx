import React from 'react'
import {createRoot} from 'react-dom/client'
import './style.css'
import './App.css'
import App from './App'

console.log('Main.tsx loading...');

const container = document.getElementById('root')
console.log('Root container:', container);

if (!container) {
    document.body.innerHTML = '<div style="background: red; color: white; padding: 20px;">Root element not found!</div>';
} else {
    const root = createRoot(container!)
    
    root.render(
        <React.StrictMode>
            <App/>
        </React.StrictMode>
    )
}
