# 🛡️ Pass-N-Go — Complete Implementation Flow & Integration Tutorial

> [!NOTE]
> This guide is a detailed architectural walkthrough and practical integration reference for **Pass-N-Go**, an open-source, modular, full-stack CAPTCHA middleware suite built with **Node.js, Express, Prisma, MongoDB, node-canvas, and React**.

---

## 📑 Table of Contents
1. [Architectural Overview](#-architectural-overview)
2. [Part 1: In-Depth Component & Validation Lifecycle Flow](#-part-1-in-depth-component--validation-lifecycle-flow)
   - [Step 1: Component Mount & Session Initialization](#step-1-component-mount--session-initialization)
   - [Step 2: User Click & Relative Percentage Math](#step-2-user-click--relative-percentage-math)
   - [Step 3: Click Validation & Anti-Abuse Telemetry](#step-3-click-validation--anti-abuse-telemetry)
   - [Step 4: Step Advancement vs. Fail-Fast Reset](#step-4-step-advancement-vs-fail-fast-reset)
   - [Step 5: Verification Completion & Solved State](#step-5-verification-completion--solved-state)
   - [Step 6: Form Submission & Route Protection Middleware](#step-6-form-submission--route-protection-middleware)
3. [Part 2: Step-by-Step Practical Integration Guide](#-part-2-step-by-step-practical-integration-guide)
   - [Prerequisites](#prerequisites)
   - [1. Server Setup & Database Seeding](#1-server-setup--database-seeding)
   - [2. Backend Integration (`configureCaptcha` & `protectRoute`)](#2-backend-integration-configurecaptcha--protectroute)
   - [3. Frontend Integration (`PassNGoCaptcha`)](#3-frontend-integration-passngocaptcha)
4. [📊 Sequence Diagram: End-to-End Execution Flow](#-sequence-diagram-end-to-end-execution-flow)
5. [🔧 Common Troubleshooting & Best Practices](#-common-troubleshooting--best-practices)

---

## 🏛️ Architectural Overview

Pass-N-Go operates on a **Server-First Validation Architecture**. Unlike traditional client-side CAPTCHAs that expose hit-zone formulas or target answer keys in browser memory, Pass-N-Go keeps all decision-making on the backend:

- **Zero Static File Storage**: No pre-rendered grid images are saved to disk. `node-canvas` renders 3x3 grids dynamically in memory on the fly.
- **Fail-Fast Session Destruction**: Any mismatch, bot speed anomaly, or brute-force attempt immediately destroys the active database session.
- **Single-Use Verification Tokens**: Successfully solved sessions yield a token that can only be verified and consumed once by your protected API endpoints.

---

## 🔬 Part 1: In-Depth Component & Validation Lifecycle Flow

```
[React Client Component] ──(1. POST /start)──> [Express /api/captcha] ──> [MongoDB & node-canvas]
[React Client Component] <──(2. Image & Prompt)─ [Express /api/captcha]
          │
  (User Clicks Target)
          │
[React Client Component] ──(3. POST /validate)─> [Express /api/captcha] ──> [Telemetry & Target Check]
          │                                                                      │
          ├───(Fail / Bot Detected) ───[Destroy Session & Trigger Reset] <───────┤
          └───(Success Step 3) ────────[Mark Solved & Return Token] <────────────┘
```

---

### Step 1: Component Mount & Session Initialization

When the React `<PassNGoCaptcha />` component mounts in the DOM:

1. **`useEffect` Trigger**: The component calls `fetchStartSession()`.
2. **HTTP Request**: A `POST` request is dispatched to `${apiBaseUrl}/start` (default: `/api/captcha/start`) with payload `{ theme: "dark" }`.
3. **Backend Logic (`captchaService.js`)**:
   - The server queries MongoDB via Prisma for a 3-step challenge sequence.
   - It invokes `node-canvas` to stitch a random 3x3 grid using transparent vector PNG assets from `public/assets/`.
   - Normalised bounding box targets $(x_{\min}, x_{\max}, y_{\min}, y_{\max})$ for the current step's target item are calculated.
   - A `CaptchaSession` document is saved in MongoDB storing:
     - `token`: Unique cryptographically random UUID session token.
     - `currentStep`: 1
     - `totalSteps`: 3
     - `createdAt`: Timestamp for speed-limit enforcement.
     - `lastClickAt`: Timestamp for click-interval variance analysis.
     - `sequence`: Array of 3 challenge steps and target coordinates.
     - `isSolved`: `false`
4. **API Response**: The server sends back JSON:
   ```json
   {
     "success": true,
     "token": "sess_9f8a7b6c...",
     "currentStep": 1,
     "totalSteps": 3,
     "instruction": "Click on the Duck",
     "imageBase64": "data:image/png;base64,iVBORw0KGgo..."
   }
   ```
5. **DOM Render & Accessibility**:
   - The client renders the challenge image Base64 in the container.
   - `aria-live="polite"` region announces: *"Step 1 of 3. Instruction: Click on the Duck"*.

---

### Step 2: User Click & Relative Percentage Math

When a user clicks inside the 3x3 challenge image:

1. The mouse event handler receives `event.clientX` and `event.clientY`.
2. The component calls `getBoundingClientRect()` on the container element to find its top-left position and current dimensions (`width`, `height`).
3. **Normalized Percentage Calculation**:
   $$\text{xPercentage} = \left( \frac{\text{event.clientX} - \text{rect.left}}{\text{rect.width}} \right) \times 100$$
   $$\text{yPercentage} = \left( \frac{\text{event.clientY} - \text{rect.top}}{\text{rect.height}} \right) \times 100$$

> [!TIP]
> **Why Percentages?** Calculating click locations as percentages ($0.00\%$ to $100.00\%$) ensures that click coordinates remain completely accurate regardless of screen resolution, mobile viewport scaling, or CSS sizing.

---

### Step 3: Click Validation & Anti-Abuse Telemetry

The client posts `{ token, x, y, isNotOnScreen }` to `/api/captcha/validate`. Before checking coordinate hit zones, the server executes four layers of abuse defenses:

#### 1. Speed Limit Defense (< 1.5 seconds)
If the time elapsed since session creation is under 1,500 ms:
$$\text{elapsed} = \text{now} - \text{session.createdAt} < 1500\,\text{ms}$$
The server flags the request as a lightning-fast bot, **deletes the session token from MongoDB immediately (fail-fast)**, and returns HTTP `422 Unprocessable Entity`.

#### 2. Max Click Count Throttling (Max 5 Clicks)
Each session allows a maximum of 5 validation attempts across all 3 steps. If `attempts > 5`, the token is destroyed to stop brute-force trial and error.

#### 3. Robotic Click Interval Uniformity Detection
The backend records `interClickIntervals` between consecutive clicks. If the standard deviation of click timing across steps is near zero ($\sigma \approx 0.00\,\text{s}$), it indicates automated script execution with hardcoded delays (e.g. exactly 1000ms between taps), triggering immediate session destruction.

#### 4. Honeypot Target Verification ("Not on Screen")
If `injectHoneypot` is active, the prompt may request an item that is missing from the 3x3 grid.
- Real users click the **"Not on screen"** button (`isNotOnScreen: true`).
- Automated guessing bots click a grid cell and fail.

#### Bounding Box Hit Test
If telemetry checks pass, the server compares $(x, y)$ against the stored target bounding box:
$$\text{Hit} = (x \ge x_{\min}) \land (x \le x_{\max}) \land (y \ge y_{\min}) \land (y \le y_{\max})$$

---

### Step 4: Step Advancement vs. Fail-Fast Reset

```
                      ┌──────────────────────┐
                      │  Click Validation    │
                      └──────────┬───────────┘
                                 │
                 ┌───────────────┴───────────────┐
                 ▼                               ▼
       [ Valid Hit Zone ]             [ Invalid / Bot Detected ]
                 │                               │
       ┌─────────┴─────────┐           ┌─────────┴─────────┐
       ▼                   ▼           ▼                   ▼
(Step 1 or 2)         (Step 3)    (Fail-Fast)         (Error Event)
Render Next Step   Mark Solved    Destroy Session     Shake & Auto-Reset
```

- **On Successful Hit (Step 1 or 2)**:
  - Server advances `currentStep = currentStep + 1` in MongoDB.
  - Server generates the next canvas image buffer on the fly.
  - Returns HTTP `200` with next image Base64 and instruction prompt.
  - React updates DOM, announces next step via ARIA, and calls `onStepChange()`.

- **On Miss or Telemetry Violation**:
  - **Fail-Fast Trigger**: MongoDB deletes `CaptchaSession` immediately.
  - Returns HTTP `422` / `400` with `{ success: false, failFast: true, message: "Validation failed." }`.
  - Client component executes a **500ms shake animation**, displays an error notification banner, announces error to screen readers, and automatically calls `fetchStartSession()` to fetch a fresh challenge.

---

### Step 5: Verification Completion & Solved State

When the user successfully completes **Step 3**:

1. MongoDB session document is updated:
   - `isSolved = true`
   - `solvedAt = new Date()`
2. Server responds with:
   ```json
   {
     "success": true,
     "isSolved": true,
     "token": "sess_9f8a7b6c..."
   }
   ```
3. Component updates state:
   - `isSolved = true`
   - UI transforms to display a green checkmark badge (*"Captcha Verified"*).
   - `onSuccess(token)` callback fires, passing the session token string to your parent React application.

---

### Step 6: Form Submission & Route Protection Middleware

With the CAPTCHA solved and the token saved in state:

1. User submits the parent HTML `<form>` or triggers an API action.
2. The frontend sends an HTTP request to your backend endpoint (e.g. `POST /api/submit-form`) with the token in the request header:
   ```http
   POST /api/submit-form HTTP/1.1
   Host: example.com
   Content-Type: application/json
   x-captcha-token: sess_9f8a7b6c...
   ```
3. **`protectRoute` Express Middleware**:
   - Extracts `x-captcha-token` header.
   - Queries MongoDB for a session matching `token` where `isSolved === true`.
   - **Single-Use Token Consumption**: Deletes the token session from MongoDB after verification to prevent replay attacks.
   - Attaches `req.captchaSession` object to the request.
   - Calls `next()` to hand execution over to your route handler.

---

## 🛠️ Part 2: Step-by-Step Practical Integration Guide

### Prerequisites
- **Node.js** v18+
- **MongoDB** cluster (Atlas or local)
- **Canvas dependencies** (cairo, pango, libjpeg, giflib) installed on your system if compiling natively.

---

### 1. Server Setup & Database Seeding

In your Express server directory:

```bash
npm install pass-n-go-server prisma @prisma/client
```

Configure your `.env` file with your MongoDB Atlas connection string:
```env
DATABASE_URL="mongodb+srv://<user>:<password>@cluster.mongodb.net/pass-n-go?retryWrites=true&w=majority"
```

Initialize Prisma and seed the challenge icons into MongoDB:
```bash
npx prisma generate
npx prisma db seed
```

---

### 2. Backend Integration (`configureCaptcha` & `protectRoute`)

Mount the CAPTCHA router and protect sensitive routes in your `server.js`:

```javascript
import express from 'express';
import { configureCaptcha, protectRoute } from 'pass-n-go-server';

const app = express();
app.use(express.json());

// 1. Mount CAPTCHA API endpoints (/start and /validate)
// Mounts POST /api/captcha/start and POST /api/captcha/validate
app.use('/api/captcha', configureCaptcha());

// 2. Protect sensitive POST endpoints using protectRoute middleware
app.post('/api/submit-form', protectRoute, (req, res) => {
  // Access validated captcha session details attached by middleware
  const { token, createdAt } = req.captchaSession;

  return res.status(200).json({
    success: true,
    message: 'Form submission processed successfully!',
    verifiedToken: token
  });
});

app.listen(4000, () => {
  console.log('Server running on http://localhost:4000');
});
```

---

### 3. Frontend Integration (`PassNGoCaptcha`)

In your React application:

```bash
npm install pass-n-go-client
```

Import and mount `<PassNGoCaptcha />` inside your form component:

```jsx
import { useState } from 'react';
import { PassNGoCaptcha } from 'pass-n-go-client';

export function ContactForm() {
  const [captchaToken, setCaptchaToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!captchaToken) {
      alert('Please complete the CAPTCHA verification before submitting.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/submit-form', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-captcha-token': captchaToken // Submit token header to protectRoute
        },
        body: JSON.stringify({
          name: 'Jane Doe',
          email: 'jane@example.com'
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatusMsg('Form submitted successfully!');
      } else {
        setStatusMsg(`Submission failed: ${data.message}`);
      }
    } catch (err) {
      setStatusMsg(`Network error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '400px', margin: '0 auto' }}>
      <h2>Contact Us</h2>

      <div style={{ marginBottom: '15px' }}>
        <input type="text" placeholder="Your Name" required style={{ width: '100%', padding: '8px' }} />
      </div>

      <div style={{ marginBottom: '15px' }}>
        <input type="email" placeholder="Your Email" required style={{ width: '100%', padding: '8px' }} />
      </div>

      {/* CAPTCHA Component */}
      <div style={{ marginBottom: '15px' }}>
        <PassNGoCaptcha
          apiBaseUrl="/api/captcha"
          theme="dark"
          onSuccess={(token) => setCaptchaToken(token)}
          onError={(err) => console.error('Captcha Error:', err)}
        />
      </div>

      <button type="submit" disabled={!captchaToken || loading}>
        {loading ? 'Submitting...' : 'Submit Form'}
      </button>

      {statusMsg && <p style={{ marginTop: '10px' }}>{statusMsg}</p>}
    </form>
  );
}
```

---

## 📊 Sequence Diagram: End-to-End Execution Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant React as React Client (<PassNGoCaptcha />)
    participant Express as Express API (/api/captcha)
    participant Engine as node-canvas Engine
    participant DB as MongoDB (Prisma)
    participant Protected as Protected Endpoint (/api/submit-form)

    User->>React: Mounts Component / Page Load
    React->>Express: POST /api/captcha/start { theme: 'dark' }
    Express->>DB: Query 3 Challenge Icon Targets
    Express->>Engine: Render 3x3 Grid Image Buffer
    Engine-->>Express: Base64 Image String
    Express->>DB: Save CaptchaSession (token, step=1, sequence, isSolved=false)
    Express-->>React: Return { token, imageBase64, instruction, step: 1 }
    React-->>User: Display Challenge Image & ARIA Live Prompt

    User->>React: Clicks Target Icon on Canvas
    React->>React: Compute Relative (x%, y%) Coordinates
    React->>Express: POST /api/captcha/validate { token, x, y }
    Express->>Express: Run Telemetry (Speed <1.5s, Click Intervals, Max Clicks)
    
    alt Telemetry Violation or Wrong Coordinate
        Express->>DB: Delete CaptchaSession (Fail-Fast)
        Express-->>React: HTTP 422 { success: false, failFast: true }
        React-->>User: Trigger Shake Animation & Auto-Reset Fresh Session
    else Valid Hit Zone (Step 1 -> Step 2 -> Step 3)
        Express->>DB: Advance Session Step
        Express->>DB: On Step 3 Match: Update isSolved = true
        Express-->>React: HTTP 200 { success: true, isSolved: true, token }
        React-->>User: Display Checkmark Badge ("Captcha Verified")
        React->>React: Fire onSuccess(token) Callback
    end

    User->>React: Submits Host Form
    React->>Protected: POST /api/submit-form Header: [x-captcha-token: token]
    Protected->>Express: Execute protectRoute Middleware
    Express->>DB: Verify token exists & isSolved === true
    Express->>DB: Consume & Delete Token Session (Single-Use Invariant)
    Express-->>Protected: Attach req.captchaSession & next()
    Protected-->>User: Process Business Logic & Respond HTTP 200 Success
```

---

## 🔧 Common Troubleshooting & Best Practices

| Issue / Symptom | Root Cause | Solution |
|---|---|---|
| **CORS Error on `/start` or `/validate`** | Backend API running on different port/domain without CORS enabled | Enable `cors()` middleware in Express or set `apiBaseUrl` to relative path if using proxy/Vite dev server. |
| **`401 Unauthorized: CAPTCHA token header missing`** | Token header name mismatch | Ensure frontend sets header key to `x-captcha-token` matching `protectRoute`. |
| **`403 Forbidden: Invalid or expired CAPTCHA session`** | Single-use token was already consumed or session was destroyed by fail-fast | Solve a fresh CAPTCHA widget instance for each form submission. Do not reuse tokens across multiple requests. |
| **`node-canvas` Installation Error on Server** | Missing system graphics libraries (`cairo`, `pango`) | Install OS build packages (e.g. `sudo apt-get install build-essential libcairo2-dev pango1.0-dev libjpeg-dev libgif-dev`). |

---

> 📄 **License**: ISC License. Built for **Pass-N-Go CAPTCHA Suite**.
