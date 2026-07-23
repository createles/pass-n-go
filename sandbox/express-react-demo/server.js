import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { configureCaptcha, protectRoute } from 'pass-n-go-server';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables (fallback to pass-n-go-server package .env if needed)
dotenv.config();
if (!process.env.DATABASE_URL) {
  dotenv.config({ path: path.join(__dirname, '../../packages/pass-n-go-server/.env') });
}

const app = express();
const PORT = process.env.PORT || 4000;

// Enable CORS & JSON parsing
app.use(cors());
app.use(express.json());

// Serve static assets from server package if needed
const serverAssetsPath = path.join(__dirname, '../../packages/pass-n-go-server/public');
app.use('/assets', express.static(path.join(serverAssetsPath, 'assets')));

// 1. Mount Pass-N-Go CAPTCHA API routes (/api/captcha/start & /api/captcha/validate)
app.use('/api/captcha', configureCaptcha());

// 2. Protect a sample endpoint with protectRoute middleware
app.post('/api/protected-submit', protectRoute, (req, res) => {
  const { username, message } = req.body;
  const session = req.captchaSession;

  res.status(200).json({
    success: true,
    message: '🎉 Protected form submission successful! Access Granted.',
    data: {
      username: username || 'Anonymous User',
      message: message || 'Hello Pass-N-Go!',
      captchaVerifiedAt: session.updatedAt,
      sessionId: session.id
    }
  });
});

// 3. Protect a sample webpage resource endpoint with protectRoute middleware
app.get('/api/protected-page', protectRoute, (req, res) => {
  const session = req.captchaSession;

  res.status(200).json({
    success: true,
    title: '🔐 Secure Vault - Confidential Executive Dashboard',
    message: 'Access Granted! Pass-N-Go middleware successfully validated your human verification session.',
    confidentialData: {
      clearanceLevel: 'Level 5 Alpha (Verified)',
      securityStatus: 'VERIFIED_HUMAN_SESSION',
      sessionId: session.id,
      verifiedAt: session.updatedAt,
      systemMetrics: {
        activeShields: 'Pass-N-Go Express Middleware v1.0',
        threatLevel: 'Zero (Automated Bot Blocked)',
        serverTimestamp: new Date().toISOString()
      }
    }
  });
});

// 4. Serve compiled Vite React frontend in production if dist directory exists
const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));

  // SPA Fallback for client-side routing
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Pass-N-Go Sandbox Backend running on port ${PORT}`);
  console.log(`   - CAPTCHA API: /api/captcha`);
  console.log(`   - Protected Route: /api/protected-submit\n`);
});
