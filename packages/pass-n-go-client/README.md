# Pass-N-Go Client (`pass-n-go-client`)

> Dynamic, accessible, dynamic-rendering photo-tagging CAPTCHA component for React applications.

---

## Features

- 🛡️ **Dynamic Grid Verification**: 3-step icon challenge rendered programmatically to eliminate pre-rendered asset bloat and automated bot replay attacks.
- ♿ **Uncompromising Accessibility (A11y)**: Built-in ARIA live regions (`aria-live="polite"`), `aria-describedby` instruction links, and 9 invisible keyboard-focusable grid cells supporting `Tab` + `Enter`/`Space` interaction.
- 🎨 **Built-in Dark & Light Themes**: Sleek default styling for modern web applications, with optional class names and inline style overrides.
- ⚡ **Telemetry & Abuse Defense**: Seamlessly pairs with `pass-n-go-server` telemetry checks (speed bounds <1.5s, reaction floor <250ms, macro detection, honeypot evaluation).

---

## Installation

```bash
npm install pass-n-go-client
```

> **Note**: `react` and `react-dom` (`^18.0.0 || ^19.0.0`) are required peer dependencies.

---

## Quick Start

```jsx
import React from 'react';
import { PassNGoCaptcha } from 'pass-n-go-client';
import 'pass-n-go-client/PassNGoCaptcha.css';

export function LoginModal() {
  const handleCaptchaSuccess = (token) => {
    console.log('CAPTCHA solved! Verified Session Token:', token);
    // Submit token alongside form payload to your protected backend endpoint
  };

  const handleCaptchaError = (error) => {
    console.error('CAPTCHA verification error:', error);
  };

  return (
    <div className="login-container">
      <h2>Account Verification</h2>
      <PassNGoCaptcha
        apiBaseUrl="http://localhost:4000/api/captcha"
        theme="dark"
        onSuccess={handleCaptchaSuccess}
        onError={handleCaptchaError}
      />
    </div>
  );
}
```

---

## Props Reference

| Prop Name | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `apiBaseUrl` | `string` | `'http://localhost:4000/api/captcha'` | Base HTTP URL where `pass-n-go-server` endpoints `/start` and `/validate` are mounted. |
| `theme` | `'dark' \| 'light'` | `'dark'` | Visual theme mode for card background, borders, and text contrast. |
| `onSuccess` | `(token: string) => void` | `undefined` | Callback fired when all 3 challenge steps are solved successfully. Receives verified session token. |
| `onError` | `(error: Error \| Object) => void` | `undefined` | Callback fired when validation fails or network/server errors occur. |
| `onStepChange` | `(stepInfo: { step: number, totalSteps: number, instruction: string }) => void` | `undefined` | Callback fired when progressing to a new step. |
| `onReset` | `() => void` | `undefined` | Callback fired when CAPTCHA challenge is reset manually or after max failed retries. |
| `className` | `string` | `''` | Custom CSS class names appended to container element. |
| `style` | `React.CSSProperties` | `{}` | Inline CSS property overrides for container card. |

---

## Styling & Theme Customization

The component includes built-in styling and exports a standalone CSS stylesheet (`PassNGoCaptcha.css`). You can customize the component visually via:

1. **Theme Prop**: Set `theme="dark"` or `theme="light"`.
2. **Container Inline Style**: Pass custom `style` props (e.g. `maxWidth`, `borderRadius`, `margin`).
3. **CSS Class Overrides**: Override default target styles using `.pass-n-go-captcha`, `.png-theme-dark`, `.png-theme-light`, `.png-instruction`, or `.png-not-on-screen-btn`.

---

## Full-Stack Integration Example

### Backend (`Express`):
```js
import express from 'express';
import { configureCaptcha, protectRoute } from 'pass-n-go-server';

const app = express();
app.use(express.json());

// 1. Mount CAPTCHA API endpoints (/api/captcha/start & /api/captcha/validate)
app.use('/api/captcha', configureCaptcha());

// 2. Protect form submission with protectRoute middleware
app.post('/api/submit', protectRoute, (req, res) => {
  res.json({ success: true, message: 'Protected action executed!' });
});

app.listen(4000);
```

### Frontend (`React`):
```jsx
import React, { useState } from 'react';
import { PassNGoCaptcha } from 'pass-n-go-client';

export function FormWithCaptcha() {
  const [captchaToken, setCaptchaToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!captchaToken) return alert('Please complete the CAPTCHA challenge.');

    const res = await fetch('/api/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-captcha-token': captchaToken
      },
      body: JSON.stringify({ data: 'Sample Payload' })
    });

    const data = await res.json();
    console.log(data);
  };

  return (
    <form onSubmit={handleSubmit}>
      <PassNGoCaptcha onSuccess={(token) => setCaptchaToken(token)} />
      <button type="submit" disabled={!captchaToken}>Submit</button>
    </form>
  );
}
```

---

## License

ISC
