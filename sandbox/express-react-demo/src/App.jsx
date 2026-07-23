import { useState } from 'react';
import { PassNGoCaptcha } from 'pass-n-go-client';
import PracticalFlowDemo from './components/PracticalFlowDemo';

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [activeDemo, setActiveDemo] = useState('form'); // 'form' (Part 2) or 'flow' (Part 3)
  const [codeTab, setCodeTab] = useState('install'); // 'install' | 'backend' | 'frontend'
  const [copied, setCopied] = useState(false);

  // Form Demo State
  const [name, setName] = useState('Developer Jane');
  const [message, setMessage] = useState('Securing my app with Pass-N-Go!');
  const [captchaToken, setCaptchaToken] = useState(null);
  const [apiResponse, setApiResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  // Hero Live Preview State
  const [heroCaptchaToken, setHeroCaptchaToken] = useState(null);
  const [heroResetKey, setHeroResetKey] = useState(0);

  const isDark = theme === 'dark';

  const handleFormSubmit = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setApiResponse(null);

    try {
      const res = await fetch('/api/protected-submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-captcha-token': captchaToken || ''
        },
        body: JSON.stringify({ username: name, message })
      });

      const data = await res.json();
      setApiResponse({
        status: res.status,
        statusText: res.statusText,
        ok: res.ok,
        data
      });
    } catch (err) {
      setApiResponse({
        status: 500,
        statusText: 'Network Error',
        ok: false,
        data: { error: err.message }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBypassTest = async () => {
    setLoading(true);
    setApiResponse(null);

    try {
      const res = await fetch('/api/protected-submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username: name, message: 'Attacking endpoint without token' })
      });

      const data = await res.json();
      setApiResponse({
        status: res.status,
        statusText: res.statusText,
        ok: res.ok,
        data
      });
    } catch (err) {
      setApiResponse({
        status: 500,
        statusText: 'Network Error',
        ok: false,
        data: { error: err.message }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy to clipboard', err);
    }
  };

  const codeSnippets = {
    install: `npm install pass-n-go-server pass-n-go-client`,
    backend: `import express from 'express';
import { configureCaptcha, protectRoute } from 'pass-n-go-server';

const app = express();

// 1. Mount the CAPTCHA API endpoints
app.use('/api/captcha', configureCaptcha());

// 2. Protect any form submission or API route
app.post('/api/submit', protectRoute, (req, res) => {
  res.json({ success: true, message: 'Access granted!' });
});`,
    frontend: `import { useState } from 'react';
import { PassNGoCaptcha } from 'pass-n-go-client';

export default function App() {
  const [token, setToken] = useState(null);

  return (
    <form>
      <PassNGoCaptcha onSuccess={(token) => setToken(token)} />
      <button disabled={!token}>Submit</button>
    </form>
  );
}`
  };

  return (
    <div
      className={isDark ? 'png-theme-dark' : 'png-theme-light'}
      style={{
        width: '100%',
        minHeight: '100vh',
        backgroundColor: isDark ? '#0a0a0c' : '#f5f5f7',
        color: isDark ? '#f5f5f7' : '#1d1d1f',
        padding: '32px 20px 80px 20px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '48px',
        position: 'relative',
        transition: 'background-color 0.3s ease, color 0.3s ease'
      }}
    >
      {/* Ambient gradient mesh background */}
      <div className="ambient-bg" />

      {/* Sleek Top Navigation Bar */}
      <nav
        className="mac-glass demo-nav"
        style={{
          width: '100%',
          maxWidth: '920px',
          padding: '12px 24px',
          borderRadius: '9999px',
          backgroundColor: isDark ? 'rgba(28, 28, 32, 0.7)' : 'rgba(255, 255, 255, 0.85)',
          border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.08)'),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 10,
          boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.3)' : '0 2px 10px rgba(0,0,0,0.04)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={isDark ? '#2997ff' : '#0071e3'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          <span style={{ fontWeight: '700', fontSize: '16px', letterSpacing: '-0.02em', color: isDark ? '#ffffff' : '#1d1d1f' }}>Pass-N-Go</span>
          <span
            style={{
              fontSize: '11px',
              fontWeight: '600',
              padding: '2px 8px',
              borderRadius: '9999px',
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)',
              color: isDark ? '#a1a1a6' : '#515154'
            }}
          >
            v1.0
          </span>
        </div>

        <div className="demo-nav-links" style={{ display: 'flex', alignItems: 'center', gap: '16px', marginLeft: 'auto' }}>
          <a
            href="#demos"
            style={{
              textDecoration: 'none',
              fontSize: '13px',
              fontWeight: '500',
              color: isDark ? '#a1a1a6' : '#515154',
              transition: 'color 0.2s'
            }}
          >
            Interactive Demos
          </a>

          <button
            type="button"
            className="mac-button"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            style={{
              padding: '6px 14px',
              border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.12)'),
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#ffffff',
              color: isDark ? '#f5f5f7' : '#1d1d1f',
              fontSize: '13px',
              boxShadow: isDark ? 'none' : '0 1px 3px rgba(0,0,0,0.08)'
            }}
          >
            {isDark ? '☀️ Light' : '🌙 Dark'}
          </button>
        </div>
      </nav>

      {/* PART 1: OVERVIEW & INSTALLATION INSTRUCTIONS (TOP ON LOAD) */}
      <section
        id="overview"
        style={{
          width: '100%',
          maxWidth: '920px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '24px',
          zIndex: 1
        }}
      >
        {/* Side-by-Side Hero Row: Title & Text (Left), Live CAPTCHA Preview (Right) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '32px',
            alignItems: 'center',
            width: '100%',
            marginTop: '8px'
          }}
        >
          {/* Left Column: Pill, Title, Description, & Tech Stack */}
          <div
            className="hero-text-col"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              textAlign: 'left',
              gap: '14px'
            }}
          >
            <div
              className="animate-in"
              style={{
                padding: '5px 14px',
                borderRadius: '9999px',
                backgroundColor: isDark ? 'rgba(0, 113, 227, 0.15)' : '#e8f2fe',
                border: '1px solid ' + (isDark ? 'rgba(0, 113, 227, 0.3)' : 'rgba(0, 113, 227, 0.2)'),
                color: isDark ? '#2997ff' : '#0071e3',
                fontSize: '12px',
                fontWeight: '600',
                letterSpacing: '0.01em'
              }}
            >
              ✨ Open-Source CAPTCHA Middleware
            </div>

            <h1
              className="demo-title animate-in animate-in-delay-1"
              style={{
                fontSize: '38px',
                fontWeight: '800',
                letterSpacing: '-0.03em',
                lineHeight: '1.2',
                color: isDark ? '#ffffff' : '#1d1d1f',
                margin: 0
              }}
            >
              Pass-N-Go <br />
              <span className="hero-gradient-text">Human-first bot protection for modern apps.</span>
            </h1>

            <p
              className="demo-desc animate-in animate-in-delay-2"
              style={{
                fontSize: '15px',
                color: isDark ? '#a1a1a6' : '#515154',
                lineHeight: '1.6',
                margin: 0
              }}
            >
              Drop-in CAPTCHA middleware for Express and React — accessible, privacy-respecting, and built on dynamic canvas rendering. Three lines of code. Zero trackers.
            </p>

            {/* Tech Stack Showcase - Left Aligned */}
            <div
              className="demo-techstack-container animate-in animate-in-delay-3"
              style={{
                marginTop: '6px',
                alignItems: 'flex-start',
                marginBottom: 0
              }}
            >
              <span className="techstack-label" style={{ fontSize: '10px' }}>POWERED BY</span>
              <div className="techstack-badges" style={{ justifyContent: 'flex-start', gap: '8px' }}>
                <span className="tech-badge" style={{ fontSize: '12px', padding: '4px 10px' }}>🟢 Node.js</span>
                <span className="tech-badge" style={{ fontSize: '12px', padding: '4px 10px' }}>⚡ Express</span>
                <span className="tech-badge" style={{ fontSize: '12px', padding: '4px 10px' }}>🎨 Canvas</span>
                <span className="tech-badge" style={{ fontSize: '12px', padding: '4px 10px' }}>🍃 MongoDB</span>
                <span className="tech-badge" style={{ fontSize: '12px', padding: '4px 10px' }}>◭ Prisma</span>
                <span className="tech-badge" style={{ fontSize: '12px', padding: '4px 10px' }}>⚛️ React</span>
              </div>
            </div>
          </div>

          {/* Right Column: Compact Hero Live Preview Card */}
          <div
            className="mac-glass mac-card animate-in animate-in-delay-2 hero-preview-col"
            style={{
              width: '100%',
              maxWidth: '340px',
              justifySelf: 'flex-end',
              backgroundColor: isDark ? 'rgba(22, 22, 26, 0.85)' : '#ffffff',
              border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.1)'),
              boxShadow: isDark ? '0 12px 28px rgba(0, 0, 0, 0.35)' : '0 8px 20px rgba(0, 0, 0, 0.05)',
              borderRadius: '16px',
              overflow: 'hidden',
              textAlign: 'center'
            }}
          >
            {/* Mac Window Header Bar */}
            <div
              className="mac-window-header"
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '8px 14px',
                backgroundColor: isDark ? 'rgba(32, 32, 38, 0.7)' : '#f2f2f7',
                borderBottom: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)')
              }}
            >
              <div className="mac-traffic-lights" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginRight: '12px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#ff5f56' }} />
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#ffbd2e' }} />
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#27c93f' }} />
              </div>
              <span style={{ fontSize: '12px', fontWeight: '600', color: isDark ? '#a1a1a6' : '#515154' }}>Live CAPTCHA Preview</span>
            </div>
            <div style={{ padding: '16px 12px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
              <PassNGoCaptcha 
                key={heroResetKey}
                theme={theme} 
                onSuccess={(token) => setHeroCaptchaToken(token)} 
              />
              {heroCaptchaToken && (
                <button 
                  onClick={() => {
                    setHeroCaptchaToken(null);
                    setHeroResetKey(k => k + 1);
                  }}
                  style={{
                    marginTop: '12px',
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: isDark ? '#0071e3' : '#0071e3',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <span>↻</span> Reset Demo
                </button>
              )}
            </div>
          </div>
        </div>

        {/* CODE SNIPPET ELEMENT WITH LIGHT MODE FRIENDLY BG & TABS */}
        <div
          className="mac-glass mac-card animate-in animate-in-delay-4"
          style={{
            width: '100%',
            maxWidth: '740px',
            backgroundColor: isDark ? 'rgba(22, 22, 26, 0.85)' : '#ffffff',
            border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.1)'),
            boxShadow: isDark ? '0 16px 32px rgba(0, 0, 0, 0.4)' : '0 12px 28px rgba(0, 0, 0, 0.06)',
            overflow: 'hidden',
            marginTop: '8px',
            textAlign: 'left'
          }}
        >
          {/* Mac Window Header Bar */}
          <div
            className="mac-window-header"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 18px',
              backgroundColor: isDark ? 'rgba(32, 32, 38, 0.7)' : '#f2f2f7',
              borderBottom: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)')
            }}
          >
            {/* Left Group: Traffic Lights & Clickable Tab Headers */}
            <div className="mac-window-left" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              {/* Mac Traffic Lights */}
              <div className="mac-traffic-lights" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#ff5f56' }} />
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#ffbd2e' }} />
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#27c93f' }} />
              </div>

              {/* Spaced Clickable Headers */}
              <div className="mac-tabs" style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="mac-button"
                  onClick={() => setCodeTab('install')}
                  style={{
                    padding: '5px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: codeTab === 'install' ? (isDark ? '#0071e3' : '#0071e3') : 'transparent',
                    color: codeTab === 'install' ? '#ffffff' : (isDark ? '#a1a1a6' : '#515154'),
                    fontSize: '13px',
                    fontWeight: '600'
                  }}
                >
                  1. Installation
                </button>
                <button
                  type="button"
                  className="mac-button"
                  onClick={() => setCodeTab('backend')}
                  style={{
                    padding: '5px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: codeTab === 'backend' ? (isDark ? '#0071e3' : '#0071e3') : 'transparent',
                    color: codeTab === 'backend' ? '#ffffff' : (isDark ? '#a1a1a6' : '#515154'),
                    fontSize: '13px',
                    fontWeight: '600'
                  }}
                >
                  2. Backend
                </button>
                <button
                  type="button"
                  className="mac-button"
                  onClick={() => setCodeTab('frontend')}
                  style={{
                    padding: '5px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: codeTab === 'frontend' ? (isDark ? '#0071e3' : '#0071e3') : 'transparent',
                    color: codeTab === 'frontend' ? '#ffffff' : (isDark ? '#a1a1a6' : '#515154'),
                    fontSize: '13px',
                    fontWeight: '600'
                  }}
                >
                  3. Frontend
                </button>
              </div>
            </div>

            {/* Anchored Copy Button at Far Right End */}
            <button
              type="button"
              className="mac-button mac-copy-btn"
              onClick={() => handleCopyCode(codeSnippets[codeTab])}
              style={{
                marginLeft: 'auto',
                background: isDark ? 'none' : '#ffffff',
                border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.12)'),
                borderRadius: '8px',
                color: isDark ? '#2997ff' : '#0071e3',
                fontSize: '12px',
                fontWeight: '600',
                padding: '4px 12px'
              }}
            >
              {copied ? '✓ Copied' : '📋 Copy'}
            </button>
          </div>

          {/* CODE CONTAINER FIX: Light Mode Friendly Background and Text Colors */}
          <pre
            className="mac-code"
            style={{
              padding: '20px 24px',
              margin: 0,
              backgroundColor: isDark ? 'rgba(15, 15, 18, 0.95)' : '#f6f8fa',
              color: isDark ? '#34c759' : '#005fb8',
              overflowX: 'auto',
              borderRadius: '0 0 24px 24px',
              borderTop: '1px solid ' + (isDark ? 'transparent' : 'rgba(0, 0, 0, 0.05)')
            }}
          >
            <code>{codeSnippets[codeTab]}</code>
          </pre>
        </div>

        {/* Feature Highlights Strip */}
        <div className="feature-strip animate-in animate-in-delay-4" style={{ marginTop: '16px' }}>
          <div
            className="feature-card"
            style={{
              backgroundColor: isDark ? 'rgba(28, 28, 32, 0.6)' : '#ffffff',
              border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)'),
              boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.2)' : '0 2px 8px rgba(0,0,0,0.04)'
            }}
          >
            <div className="feature-icon" style={{ backgroundColor: isDark ? 'rgba(0, 113, 227, 0.15)' : '#e8f2fe', color: isDark ? '#2997ff' : '#0071e3' }}>🎨</div>
            <div>
              <div className="feature-title" style={{ color: isDark ? '#ffffff' : '#1d1d1f' }}>Dynamic Rendering</div>
              <div className="feature-desc" style={{ color: isDark ? '#a1a1a6' : '#515154' }}>Challenges generated on-the-fly with node-canvas. No stored composites, no asset bloat.</div>
            </div>
          </div>

          <div
            className="feature-card"
            style={{
              backgroundColor: isDark ? 'rgba(28, 28, 32, 0.6)' : '#ffffff',
              border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)'),
              boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.2)' : '0 2px 8px rgba(0,0,0,0.04)'
            }}
          >
            <div className="feature-icon" style={{ backgroundColor: isDark ? 'rgba(94, 92, 230, 0.15)' : '#eee8ff', color: isDark ? '#a78bfa' : '#5e5ce6' }}>♿</div>
            <div>
              <div className="feature-title" style={{ color: isDark ? '#ffffff' : '#1d1d1f' }}>Accessible by Default</div>
              <div className="feature-desc" style={{ color: isDark ? '#a1a1a6' : '#515154' }}>WCAG 2.1 AA compliant. Keyboard navigation, screen reader support, and high-contrast visuals.</div>
            </div>
          </div>

          <div
            className="feature-card"
            style={{
              backgroundColor: isDark ? 'rgba(28, 28, 32, 0.6)' : '#ffffff',
              border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)'),
              boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.2)' : '0 2px 8px rgba(0,0,0,0.04)'
            }}
          >
            <div className="feature-icon" style={{ backgroundColor: isDark ? 'rgba(52, 199, 89, 0.15)' : '#e8faf0', color: isDark ? '#34c759' : '#248a3d' }}>🔒</div>
            <div>
              <div className="feature-title" style={{ color: isDark ? '#ffffff' : '#1d1d1f' }}>Server-Side Validation</div>
              <div className="feature-desc" style={{ color: isDark ? '#a1a1a6' : '#515154' }}>Hit zones verified server-side. Fail-fast session destruction on invalid attempts.</div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE DEMOS SECTION */}
      <section
        id="demos"
        style={{
          width: '100%',
          maxWidth: '880px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '24px',
          zIndex: 1
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '28px', fontWeight: '700', letterSpacing: '-0.02em', marginBottom: '6px', color: isDark ? '#ffffff' : '#1d1d1f' }}>
            See It in Action
          </h2>
          <p style={{ fontSize: '14px', color: isDark ? '#a1a1a6' : '#515154' }}>
            Experience how Pass-N-Go protects real endpoints — live.
          </p>
        </div>

        {/* Segmented Controller Bar with Light Mode Friendly Backgrounds */}
        <div
          className="mac-glass"
          style={{
            display: 'flex',
            gap: '6px',
            padding: '4px',
            borderRadius: '9999px',
            backgroundColor: isDark ? 'rgba(28, 28, 32, 0.7)' : '#e8e8ed',
            border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)')
          }}
        >
          <button
            type="button"
            className="mac-button"
            onClick={() => setActiveDemo('form')}
            style={{
              padding: '8px 22px',
              backgroundColor: activeDemo === 'form' ? (isDark ? '#0071e3' : '#ffffff') : 'transparent',
              color: activeDemo === 'form' ? (isDark ? '#ffffff' : '#1d1d1f') : (isDark ? '#a1a1a6' : '#515154'),
              fontSize: '13.5px',
              border: 'none',
              boxShadow: activeDemo === 'form' ? (isDark ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.12)') : 'none'
            }}
          >
            📝 Protected Form
          </button>
          <button
            type="button"
            className="mac-button"
            onClick={() => setActiveDemo('flow')}
            style={{
              padding: '8px 22px',
              backgroundColor: activeDemo === 'flow' ? (isDark ? '#0071e3' : '#ffffff') : 'transparent',
              color: activeDemo === 'flow' ? (isDark ? '#ffffff' : '#1d1d1f') : (isDark ? '#a1a1a6' : '#515154'),
              fontSize: '13.5px',
              border: 'none',
              boxShadow: activeDemo === 'flow' ? (isDark ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.12)') : 'none'
            }}
          >
            🔒 Protected Page
          </button>
        </div>

        {/* DEMO CONTAINER */}
        <div
          style={{
            width: '100%',
            minHeight: '520px'
          }}
        >
          {activeDemo === 'form' ? (
            /* PART 2: FORM SUBMISSION EXAMPLE */
            <div
              className="demo-card-container"
              style={{
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: '24px',
                justify: 'center',
                width: '100%'
              }}
            >
              {/* Left Card: Form */}
              <div
                className="mac-glass mac-card demo-card-item"
                style={{
                  backgroundColor: isDark ? 'rgba(28, 28, 32, 0.75)' : '#ffffff',
                  border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.08)'),
                  boxShadow: isDark ? '0 16px 32px rgba(0, 0, 0, 0.3)' : '0 12px 28px rgba(0, 0, 0, 0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px'
                }}
              >
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: '700', letterSpacing: '-0.01em', marginBottom: '4px', color: isDark ? '#ffffff' : '#1d1d1f' }}>
                    Guarded Form
                  </h3>
                  <p style={{ fontSize: '13px', color: isDark ? '#a1a1a6' : '#515154' }}>
                    Verify you're human to submit. Powered by Pass-N-Go.
                  </p>
                </div>

                <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px', color: isDark ? '#d2d2d7' : '#1d1d1f' }}>
                      Your Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.15)' : '#d1d1d6'),
                        backgroundColor: isDark ? 'rgba(15, 15, 18, 0.6)' : '#f9f9fb',
                        color: isDark ? '#f5f5f7' : '#1d1d1f',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px', color: isDark ? '#d2d2d7' : '#1d1d1f' }}>
                      Message
                    </label>
                    <textarea
                      rows={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.15)' : '#d1d1d6'),
                        backgroundColor: isDark ? 'rgba(15, 15, 18, 0.6)' : '#f9f9fb',
                        color: isDark ? '#f5f5f7' : '#1d1d1f',
                        fontSize: '14px',
                        resize: 'none'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: isDark ? '#d2d2d7' : '#1d1d1f' }}>
                      Human Verification
                    </label>
                    <PassNGoCaptcha
                      theme={theme}
                      apiBaseUrl="/api/captcha"
                      onSuccess={(token) => setCaptchaToken(token)}
                      onReset={() => setCaptchaToken(null)}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!captchaToken || loading}
                    className="mac-button"
                    style={{
                      padding: '12px 20px',
                      border: 'none',
                      backgroundColor: captchaToken ? '#0071e3' : (isDark ? 'rgba(255, 255, 255, 0.08)' : '#e5e5ea'),
                      color: captchaToken ? '#ffffff' : (isDark ? '#6e6e73' : '#8e8e93'),
                      fontSize: '14px',
                      cursor: captchaToken ? 'pointer' : 'not-allowed',
                      boxShadow: captchaToken ? '0 4px 16px rgba(0, 113, 227, 0.3)' : 'none'
                    }}
                  >
                    {loading ? 'Sending...' : captchaToken ? 'Submit Form' : 'Verify to Submit'}
                  </button>
                </form>
              </div>

              {/* Right Card: Live Response Monitor */}
              <div
                className="mac-glass mac-card demo-card-item"
                style={{
                  backgroundColor: isDark ? 'rgba(28, 28, 32, 0.75)' : '#ffffff',
                  border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.08)'),
                  boxShadow: isDark ? '0 16px 32px rgba(0, 0, 0, 0.3)' : '0 12px 28px rgba(0, 0, 0, 0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ fontSize: '20px', fontWeight: '700', letterSpacing: '-0.01em', color: isDark ? '#ffffff' : '#1d1d1f' }}>
                    Live Server Monitor
                  </h3>
                  <button
                    type="button"
                    className="mac-button"
                    onClick={handleBypassTest}
                    style={{
                      padding: '5px 12px',
                      border: 'none',
                      backgroundColor: isDark ? 'rgba(255, 59, 48, 0.15)' : 'rgba(255, 59, 48, 0.08)',
                      color: isDark ? '#ff453a' : '#ff3b30',
                      fontSize: '12px'
                    }}
                  >
                    ⚠️ Simulate Bypass
                  </button>
                </div>

                <p style={{ fontSize: '13px', color: isDark ? '#a1a1a6' : '#515154' }}>
                  Watch Express respond to verified and unverified requests in real time.
                </p>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {apiResponse ? (
                    <div
                      style={{
                        padding: '16px',
                        borderRadius: '14px',
                        backgroundColor: apiResponse.ok
                          ? (isDark ? 'rgba(52, 199, 89, 0.1)' : 'rgba(52, 199, 89, 0.08)')
                          : (isDark ? 'rgba(255, 59, 48, 0.1)' : 'rgba(255, 59, 48, 0.08)'),
                        border: '1px solid ' + (apiResponse.ok ? '#34c759' : '#ff3b30'),
                        fontSize: '13px'
                      }}
                    >
                      <div style={{ fontWeight: '700', color: apiResponse.ok ? '#34c759' : '#ff3b30', marginBottom: '8px' }}>
                        Status: {apiResponse.status} {apiResponse.statusText}
                      </div>
                      <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', color: isDark ? '#f5f5f7' : '#1d1d1f', margin: 0 }}>
                        {JSON.stringify(apiResponse.data, null, 2)}
                      </pre>
                    </div>
                  ) : (
                    <div
                      style={{
                        flex: 1,
                        minHeight: '200px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '14px',
                        border: '2px dashed ' + (isDark ? 'rgba(255, 255, 255, 0.12)' : '#d1d1d6'),
                        color: isDark ? '#6e6e73' : '#8e8e93',
                        fontSize: '13px',
                        textAlign: 'center',
                        padding: '20px'
                      }}
                    >
                      Submit the form or simulate a bypass attempt to see the response.
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* PART 3: PROTECTED WEBPAGE FLOW */
            <PracticalFlowDemo theme={theme} onReturnToIndex={() => setActiveDemo('form')} />
          )}
        </div>
      </section>

      {/* Footer */}
      <footer
        className="demo-footer"
        style={{
          borderTop: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'),
          color: isDark ? '#6e6e73' : '#86868b'
        }}
      >
        <span>Pass-N-Go — Open-source CAPTCHA middleware</span>
        <div style={{ display: 'flex', gap: '20px' }}>
          <a href="https://github.com/createles/pass-n-go" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>GitHub</a>
          <a href="#overview" style={{ color: 'inherit' }}>Back to Top</a>
        </div>
      </footer>
    </div>
  );
}
