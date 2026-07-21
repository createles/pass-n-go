# 🛡️ Pass-N-Go — Modular, Full-Stack CAPTCHA Middleware Suite

🌍 **Language Options**: **English (Current)** | [日本語 (Japanese)](README.ja.md)

---

Pass-N-Go is a secure, developer-friendly, and easy-to-customize CAPTCHA package built for **Node.js, Express, Prisma, MongoDB, and React**. It protects your backend APIs from bot traffic, spam scripts, and automated attacks—all without slowing down your app or bloating your project with bulky image files.

## 🚀 Live Preview (Coming Soon)

---

## 📸 Media & Interface Showcase (Screenshots & GIFs)

### Light & Dark Themes
The frontend component supports automatic dark and light modes, seamlessly blending into your application's design system:

| 🌒 Dark Theme (Default) | ☀️ Light Theme |
|---|---|
*TO COME*

### Keyboard Navigation & Accessibility (A11y)
Pass-N-Go is built from the ground up to be accessible to everyone. Pressing `Tab` focuses an interactive overlay grid matching the 3x3 layout, allowing complete keyboard control:

| ⌨️ Keyboard Overlay Mode | ♿ ARIA Live Region Announcements |
|---|---|
*TO COME*

---

## 🎯 Use Cases

1. **Protecting Public Forms:** Block spam signups, fake contact requests, and login page abuse.
2. **Securing API Endpoints:** Stop automated scrapers, brute-force attempts, and login-cracking scripts on sensitive routes (like `/api/login` or `/api/reset-password`).
3. **Preventing E-Commerce Abuse:** Stop automated shopping bots from buying out tickets, checkout items, or rigging online votes.
4. **Friendly Rate Limiting:** Show a quick CAPTCHA to suspicious users instead of immediately blocking their IP address.

---

## 🛠️ Implementation Approach & Core Architecture

Pass-N-Go connects a Node/Express backend with a React frontend using standard web requests.

### 1. Secure Server-First Validation
To prevent cheating, the backend does all the decision-making. The server decides what the user needs to click, stores the active sessions, and checks if clicks are correct. The frontend simply captures where the user clicked (as x and y percentages) and sends it to the server.

### 2. On-the-Fly Image Grid Generation
We keep the codebase light and fast without storing large files:
* Instead of keeping thousands of pre-made grids in a database or folder, the server stores only ~30 simple, transparent icons.
* When a user requests a challenge, the server uses `node-canvas` to stitch a random 3x3 grid of these icons on the fly.
* Since the icons are randomly selected and placed, there are millions of possible grid layouts, making it incredibly difficult for bots to guess the right click spots.

### 3. Smart Abuse & Bot Protections
* **Speed Limits:** If a click is submitted in less than 1.5 seconds after starting, it is rejected immediately. This blocks lightning-fast bots that click instantly.
* **Robotic Click Interval Detection:** The server checks the time between clicks. If a user clicks with exact, consistent timing (like exactly 1.00 seconds between each tap), they are flagged as a bot.
* **Click Limits (Throttling):** Users are allowed a maximum of 5 clicks per session to prevent brute-force guessing.
* **"Not on Screen" Honeypots:** Sometimes, the prompt asks for an item that is not in the grid. Real users will easily click the "Not on screen" option, but blind clicking bots will try to guess a grid cell and fail.
* **Instant Session Reset:** If validation fails or if a user takes too long, the backend immediately deletes the session. This makes it impossible for bots to reuse or replay old sessions.

---

## 📁 Repository Structure

This project is set up as an npm monorepo containing three workspace folders:

```
pass-n-go/
├── packages/
│   ├── pass-n-go-server/      # Express backend router and route protection middleware
│   │   ├── prisma/
│   │   │   └── schema.prisma  # Database models (Challenge & CaptchaSession)
│   │   ├── public/assets/     # High-contrast icon assets (~30 vector transparent PNGs)
│   │   └── src/               # Core routing, telemetry, and canvas rendering logic
│   └── pass-n-go-client/      # React Captcha frontend component
│       ├── src/
│       │   ├── PassNGoCaptcha.jsx  # Main interactive React component
│       │   └── PassNGoCaptcha.css  # Light/Dark stylesheet & animations
│       └── index.js
└── sandbox/
    └── express-react-demo/    # Integration sandbox project running Express & Vite React
```

---

## ⚙️ Installation & Setup

### Prerequisites
* **Node.js** (v18 or higher)
* **MongoDB database** (A free MongoDB Atlas cluster works great)
* **Canvas build tools** (Needed for rendering images. If you run into installation issues, check the [node-canvas installation guide](https://github.com/Automattic/node-canvas#compiling).)

### 1. Repository Setup
Clone the repository and install all monorepo dependencies from the root directory:
```bash
git clone https://github.com/createlsgo/pass-n-go.git
cd pass-n-go
npm install
```

### 2. Backend Package Setup (`pass-n-go-server`)
Navigate to the server package to set up environment variables and Prisma:
```bash
cd packages/pass-n-go-server
```

Create a `.env` file containing your MongoDB Atlas connection string:
```env
DATABASE_URL="mongodb+srv://<username>:<password>@<cluster>.mongodb.net/pass-n-go?retryWrites=true&w=majority"
```

Generate the Prisma Client and run the database seed script to populate the 30 default vector icon challenges:
```bash
# Generate client
npx prisma generate

# Seed challenges in MongoDB Atlas
npx prisma db seed
```

### 3. Running the Sandbox Integration Demo
The sandbox folder contains an Express app and a React app already pre-linked to the local monorepo packages. To run them side-by-side:

Open two terminal tabs in the root directory:

* **Tab 1: Start Sandbox Backend**
  ```bash
  cd sandbox/express-react-demo
  npm run server
  ```
  *(Runs on http://localhost:4000)*

* **Tab 2: Start Sandbox Frontend**
  ```bash
  cd sandbox/express-react-demo
  npm run dev
  ```
  *(Runs on http://localhost:5173)*

---

## 💻 Quick Start & Integration Code

### Backend Integration (Express)
Create a CAPTCHA router using `configureCaptcha` and protect your custom POST endpoints with `protectRoute`:

```javascript
// server.js
import express from 'express';
import { configureCaptcha, protectRoute } from 'pass-n-go-server';

const app = express();
app.use(express.json());

// 1. Mount CAPTCHA API endpoints (/start and /validate)
app.use('/api/captcha', configureCaptcha());

// 2. Add protectRoute to custom sensitive endpoints
app.post('/api/submit-form', protectRoute, (req, res) => {
  // Session details are attached to request on success
  const { token, createdAt } = req.captchaSession;
  
  res.status(200).json({
    success: true,
    message: "Captcha verification passed!",
    token
  });
});

app.listen(4000);
```

### Frontend Integration (React)
Import and mount the frontend component in your React forms:

```jsx
// App.jsx
import { useState } from 'react';
import { PassNGoCaptcha } from 'pass-n-go-client';

export default function MyForm() {
  const [captchaToken, setCaptchaToken] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!captchaToken) {
      alert("Please solve the CAPTCHA!");
      return;
    }

    const response = await fetch('/api/submit-form', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-captcha-token': captchaToken // Submit token header
      },
      body: JSON.stringify({ data: "my-payload" })
    });
    
    const result = await response.json();
    console.log(result);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input type="text" placeholder="Your Name" required />
      
      {/* CAPTCHA Widget Container */}
      <PassNGoCaptcha 
        apiBaseUrl="http://localhost:4000/api/captcha"
        theme="dark"
        onSuccess={(token) => setCaptchaToken(token)}
        onError={(err) => console.error("Captcha Error:", err)}
      />

      <button type="submit">Submit Form</button>
    </form>
  );
}
```

---

## ♿ Accessibility Features
* **Screen Reader Support:** Updates and progress are read out loud automatically using an `aria-live="polite"` region.
* **High Contrast & Clear Focus:** Visual outlines and color contrasts are designed to meet standard accessibility guidelines (WCAG 2.1 AA).
* **Keyboard Navigation:** Users can fully navigate the grid using the `Tab` and arrow keys, selecting items using standard keys (`Enter` / `Space`).

---

## 📄 License
ISC License. Feel free to copy, modify, and distribute.
