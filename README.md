<p align="center">
  <a href="https://opensource.org/licenses/ISC"><img src="https://img.shields.io/badge/License-ISC-blue.svg" alt="License: ISC" /></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg" alt="Node.js Version" /></a>
  <a href="https://react.dev"><img src="https://img.shields.io/badge/React-18-61DAFB.svg?logo=react&logoColor=white" alt="React" /></a>
  <a href="https://expressjs.com"><img src="https://img.shields.io/badge/Express-4-000000.svg?logo=express&logoColor=white" alt="Express" /></a>
  <a href="https://www.prisma.io"><img src="https://img.shields.io/badge/Prisma-MongoDB-2D3748.svg?logo=prisma&logoColor=white" alt="Prisma MongoDB" /></a>
  <a href="#-accessibility--keyboard-navigation-wcag-21-aa"><img src="https://img.shields.io/badge/WCAG-2.1%20AA-purple.svg" alt="WCAG 2.1 AA" /></a>
</p>

# 🛡️ Pass-N-Go — Modular, Full-Stack CAPTCHA Middleware Suite

🌍 **Language Options**: **English (Current)** | [日本語 (Japanese)](README.ja.md)

---

Pass-N-Go is a secure, developer-friendly, and easy-to-customize CAPTCHA package built for **Node.js, Express, Prisma, MongoDB, and React**. It protects your backend APIs from bot traffic, spam scripts, and automated attacks in an easy to install package. 

## 🌐 Live Interactive Demo
👉 **[Try the Pass-N-Go Live Demo](https://pass-n-go-captcha.up.railway.app/)**

---

## 📸 Media & Interface Showcase

### 🚀 Interactive Demos & Flow Showcase

<p align="center">
  <b>⚡ Overview Hero Live Preview</b><br/>
  <img src="docs/assets/pass-n-go-landing.gif" alt="Overview Hero Live Preview" width="850" />
</p>

See how you can use Pass-n-go in your apps:

<table width="100%">
  <tr>
    <td width="50%" align="center" valign="top">
      <b>📋 Protected Form Submission</b><br/><br/>
      <img src="docs/assets/pass-n-go-protected-form.gif" alt="Protected Form Submission" width="100%" /><br/><br/>
      <sub>📋 <b>Form Protection Flow:</b> Protecting a contact/login form submission pipeline.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <b>🔐 Protected Page Access</b><br/><br/>
      <img src="docs/assets/pass-n-go-protected-page.gif" alt="Protected Page Access" width="100%" /><br/><br/>
      <sub>🔐 <b>Protected Endpoint Routing:</b> Express route guard (protectRoute) live validation.</sub>
    </td>
  </tr>
</table>

### 🎨 Dark & Light Theme Modes
The frontend component supports automatic dark and light modes, seamlessly blending into your application's design system:

<table width="100%">
  <tr>
    <td width="50%" align="center">
      <b>🌒 Dark Theme (Default)</b><br/><br/>
      <img src="docs/assets/pass-n-go-dark.png" alt="Pass-N-Go Dark Theme" width="285" />
    </td>
    <td width="50%" align="center">
      <b>☀️ Light Theme</b><br/><br/>
      <img src="docs/assets/pass-n-go-light.png" alt="Pass-N-Go Light Theme" width="285" />
    </td>
  </tr>
</table>

### ♿ Accessibility & Keyboard Navigation (WCAG 2.1 AA)
Pass-N-Go is built from the ground up to be accessible. Pressing `Tab` focuses an interactive 3x3 overlay grid for screen reader users and keyboard navigation:

<table width="100%">
  <tr>
    <td width="40%" align="center">
      <b>⌨️ Keyboard Grid Overlay Mode</b><br/><br/>
      <img src="docs/assets/pass-n-go-keyboard-accessibility.gif" alt="Keyboard Grid Overlay" width="340" />
    </td>
    <td width="60%" align="center">
      <b>♿ ARIA Live Region Announcements</b><br/><br/>
      <img src="docs/assets/pass-n-go-aria-accessibility.gif" alt="ARIA Live Region Announcements" width="100%" />
    </td>
  </tr>
</table>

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
* The server stores only ~30 simple, transparent icons. When a user requests a challenge, the server uses `node-canvas` to stitch a random 3x3 grid of these icons on the fly.
* The icons are randomly selected and placed onto the created grid, allowing for millions of possible grid layouts to prevent brute force bots and repeated guesswork attempts.

### 3. Smart Abuse & Bot Protections 🚨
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

For a full break-down of the implementation flow, check: [Implementation Flow & Tutorial](implementation_flow_tutorial.md)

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
Import and mount the frontend component in your React forms. By default, `apiBaseUrl` defaults to `/api/captcha`:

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
      
      {/* CAPTCHA Widget Container (apiBaseUrl defaults to "/api/captcha") */}
      <PassNGoCaptcha 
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
