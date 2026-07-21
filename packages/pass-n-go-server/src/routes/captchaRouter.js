import { Router } from 'express';
import { startSession, validateClick } from '../services/captchaService.js';

const router = Router();

/**
 * POST /start - Initialize a new CAPTCHA session
 */
router.post('/start', async (req, res) => {
  try {
    const { theme = 'dark', injectHoneypot, honeypotRate } = req.body || {};
    const result = await startSession({ theme, injectHoneypot, honeypotRate });
    return res.status(201).json({
      success: true,
      ...result
    });
  } catch (error) {
    console.error('Error starting CAPTCHA session:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
});

/**
 * POST /validate - Validate click coordinate relative percentages
 */
router.post('/validate', async (req, res) => {
  try {
    const { token, x, y, isNotOnScreen = false, theme = 'dark' } = req.body || {};

    if (!token || (!isNotOnScreen && (x === undefined || y === undefined))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or missing validation request parameters.'
      });
    }

    const result = await validateClick({ token, x, y, isNotOnScreen, theme });

    if (!result.success) {
      const status = result.failFast ? 422 : 400;
      return res.status(status).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error('Error validating CAPTCHA click:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
});

export default router;
