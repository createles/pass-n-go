import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fileUrl from 'url';
import { configureCaptcha, protectRoute } from './index.js';

dotenv.config();

const __dirname = path.dirname(fileUrl.fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());

// Serve static assets (transparent PNG icons)
app.use('/assets', express.static(path.join(__dirname, 'public/assets')));

// Mount CAPTCHA API endpoints (/start and /validate)
app.use('/api/captcha', configureCaptcha());

// Example protected endpoint leveraging protectRoute middleware
app.post('/api/protected', protectRoute, (req, res) => {
  res.json({
    success: true,
    message: 'Access granted: Protected route reached with valid CAPTCHA token.',
    session: {
      token: req.captchaSession.token,
      isSolved: req.captchaSession.isSolved,
      createdAt: req.captchaSession.createdAt
    }
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Pass-N-Go Server running on http://localhost:${PORT}`);
  });
}

export default app;
