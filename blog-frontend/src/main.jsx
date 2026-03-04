import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { GoogleOAuthProvider } from '@react-oauth/google';

/**
 * VITE ENVIRONMENT VARIABLES:
 * This code uses Vite's environment variable system.
 * The errors shown in the preview window (like "Could not resolve") are expected
 * because this preview cannot see your local project files or your installed node_modules.
 */

// Using a standard check for the Vite environment variable
const GOOGLE_CLIENT_ID = import.meta.env ? import.meta.env.VITE_GOOGLE_CLIENT_ID : null;

const rootElement = document.getElementById('root');

if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <StrictMode>
      {GOOGLE_CLIENT_ID ? (
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
          <App />
        </GoogleOAuthProvider>
      ) : (
        <div style={{ 
          padding: '40px', 
          textAlign: 'center', 
          fontFamily: 'sans-serif',
          background: '#f8fafc',
          color: '#1e293b',
          borderRadius: '12px',
          margin: '20px',
          border: '1px solid #e2e8f0'
        }}>
          <h2 style={{ color: '#e11d48' }}>Google Auth Missing</h2>
          <p>The <code>VITE_GOOGLE_CLIENT_ID</code> is currently undefined.</p>
          <div style={{ 
            textAlign: 'left', 
            background: '#fff', 
            padding: '15px', 
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            display: 'inline-block'
          }}>
            1. Edit your frontend <code>.env</code> file.<br/>
            2. Add <code>VITE_GOOGLE_CLIENT_ID=your_id_here</code><br/>
            3. Restart your terminal (<code>npm run dev</code>).
          </div>
        </div>
      )}
    </StrictMode>
  );
}