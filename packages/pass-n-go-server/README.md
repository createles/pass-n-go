# 🛡️ Pass-N-Go Server — Developer Integration Guide & API Reference

`pass-n-go-server` is a plug-and-play, modular, and secure CAPTCHA middleware suite built for Node.js and Express. It safeguards backend API routes against automated bot traffic and script abuse by requiring clients to solve dynamic, multi-step visual challenges.

---

## 🚀 Key Features

* **Plug-and-Play Integration:** Mount CAPTCHA API routes with a single factory call (`configureCaptcha()`) and protect sensitive endpoints with `protectRoute`.
* **Programmatic Dynamic Generation:** Rendered on-the-fly via `node-canvas` without composite asset bloat.
* **Server-Side Verification & Telemetry:** All hit-zone coordinate validation, speed bounds (<1.5s), inter-click timing variance analysis, throttling, and honeypot traps are enforced server-side in MongoDB.
* **Tamper-Proof Session Lifecycle:** Unsolved tokens are strictly blocked. Incorrect attempts trigger immediate fail-fast session destruction.

---

## 📦 Installation & Setup

Ensure `pass-n-go-server` is installed in your Node/Express project alongside `@prisma/client`:

```bash
npm install pass-n-go-server @prisma/client express
```

Make sure your `.env` contains your MongoDB Atlas connection string:

```env
DATABASE_URL="mongodb+srv://<username>:<password>@<cluster>.mongodb.net/pass-n-go?retryWrites=true&w=majority"
```

---

## 🛠️ Quick Start Implementation

Integrating Pass-N-Go into any Express backend takes less than 10 lines of code.

```javascript
import express from 'express';
import { configureCaptcha, protectRoute } from 'pass-n-go-server';

const app = express();
app.use(express.json());

// 1. Mount CAPTCHA API routes (/start and /validate)
app.use('/api/captcha', configureCaptcha());

// 2. Protect sensitive backend endpoints using protectRoute middleware
app.post('/api/submit-form', protectRoute, (req, res) => {
  // Access validated session metadata attached by protectRoute
  const { token, createdAt } = req.captchaSession;

  res.status(200).json({
    success: true,
    message: 'Form submitted successfully! CAPTCHA verified.',
    sessionToken: token
  });
});

app.listen(4000, () => {
  console.log('Server running on http://localhost:4000');
});
```

---

## ⚙️ Middleware API Reference

### 1. `configureCaptcha(options)`

Factory function returning an Express Router instance configured with the CAPTCHA API endpoints.

#### Options:
| Option | Type | Default | Description |
|---|---|---|---|
| `databaseUrl` | `string` | `process.env.DATABASE_URL` | Optional custom MongoDB connection URI string override. |
| `secret` | `string` | `undefined` | Optional secret key for session token generation / signing. |

#### Endpoints Exposed:
* **`POST /start`**: Initializes a new 3-step CAPTCHA challenge session in MongoDB and returns the first challenge prompt and base64 composite image.
* **`POST /validate`**: Accepts `{ token, x, y, isNotOnScreen }` relative percentage click coordinates. Advances session step or marks session `isSolved = true` upon completing step 3.

---

### 2. `protectRoute(req, res, next)` / `protectRoute(options)`

Standalone Express middleware that verifies incoming requests against MongoDB for an active session token where `isSolved: true` and `expiresAt` is in the future.

#### Supported Usage Modes:
* **Direct Middleware Signature:**
  ```javascript
  app.post('/api/protected', protectRoute, handler);
  ```
* **Parameterized Options Signature:**
  ```javascript
  app.post('/api/protected', protectRoute({ headerName: 'x-custom-captcha-token' }), handler);
  ```

#### Header Extraction:
By default, `protectRoute` inspects the following incoming request headers (case-insensitive):
1. `x-captcha-token` (Default)
2. `x-captcha-session-token`
3. `Authorization` (Bearer token format: `Bearer <token>`)

#### HTTP Response Behaviors:
* **`401 Unauthorized`**: If token header is missing, invalid, or expired.
* **`403 Forbidden`**: If session exists in DB but `isSolved !== true` (user has not completed all challenge steps).
* **`200 OK (Next)`**: On success, attaches `req.captchaSession` containing full session details and invokes `next()`.

---

## 🔒 Security & Telemetry Protections

Pass-N-Go includes built-in automated defense measures:

1. **Speed Bounds Limit (< 1.5s):** Rejects any click submitted under 1.5 seconds from session creation to prevent automated bot scripts from making instant clicks.
2. **Uniform Interval Detection:** Calculates variance in inter-click intervals. Rigid, robotic click sequences are flagged and destroyed immediately.
3. **Throttling Bounds:** Enforces a maximum of 5 click attempts per session token.
4. **Honeypot Traps:** Dynamically injects challenges where target items are absent, requiring the user to explicitly interact with "Item not on screen".
5. **Fail-Fast Session Destruction:** Any invalid click immediately deletes the session document from MongoDB to lock out replay attacks.

---

## 📄 License
ISC
