import express from 'express';
import captchaRouter from './src/routes/captchaRouter.js';
import { protectRoute } from './src/middleware/protectRoute.js';
import { startSession, validateClick, verifySolvedSession } from './src/services/captchaService.js';
import { setPrisma } from './src/prismaClient.js';

/**
 * Express Router factory function to configure Pass-N-Go CAPTCHA routes.
 *
 * @param {Object} [options]
 * @param {Object} [options.prisma] - Optional pre-configured PrismaClient instance to inject
 * @param {string} [options.databaseUrl] - Optional custom database URL override
 * @param {string} [options.secret] - Optional session secret / signing option
 * @returns {import('express').Router} Express router instance exposing /start and /validate endpoints
 */
export function configureCaptcha(options = {}) {
  if (options.prisma) {
    setPrisma(options.prisma);
  } else if (options.databaseUrl) {
    process.env.DATABASE_URL = options.databaseUrl;
  }

  const router = express.Router();
  router.use(express.json());
  router.use('/', captchaRouter);
  return router;
}

export { protectRoute, captchaRouter, startSession, validateClick, verifySolvedSession };
export default configureCaptcha;
