import { useState, useEffect, useRef, useCallback } from 'react';
import './PassNGoCaptcha.css';

/**
 * PassNGoCaptcha - Full-stack CAPTCHA Client Component
 *
 * @param {Object} props
 * @param {string} [props.apiBaseUrl='http://localhost:4000/api/captcha'] - Base URL for CAPTCHA API endpoints
 * @param {'dark'|'light'} [props.theme='dark'] - Theme style ('dark' or 'light')
 * @param {function(string): void} [props.onSuccess] - Callback fired when CAPTCHA is solved (passes session token)
 * @param {function(Error|Object): void} [props.onError] - Callback fired on validation or network error
 * @param {function(Object): void} [props.onStepChange] - Callback fired when step changes
 * @param {function(): void} [props.onReset] - Callback fired when CAPTCHA session is reset
 * @param {string} [props.className=''] - Additional CSS class names
 * @param {Object} [props.style={}] - Inline styles override
 */
export function PassNGoCaptcha({
  apiBaseUrl = 'http://localhost:4000/api/captcha',
  theme = 'dark',
  onSuccess,
  onError,
  onStepChange,
  onReset,
  className = '',
  style = {}
}) {
  const [token, setToken] = useState(null);
  const [step, setStep] = useState(1);
  const [totalSteps, setTotalSteps] = useState(3);
  const [instruction, setInstruction] = useState('');
  const [imageData, setImageData] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSolved, setIsSolved] = useState(false);
  const [liveMessage, setLiveMessage] = useState('');
  const [isShaking, setIsShaking] = useState(false);

  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const isMountedRef = useRef(true);
  const errorTimerRef = useRef(null);
  const activeRequestIdRef = useRef(0);

  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);
  const onStepChangeRef = useRef(onStepChange);
  const onResetRef = useRef(onReset);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onErrorRef.current = onError;
    onStepChangeRef.current = onStepChange;
    onResetRef.current = onReset;
  }, [onSuccess, onError, onStepChange, onReset]);

  const cleanBaseUrl = (apiBaseUrl || 'http://localhost:4000/api/captcha').replace(/\/$/, '');
  const isDark = theme !== 'light';

  // Clear pending error timeout on unmount or manual clear
  const clearErrorTimer = useCallback(() => {
    if (errorTimerRef.current) {
      clearTimeout(errorTimerRef.current);
      errorTimerRef.current = null;
    }
  }, []);

  // Trigger shake micro-interaction on fail-fast or validation error and auto-clear error banner after 4s
  const triggerErrorState = useCallback((msg, autoClearMs = 4000) => {
    clearErrorTimer();
    setError(msg);
    setIsShaking(true);

    setTimeout(() => {
      if (isMountedRef.current) {
        setIsShaking(false);
      }
    }, 500);

    if (autoClearMs > 0) {
      errorTimerRef.current = setTimeout(() => {
        if (isMountedRef.current) {
          setError(null);
        }
      }, autoClearMs);
    }
  }, [clearErrorTimer]);

  // Initialize a new CAPTCHA session
  const fetchStartSession = useCallback(async (preserveError = false) => {
    const requestId = ++activeRequestIdRef.current;

    setLoading(true);
    setImageData(''); // Clear stale image so old challenge doesn't flash
    setInstruction(''); // Clear stale instruction prompt

    if (!preserveError) {
      clearErrorTimer();
      setError(null);
    }
    setIsSolved(false);

    try {
      const response = await fetch(`${cleanBaseUrl}/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ theme })
      });

      const data = await response.json();
      if (!isMountedRef.current || requestId !== activeRequestIdRef.current) return;

      if (!response.ok || !data.success) {
        const msg = data?.message || 'Failed to start CAPTCHA session.';
        triggerErrorState(msg);
        setLoading(false);
        setLiveMessage(`Error: ${msg}`);
        if (onErrorRef.current) onErrorRef.current(new Error(msg));
        return;
      }

      if (!preserveError) {
        clearErrorTimer();
        setError(null);
      }
      setToken(data.token);
      setStep(data.currentStep || 1);
      setTotalSteps(data.totalSteps || 3);
      setInstruction(data.instruction || '');
      setImageData(data.imageBase64 || '');
      setLoading(false);
      setLiveMessage(`Step ${data.currentStep || 1} of ${data.totalSteps || 3}. Instruction: ${data.instruction || ''}`);

      if (onStepChangeRef.current) {
        onStepChangeRef.current({
          step: data.currentStep || 1,
          totalSteps: data.totalSteps || 3,
          instruction: data.instruction || ''
        });
      }
    } catch (err) {
      if (!isMountedRef.current || requestId !== activeRequestIdRef.current) return;
      const msg = err?.message || 'Network error initiating CAPTCHA session.';
      triggerErrorState(msg);
      setLoading(false);
      setLiveMessage(`Error: ${msg}`);
      if (onErrorRef.current) onErrorRef.current(err);
    }
  }, [cleanBaseUrl, theme, triggerErrorState, clearErrorTimer]);

  // Fail-fast session reset on validation error or failure
  const handleFailFastReset = useCallback((errMessage) => {
    const errorObj = typeof errMessage === 'string' ? new Error(errMessage) : errMessage;
    const msg = errorObj.message || 'Validation failed. Restarting session...';
    triggerErrorState(msg);
    setToken(null);
    setStep(1);
    setLiveMessage(`Validation failed: ${msg}. Restarting session.`);

    if (onErrorRef.current) {
      onErrorRef.current(errorObj);
    }
    if (onResetRef.current) {
      onResetRef.current();
    }

    // Fetch fresh session after a brief delay so user sees the fail-fast error banner
    setTimeout(() => {
      fetchStartSession(true);
    }, 1200);
  }, [fetchStartSession, triggerErrorState]);

  // Send click validation coordinates to backend
  const handleValidate = useCallback(async ({ x, y, isNotOnScreen = false }) => {
    if (!token || loading || isSolved) return;

    const requestId = ++activeRequestIdRef.current;

    // Proactively clear browser focus/accessibility ring from the selected cell
    if (typeof document !== 'undefined' && document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }

    setLoading(true);
    clearErrorTimer();
    setError(null);

    try {
      const payload = {
        token,
        theme,
        isNotOnScreen: Boolean(isNotOnScreen)
      };

      if (!isNotOnScreen) {
        payload.x = x;
        payload.y = y;
      } else {
        payload.x = -1;
        payload.y = -1;
      }

      const response = await fetch(`${cleanBaseUrl}/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!isMountedRef.current || requestId !== activeRequestIdRef.current) return;

      if (!response.ok || !data.success) {
        if (data?.retryAllowed && data?.imageBase64) {
          setImageData(data.imageBase64);
          const msg = data.message || `Incorrect choice. Grid re-shuffled (${data.failedAttempts || 1}/${data.maxFails || 3}).`;
          triggerErrorState(msg);
          setLoading(false);
          setLiveMessage(`Incorrect choice. Grid re-shuffled (${data.failedAttempts || 1}/${data.maxFails || 3} attempts). Instruction: ${instruction}`);
          if (onErrorRef.current) onErrorRef.current(new Error(data.message));
          return;
        }

        if (data?.sessionReset && data?.newToken) {
          setToken(data.newToken);
          setStep(data.currentStep || 1);
          setTotalSteps(data.totalSteps || 3);
          setInstruction(data.instruction || '');
          setImageData(data.imageBase64 || '');
          const msg = data.message || 'Maximum attempts reached. Challenge reset.';
          triggerErrorState(msg);
          setLoading(false);
          setLiveMessage(`Maximum failed attempts reached. Challenge reset. Step 1 of ${data.totalSteps || 3}. Instruction: ${data.instruction || ''}`);
          if (onResetRef.current) onResetRef.current();
          if (onErrorRef.current) onErrorRef.current(new Error(data.message));
          return;
        }

        const msg = data?.message || 'CAPTCHA validation failed.';
        handleFailFastReset(msg);
        return;
      }

      if (data.isSolved) {
        setIsSolved(true);
        setLoading(false);
        clearErrorTimer();
        setError(null);
        setLiveMessage('CAPTCHA challenge solved successfully!');
        if (onSuccessRef.current) {
          onSuccessRef.current(data.token || token);
        }
      } else {
        const prevStep = step;
        setStep(data.currentStep);
        if (data.totalSteps) setTotalSteps(data.totalSteps);
        setInstruction(data.instruction || '');
        setImageData(data.imageBase64 || '');
        setLoading(false);
        setLiveMessage(`Step ${prevStep} cleared. Next instruction: ${data.instruction || ''}`);

        if (onStepChangeRef.current) {
          onStepChangeRef.current({
            step: data.currentStep,
            totalSteps: data.totalSteps || totalSteps,
            instruction: data.instruction || ''
          });
        }
      }
    } catch (err) {
      handleFailFastReset(err);
    }
  }, [token, loading, isSolved, theme, cleanBaseUrl, handleFailFastReset, step, totalSteps, instruction, triggerErrorState, clearErrorTimer]);

  // Click handler calculating relative percentage using getBoundingClientRect()
  const handleGridClick = (event) => {
    if (loading || isSolved) return;
    const targetElement = imageRef.current || containerRef.current;
    if (!targetElement) return;

    const rect = targetElement.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    handleValidate({ x, y });
  };

  // Keyboard navigation cell click (0..8)
  const handleKeyCellClick = (cellIndex) => {
    if (loading || isSolved) return;
    const col = cellIndex % 3;
    const row = Math.floor(cellIndex / 3);
    const x = (col + 0.5) / 3;
    const y = (row + 0.5) / 3;
    handleValidate({ x, y });
  };

  // Fetch session on component mount or theme/baseUrl change
  useEffect(() => {
    isMountedRef.current = true;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchStartSession();

    return () => {
      isMountedRef.current = false;
      clearErrorTimer();
    };
  }, [cleanBaseUrl, theme, fetchStartSession, clearErrorTimer]); // Note: only re-fetch if cleanBaseUrl or theme actually change!

  const handleManualReset = () => {
    setLiveMessage('CAPTCHA challenge reset.');
    if (onResetRef.current) onResetRef.current();
    fetchStartSession();
  };

  return (
    <div
      ref={containerRef}
      className={`pass-n-go-captcha ${isDark ? 'png-theme-dark' : 'png-theme-light'} ${isSolved ? 'png-is-solved' : ''} ${isShaking ? 'png-shaking' : ''} ${className}`.trim()}
      style={style}
    >
      {/* Screen Reader ARIA Live Region */}
      <div className="png-sr-only" aria-live="polite" aria-atomic="true">
        {liveMessage || (isSolved ? 'CAPTCHA challenge solved successfully!' : `Step ${step} of ${totalSteps}. Instruction: ${instruction}`)}
      </div>

      {/* Animated Step Progress Bar */}
      <div className="png-progress-track">
        <div
          className={`png-progress-fill ${isSolved ? 'png-completed' : ''}`}
          style={{ width: isSolved ? '100%' : `${(step / Math.max(totalSteps, 1)) * 100}%` }}
        />
      </div>

      {/* Card Header */}
      <div className="png-header">
        <span className={`png-step-badge ${isSolved ? 'png-verified' : ''}`}>
          <span className="png-step-badge-dot" />
          {isSolved ? 'VERIFIED' : `STEP ${step} OF ${totalSteps}`}
        </span>
        {!isSolved && (
          <button
            type="button"
            className="png-reset-btn"
            onClick={handleManualReset}
            disabled={loading}
            title="Reset CAPTCHA challenge"
            aria-label="Reset CAPTCHA challenge"
          >
            <span className="png-reset-icon" aria-hidden="true">↻</span>
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Instruction Prompt */}
      {!isSolved && (
        <h3 id="captcha-instruction" className="png-instruction">
          {instruction || 'Loading instruction...'}
        </h3>
      )}

      {/* CAPTCHA Challenge Image & Grid Canvas */}
      <div
        className="png-image-wrapper"
        onClick={handleGridClick}
        aria-describedby="captcha-instruction"
      >
        {/* Continuous Loading Overlay / Skeleton */}
        {loading && !isSolved && (
          <div className="png-loading-overlay">
            <div className="png-spinner" />
            <span className="png-loading-text">Loading challenge...</span>
          </div>
        )}

        {isSolved ? (
          <div className="png-solved-box">
            <div className="png-success-icon-badge">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div className="png-solved-title">Verification Complete</div>
            <div className="png-solved-subtitle">You have successfully cleared all CAPTCHA challenges.</div>
          </div>
        ) : (
          <>
            {imageData && (
              <img
                ref={imageRef}
                src={imageData}
                alt={instruction ? `CAPTCHA challenge: ${instruction}` : 'CAPTCHA challenge'}
                className="png-image"
                draggable={false}
              />
            )}

            {/* Invisible 3x3 Keyboard Accessible Focus Overlay */}
            <div className="png-grid-overlay">
              {Array.from({ length: 9 }).map((_, index) => {
                const row = Math.floor(index / 3) + 1;
                const col = (index % 3) + 1;
                return (
                  <button
                    key={index}
                    type="button"
                    tabIndex={loading || isSolved ? -1 : 0}
                    className="png-grid-cell-btn"
                    aria-label={`Select grid cell ${index + 1} (Row ${row}, Column ${col})`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleKeyCellClick(index);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        handleKeyCellClick(index);
                      }
                    }}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Option: Item Not On Screen Button */}
      {!isSolved && (
        <button
          type="button"
          className={`png-not-on-screen-btn ${loading ? 'png-btn-loading' : ''}`}
          onClick={() => handleValidate({ isNotOnScreen: true })}
          disabled={loading || isSolved}
        >
          {loading ? (
            <>
              <span className="png-btn-spinner" aria-hidden="true" />
              <span>{step > 1 ? 'Loading next challenge...' : 'Loading challenge...'}</span>
            </>
          ) : (
            'Item is not on screen'
          )}
        </button>
      )}

      {/* Error Message Notification */}
      {error && (
        <div className="png-error-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

export default PassNGoCaptcha;
