import { useState } from 'react';
import { PassNGoCaptcha } from 'pass-n-go-client';

export default function PracticalFlowDemo({ theme, onReturnToIndex }) {
  const [step, setStep] = useState('landing'); // 'landing' (Step 1), 'captcha' (Step 2), 'completion' (Step 3), 'error' (Error Page)
  const [captchaToken, setCaptchaToken] = useState(null);
  const [protectedData, setProtectedData] = useState(null);
  const [errorDetails, setErrorDetails] = useState(null);
  const [loading, setLoading] = useState(false);

  const isDark = theme === 'dark';

  // Step 1 -> Step 2: Proceed to CAPTCHA gatekeeper
  const handleInitiateAccess = () => {
    setStep('captcha');
    setCaptchaToken(null);
    setProtectedData(null);
    setErrorDetails(null);
  };

  const handleReturnToIndex = () => {
    setStep('landing');
    setCaptchaToken(null);
    setProtectedData(null);
    setErrorDetails(null);
  };

  // Direct access attempt without token
  const handleSimulateUnauthorizedAccess = async () => {
    setLoading(true);
    setErrorDetails(null);

    try {
      const res = await fetch('/api/protected-page', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorDetails({
          status: res.status,
          statusText: res.statusText || 'Unauthorized',
          url: '/api/protected-page',
          message: data.message || 'Access blocked: No solved CAPTCHA token provided.',
          responseBody: data
        });
        setStep('error');
      } else {
        setProtectedData(data);
        setStep('completion');
      }
    } catch (err) {
      setErrorDetails({
        status: 500,
        statusText: 'Network Error',
        url: '/api/protected-page',
        message: err.message,
        responseBody: { error: err.message }
      });
      setStep('error');
    } finally {
      setLoading(false);
    }
  };

  // Step 2 CAPTCHA Success -> Fetch protected page with solved token
  const handleCaptchaSuccess = async (token) => {
    setCaptchaToken(token);
    setLoading(true);

    try {
      const res = await fetch('/api/protected-page', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-captcha-token': token
        }
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setProtectedData(data);
        // Short natural delay (800ms) so user sees the green success state on CAPTCHA component before view transition
        await new Promise((resolve) => setTimeout(resolve, 800));
        setStep('completion');
      } else {
        setErrorDetails({
          status: res.status,
          statusText: res.statusText,
          url: '/api/protected-page',
          message: data.message || 'Verification token was invalid.',
          responseBody: data
        });
        setStep('error');
      }
    } catch (err) {
      setErrorDetails({
        status: 500,
        statusText: 'Network Error',
        url: '/api/protected-page',
        message: err.message,
        responseBody: { error: err.message }
      });
      setStep('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="practical-flow-container"
      style={{
        width: '100%',
        maxWidth: '840px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
      }}
    >
      {/* Sleek Step Indicator Pill Bar with Light Mode Friendly Backgrounds */}
      <div
        className="mac-glass demo-steps-bar"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '8px 24px',
          borderRadius: '9999px',
          backgroundColor: isDark ? 'rgba(28, 28, 34, 0.8)' : '#e8e8ed',
          border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)'),
          boxShadow: isDark ? 'none' : '0 1px 4px rgba(0, 0, 0, 0.05)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <span
            style={{
              padding: '6px 14px',
              borderRadius: '9999px',
              backgroundColor: step === 'landing' ? '#0071e3' : (isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.6)'),
              color: step === 'landing' ? '#ffffff' : (isDark ? '#a1a1a6' : '#515154'),
              fontWeight: '600',
              fontSize: '13px'
            }}
          >
            1. Access Request
          </span>
          <span className="arrow-separator" style={{ color: isDark ? '#48484a' : '#a1a1a6', fontSize: '12px' }}>➔</span>
          <span
            style={{
              padding: '6px 14px',
              borderRadius: '9999px',
              backgroundColor: step === 'captcha' ? '#0071e3' : (isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.6)'),
              color: step === 'captcha' ? '#ffffff' : (isDark ? '#a1a1a6' : '#515154'),
              fontWeight: '600',
              fontSize: '13px'
            }}
          >
            2. Quick Verification
          </span>
          <span className="arrow-separator" style={{ color: isDark ? '#48484a' : '#a1a1a6', fontSize: '12px' }}>➔</span>
          <span
            style={{
              padding: '6px 14px',
              borderRadius: '9999px',
              backgroundColor: step === 'completion' ? '#34c759' : (step === 'error' ? '#ff3b30' : (isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.6)')),
              color: (step === 'completion' || step === 'error') ? '#ffffff' : (isDark ? '#a1a1a6' : '#515154'),
              fontWeight: '600',
              fontSize: '13px'
            }}
          >
            {step === 'error' ? 'Blocked (401)' : '3. Unlocked Page'}
          </span>
        </div>
      </div>

      {/* STEP 1: LANDING / INITIATION */}
      {step === 'landing' && (
        <div
          className="mac-glass mac-card demo-flow-card"
          style={{
            backgroundColor: isDark ? 'rgba(28, 28, 32, 0.75)' : '#ffffff',
            border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.08)'),
            boxShadow: isDark ? '0 16px 32px rgba(0, 0, 0, 0.3)' : '0 12px 28px rgba(0, 0, 0, 0.05)',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '24px'
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '20px',
              backgroundColor: isDark ? 'rgba(41, 151, 255, 0.15)' : '#e8f2fe',
              color: isDark ? '#2997ff' : '#0071e3',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '32px'
            }}
          >
            🔒
          </div>

          <div style={{ maxWidth: '520px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: '700', letterSpacing: '-0.02em', marginBottom: '10px', color: isDark ? '#ffffff' : '#1d1d1f' }}>
              Protected Webpage Route
            </h2>
            <p style={{ fontSize: '15px', color: isDark ? '#a1a1a6' : '#515154', lineHeight: '1.6' }}>
              Pass-N-Go can guard entire pages or private routes. Click below to try visiting a protected webpage.
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              width: '100%',
              maxWidth: '400px',
              marginTop: '8px'
            }}
          >
            <button
              type="button"
              className="mac-button"
              onClick={handleInitiateAccess}
              style={{
                width: '100%',
                padding: '14px 24px',
                border: 'none',
                backgroundColor: '#0071e3',
                color: '#ffffff',
                fontSize: '15px',
                boxShadow: '0 4px 16px rgba(0, 113, 227, 0.3)'
              }}
            >
              🔒 Visit Protected Page (Captcha Required)
            </button>

            <button
              type="button"
              className="mac-button"
              onClick={handleSimulateUnauthorizedAccess}
              disabled={loading}
              style={{
                width: '100%',
                padding: '13px 24px',
                border: '1px solid ' + (isDark ? 'rgba(255, 59, 48, 0.3)' : 'rgba(255, 59, 48, 0.25)'),
                backgroundColor: isDark ? 'rgba(255, 59, 48, 0.1)' : 'rgba(255, 59, 48, 0.05)',
                color: isDark ? '#ff453a' : '#d70015',
                fontSize: '14px'
              }}
            >
              ⚠️ Try Direct Access Without Solving CAPTCHA
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: CAPTCHA INTERSTITIAL */}
      {step === 'captcha' && (
        <div
          className="mac-glass mac-card demo-flow-card"
          style={{
            backgroundColor: isDark ? 'rgba(28, 28, 32, 0.75)' : '#ffffff',
            border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.08)'),
            boxShadow: isDark ? '0 16px 32px rgba(0, 0, 0, 0.3)' : '0 12px 28px rgba(0, 0, 0, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '24px'
          }}
        >
          <div style={{ textAlign: 'center', maxWidth: '480px' }}>
            <span
              style={{
                fontSize: '12px',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: isDark ? '#2997ff' : '#0071e3'
              }}
            >
              Quick Check
            </span>
            <h2 style={{ fontSize: '22px', fontWeight: '700', letterSpacing: '-0.01em', margin: '4px 0 8px 0', color: isDark ? '#ffffff' : '#1d1d1f' }}>
              Please Complete the Verification
            </h2>
            <p style={{ fontSize: '14px', color: isDark ? '#a1a1a6' : '#515154', lineHeight: '1.5' }}>
              Select the matching icons in order to unlock the webpage.
            </p>
          </div>

          <div style={{ width: '100%', maxWidth: '380px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <PassNGoCaptcha
              theme={theme}
              apiBaseUrl="/api/captcha"
              onSuccess={handleCaptchaSuccess}
            />
          </div>

          {loading && (
            <div style={{ fontSize: '13px', color: isDark ? '#2997ff' : '#0071e3', fontWeight: '500' }}>
              Verifying session with backend...
            </div>
          )}
        </div>
      )}

      {/* STEP 3: UNLOCKED PROTECTED WEBPAGE */}
      {step === 'completion' && (
        <div
          className="mac-glass mac-card demo-flow-card"
          style={{
            backgroundColor: isDark ? 'rgba(28, 28, 32, 0.85)' : '#ffffff',
            border: '1px solid ' + (isDark ? 'rgba(52, 199, 89, 0.3)' : 'rgba(52, 199, 89, 0.25)'),
            boxShadow: isDark ? '0 16px 32px rgba(0, 0, 0, 0.3)' : '0 12px 28px rgba(0, 0, 0, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div
                style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '16px',
                  backgroundColor: isDark ? 'rgba(52, 199, 89, 0.15)' : 'rgba(52, 199, 89, 0.1)',
                  color: '#34c759',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '26px'
                }}
              >
                🎉
              </div>
              <div>
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    color: '#34c759'
                  }}
                >
                  Access Granted
                </span>
                <h2 style={{ fontSize: '24px', fontWeight: '700', color: isDark ? '#ffffff' : '#1d1d1f' }}>
                  Protected Webpage Unlocked
                </h2>
              </div>
            </div>

            <span
              style={{
                padding: '6px 14px',
                borderRadius: '9999px',
                backgroundColor: isDark ? 'rgba(52, 199, 89, 0.15)' : 'rgba(52, 199, 89, 0.1)',
                color: '#34c759',
                fontSize: '13px',
                fontWeight: '600'
              }}
            >
              ✓ Verified Human Session
            </span>
          </div>

          <div
            style={{
              padding: '24px',
              borderRadius: '18px',
              backgroundColor: isDark ? 'rgba(15, 15, 18, 0.6)' : '#f5f5f7',
              border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)'),
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}
          >
            <p style={{ fontSize: '15px', lineHeight: '1.6', color: isDark ? '#d2d2d7' : '#1d1d1f' }}>
              Welcome! You solved the CAPTCHA puzzle, so the Express backend verified your single-use session token and served this protected webpage.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginTop: '4px' }}>
              <div style={{ padding: '14px', borderRadius: '12px', backgroundColor: isDark ? 'rgba(35, 35, 42, 0.7)' : '#ffffff', border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.06)' : '#e5e5ea') }}>
                <div style={{ fontSize: '12px', color: isDark ? '#86868b' : '#6e6e73' }}>Protection Status</div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#34c759', marginTop: '4px' }}>
                  Verified & Active
                </div>
              </div>

              <div style={{ padding: '14px', borderRadius: '12px', backgroundColor: isDark ? 'rgba(35, 35, 42, 0.7)' : '#ffffff', border: '1px solid ' + (isDark ? 'rgba(255, 255, 255, 0.06)' : '#e5e5ea') }}>
                <div style={{ fontSize: '12px', color: isDark ? '#86868b' : '#6e6e73' }}>Session Token ID</div>
                <div style={{ fontSize: '12px', fontFamily: 'monospace', color: isDark ? '#2997ff' : '#0071e3', marginTop: '4px', wordBreak: 'break-all' }}>
                  {protectedData?.confidentialData?.sessionId || 'Verified Session'}
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px' }}>
            <button
              type="button"
              className="mac-button"
              onClick={handleReturnToIndex}
              style={{
                padding: '11px 22px',
                border: 'none',
                backgroundColor: '#0071e3',
                color: '#ffffff',
                fontSize: '14px'
              }}
            >
              Return to Home
            </button>
          </div>
        </div>
      )}

      {/* SAMPLE ERROR PAGE FOR UNAUTHORIZED ACCESS */}
      {step === 'error' && (
        <div
          className="mac-glass mac-card demo-flow-card"
          style={{
            backgroundColor: isDark ? 'rgba(28, 28, 32, 0.85)' : '#ffffff',
            border: '1px solid ' + (isDark ? 'rgba(255, 59, 48, 0.35)' : 'rgba(255, 59, 48, 0.25)'),
            boxShadow: isDark ? '0 16px 32px rgba(0, 0, 0, 0.3)' : '0 12px 28px rgba(0, 0, 0, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '16px',
                backgroundColor: isDark ? 'rgba(255, 59, 48, 0.15)' : 'rgba(255, 59, 48, 0.1)',
                color: '#ff3b30',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '26px'
              }}
            >
              🛑
            </div>
            <div>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: '700',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  backgroundColor: '#ff3b30',
                  color: '#ffffff',
                  marginRight: '8px'
                }}
              >
                HTTP 401
              </span>
              <h2 style={{ fontSize: '22px', fontWeight: '700', display: 'inline', color: isDark ? '#ffffff' : '#1d1d1f' }}>
                Access Denied
              </h2>
            </div>
          </div>

          <div
            style={{
              padding: '18px',
              borderRadius: '14px',
              backgroundColor: isDark ? 'rgba(255, 59, 48, 0.08)' : 'rgba(255, 59, 48, 0.04)',
              border: '1px solid ' + (isDark ? 'rgba(255, 59, 48, 0.2)' : 'rgba(255, 59, 48, 0.15)'),
              fontSize: '14px',
              color: isDark ? '#ff6961' : '#d70015',
              lineHeight: '1.6'
            }}
          >
            <strong>Pass-N-Go Middleware Blocked This Attempt:</strong>
            <br />
            No solved CAPTCHA token was sent in the request header. Pass-N-Go automatically stopped this unverified request from reaching the webpage handler.
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px', marginTop: '4px' }}>
            <button
              type="button"
              className="mac-button"
              onClick={handleInitiateAccess}
              style={{
                padding: '11px 22px',
                border: 'none',
                backgroundColor: '#0071e3',
                color: '#ffffff',
                fontSize: '14px'
              }}
            >
              🔐 Solve CAPTCHA to Access
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
