import { useState } from 'react';
import PassNGoCaptcha from './PassNGoCaptcha';
import './App.css';

function App() {
  const [theme, setTheme] = useState('dark');
  const [status, setStatus] = useState('Idle');

  return (
    <div style={{ minHeight: '100vh', padding: '40px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', backgroundColor: theme === 'dark' ? '#0b0c10' : '#f1f5f9', transition: 'background-color 0.3s ease' }}>
      <header style={{ textAlign: 'center', color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '800', margin: '0 0 8px 0' }}>Pass-N-Go CAPTCHA Demo</h1>
        <p style={{ margin: 0, opacity: 0.8 }}>Sleek, high-contrast, multi-step image verification system</p>
      </header>

      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <button
          type="button"
          onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: 'none',
            fontWeight: '600',
            cursor: 'pointer',
            backgroundColor: theme === 'dark' ? '#3b82f6' : '#2563eb',
            color: '#ffffff',
            boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)'
          }}
        >
          Toggle Theme: Current ({theme.toUpperCase()})
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', width: '100%', maxWidth: '400px' }}>
        <PassNGoCaptcha
          theme={theme}
          onSuccess={(token) => setStatus(`Solved! Token: ${token.substring(0, 16)}...`)}
          onError={(err) => setStatus(`Error: ${err.message}`)}
          onStepChange={(stepInfo) => setStatus(`Step ${stepInfo.step} of ${stepInfo.totalSteps}: ${stepInfo.instruction}`)}
          onReset={() => setStatus('Session reset')}
        />
      </div>

      <div style={{ padding: '8px 16px', borderRadius: '6px', backgroundColor: theme === 'dark' ? '#1e202e' : '#e2e8f0', color: theme === 'dark' ? '#94a3b8' : '#475569', fontSize: '13px', fontWeight: '500' }}>
        Status: {status}
      </div>
    </div>
  );
}

export default App;
