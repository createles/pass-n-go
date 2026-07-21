import crypto from 'crypto';
import path from 'path';
import fileUrl from 'url';
import { generateCaptchaGrid } from './canvasRenderer.js';
import { getPrisma } from '../prismaClient.js';

const __dirname = path.dirname(fileUrl.fileURLToPath(import.meta.url));
const assetsBaseDir = path.resolve(__dirname, '../../public/assets');

let cachedAssetPaths = null;
async function getAllAssetPaths(prisma) {
  if (cachedAssetPaths) return cachedAssetPaths;
  const challenges = await prisma.challenge.findMany({ select: { imagePath: true } });
  cachedAssetPaths = challenges.map((c) => c.imagePath);
  return cachedAssetPaths;
}

/**
 * Helper: Fisher-Yates (Knuth) Shuffle for unbiased array randomization
 */
function fisherYatesShuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Creates a new CAPTCHA session with 3 dynamic challenge steps.
 *
 * @param {Object} options
 * @param {string} [options.theme='dark']
 * @param {boolean} [options.injectHoneypot=false] - Optionally inject a zero-match honeypot step
 * @returns {Promise<{ token: string, currentStep: number, totalSteps: number, instruction: string, imageBase64: string }>}
 */
export async function startSession({ theme = 'dark', injectHoneypot, honeypotRate = 0.10, maxFails = 3 } = {}) {
  // 1. Fetch available challenges from DB
  const prisma = getPrisma();
  const challenges = await prisma.challenge.findMany();
  if (!challenges || challenges.length < 3) {
    throw new Error('Insufficient challenge assets seeded in database.');
  }

  // 2. Randomly select 3 distinct challenges for the 3 steps using Fisher-Yates shuffle
  const shuffled = fisherYatesShuffle(challenges);
  const selectedChallenges = shuffled.slice(0, 3);
  const allAssetPaths = await getAllAssetPaths(prisma);

  // 3. Determine probabilistic honeypot injection (default 10% chance)
  const shouldInjectHoneypot = typeof injectHoneypot === 'boolean'
    ? injectHoneypot
    : (Math.random() < Number(honeypotRate));

  const honeypotStepIdx = shouldInjectHoneypot ? Math.floor(Math.random() * 3) : -1;

  // 4. Generate steps state and hit-zones
  const steps = [];
  const renderedImages = [];

  for (let i = 0; i < selectedChallenges.length; i++) {
    const ch = selectedChallenges[i];
    const isHoneypot = Boolean(ch.isHoneypot || (shouldInjectHoneypot && i === honeypotStepIdx));

    const { imageBuffer, targetBounds } = await generateCaptchaGrid({
      targetImagePath: ch.imagePath,
      allAssetPaths,
      assetsBaseDir,
      theme,
      canvasSize: 600,
      isHoneypot
    });

    steps.push({
      step: i + 1,
      instruction: ch.instructions,
      targetXMin: targetBounds.targetXMin,
      targetXMax: targetBounds.targetXMax,
      targetYMin: targetBounds.targetYMin,
      targetYMax: targetBounds.targetYMax,
      imagePath: ch.imagePath,
      isHoneypot
    });

    renderedImages.push(imageBuffer.toString('base64'));
  }

  // 4. Create session token & store session document in MongoDB
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 min TTL

  await prisma.captchaSession.create({
    data: {
      token,
      currentStep: 1,
      totalSteps: 3,
      isSolved: false,
      failedAttempts: 0,
      maxFails: maxFails || 3,
      steps,
      clickIntervals: [],
      clickCount: 0,
      createdAt: new Date(),
      expiresAt
    }
  });

  return {
    token,
    currentStep: 1,
    totalSteps: 3,
    instruction: steps[0].instruction,
    imageBase64: `data:image/png;base64,${renderedImages[0]}`
  };
}

/**
 * Validates a user's click relative coordinates against the current step target bounds.
 * Incorporates Phase 3 Telemetry: speed bounds (<1.5s), interval checks, throttling (max 5 clicks), and honeypot traps.
 *
 * @param {Object} options
 * @param {string} options.token - Active CAPTCHA session token.
 * @param {number} options.x - Normalized x coordinate (0.0 to 1.0 or 0 to 100).
 * @param {number} options.y - Normalized y coordinate (0.0 to 1.0 or 0 to 100).
 * @param {string} [options.theme='dark']
 * @returns {Promise<Object>}
 */
export async function validateClick({ token, x, y, isNotOnScreen = false, theme = 'dark' }) {
  if (!token) {
    return { success: false, message: 'Missing session token.' };
  }

  const prisma = getPrisma();

  // Normalize x and y to 0.0 - 1.0 range if passed as 0 - 100 percentage
  let normX = Number(x);
  let normY = Number(y);
  if (normX > 1.0) normX = normX / 100.0;
  if (normY > 1.0) normY = normY / 100.0;

  // 1. Fetch session from DB
  const session = await prisma.captchaSession.findUnique({
    where: { token }
  });

  if (!session) {
    return { success: false, message: 'Session not found or expired.' };
  }

  if (session.isSolved) {
    return { success: true, isSolved: true, message: 'CAPTCHA session already completed.' };
  }

  if (new Date() > new Date(session.expiresAt)) {
    await prisma.captchaSession.delete({ where: { token } }).catch(() => {});
    return { success: false, message: 'Session expired.' };
  }

  // TELEMETRY RULE 1: Strict Throttling Bounds (Max 5 clicks total per session token)
  if (session.clickCount >= 5) {
    await prisma.captchaSession.delete({ where: { token } }).catch(() => {});
    return {
      success: false,
      failFast: true,
      message: 'Rate limit exceeded: Maximum 5 click attempts allowed per session.'
    };
  }

  const now = new Date();
  const nowMs = now.getTime();

  // TELEMETRY RULE 2: Speed Bounds Limit (< 1.5s failure check on initial click)
  if (session.clickCount === 0 || !session.lastClickAt) {
    const timeDeltaMs = nowMs - new Date(session.createdAt).getTime();
    if (timeDeltaMs < 1500) {
      await prisma.captchaSession.delete({ where: { token } }).catch(() => {});
      return {
        success: false,
        failFast: true,
        message: 'Bot activity detected: First click submitted too fast (< 1.5s).'
      };
    }
  }

  // TELEMETRY RULE 3: Click Interval Checks (Sub-human Reaction Floor & Macro Script Detection)
  let clickIntervals = session.clickIntervals || [];
  if (session.lastClickAt) {
    const interClickIntervalMs = nowMs - new Date(session.lastClickAt).getTime();

    // 1. Sub-human reaction speed floor between steps (< 250ms)
    if (interClickIntervalMs < 250) {
      await prisma.captchaSession.delete({ where: { token } }).catch(() => {});
      return {
        success: false,
        failFast: true,
        message: 'Bot activity detected: Inter-click reaction speed too fast (< 250ms).'
      };
    }

    clickIntervals = [...clickIntervals, interClickIntervalMs];
  }

  // 2. Microsecond-level macro script detection (exact identical consecutive timing < 15ms delta)
  if (clickIntervals.length >= 2) {
    const lastDiff = Math.abs(clickIntervals[clickIntervals.length - 1] - clickIntervals[clickIntervals.length - 2]);
    if (lastDiff < 15) {
      await prisma.captchaSession.delete({ where: { token } }).catch(() => {});
      return {
        success: false,
        failFast: true,
        message: 'Bot activity detected: Microsecond macro script timing pattern detected.'
      };
    }
  }

  const currentStepIdx = session.currentStep - 1;
  const currentStepData = session.steps[currentStepIdx];

  if (!currentStepData) {
    await prisma.captchaSession.delete({ where: { token } }).catch(() => {});
    return { success: false, message: 'Invalid session step state.' };
  }

  // Evaluate action type (grid click vs. "Item not on screen" button)
  const isNotOnScreenAction = Boolean(isNotOnScreen || (normX === -1 && normY === -1));

  // 2. Evaluate hit status
  let isHit = false;
  if (currentStepData.isHoneypot) {
    // Honeypot step: item is NOT present. Only "Item not on screen" button is valid.
    isHit = isNotOnScreenAction;
  } else {
    // Normal step: item IS present. Only clicking matching cell bounds is valid.
    if (!isNotOnScreenAction) {
      isHit =
        normX >= currentStepData.targetXMin &&
        normX <= currentStepData.targetXMax &&
        normY >= currentStepData.targetYMin &&
        normY <= currentStepData.targetYMax;
    }
  }

  // 3. RETRY / FAIL HANDLING: Incorrect click or invalid selection
  if (!isHit) {
    const nextFailedAttempts = (session.failedAttempts || 0) + 1;
    const maxFails = session.maxFails || 3;

    if (nextFailedAttempts < maxFails) {
      // Re-shuffle icon positions on current challenge step canvas
      const allAssetPaths = await getAllAssetPaths(prisma);

      const { imageBuffer, targetBounds } = await generateCaptchaGrid({
        targetImagePath: currentStepData.imagePath,
        allAssetPaths,
        assetsBaseDir,
        theme,
        canvasSize: 600,
        isHoneypot: currentStepData.isHoneypot
      });

      const updatedSteps = session.steps.map((st, idx) => {
        if (idx === currentStepIdx) {
          return {
            ...st,
            targetXMin: targetBounds.targetXMin,
            targetXMax: targetBounds.targetXMax,
            targetYMin: targetBounds.targetYMin,
            targetYMax: targetBounds.targetYMax
          };
        }
        return st;
      });

      await prisma.captchaSession.update({
        where: { token },
        data: {
          failedAttempts: nextFailedAttempts,
          steps: updatedSteps,
          lastClickAt: now,
          clickIntervals,
          clickCount: { increment: 1 }
        }
      });

      return {
        success: false,
        retryAllowed: true,
        failFast: false,
        failedAttempts: nextFailedAttempts,
        maxFails,
        message: `Incorrect target selection. Grid re-shuffled (${nextFailedAttempts}/${maxFails} attempts).`,
        imageBase64: `data:image/png;base64,${imageBuffer.toString('base64')}`,
        currentStep: session.currentStep,
        totalSteps: session.totalSteps,
        instruction: currentStepData.instruction
      };
    } else {
      // Reached maximum failed attempts: destroy session and issue brand new challenge set & session token
      await prisma.captchaSession.delete({ where: { token } }).catch(() => {});
      const newSession = await startSession({ theme, maxFails });

      return {
        success: false,
        retryAllowed: false,
        failFast: true,
        sessionReset: true,
        failedAttempts: nextFailedAttempts,
        maxFails,
        message: `Maximum failed attempts reached (${nextFailedAttempts}/${maxFails}). Challenge reset.`,
        newToken: newSession.token,
        token: newSession.token,
        currentStep: newSession.currentStep,
        totalSteps: newSession.totalSteps,
        instruction: newSession.instruction,
        imageBase64: newSession.imageBase64
      };
    }
  }

  // 4. STEP PROGRESSION: Correct click
  if (session.currentStep < session.totalSteps) {
    const nextStep = session.currentStep + 1;
    const nextStepData = session.steps[nextStep - 1];

    // Re-render canvas grid for next step image
    const allAssetPaths = await getAllAssetPaths(prisma);

    let targetCellIndex = null;
    if (!nextStepData.isHoneypot && typeof nextStepData.targetXMin === 'number' && nextStepData.targetXMin >= 0) {
      const col = Math.round(nextStepData.targetXMin * 3);
      const row = Math.round(nextStepData.targetYMin * 3);
      targetCellIndex = row * 3 + col;
    }

    const { imageBuffer } = await generateCaptchaGrid({
      targetImagePath: nextStepData.imagePath,
      allAssetPaths,
      assetsBaseDir,
      theme,
      canvasSize: 600,
      isHoneypot: nextStepData.isHoneypot,
      targetCellIndex
    });

    const clickCompletedAt = new Date();

    // Update session step in DB
    await prisma.captchaSession.update({
      where: { token },
      data: {
        currentStep: nextStep,
        lastClickAt: clickCompletedAt,
        clickIntervals: clickIntervals,
        clickCount: { increment: 1 }
      }
    });

    return {
      success: true,
      isSolved: false,
      currentStep: nextStep,
      totalSteps: session.totalSteps,
      instruction: nextStepData.instruction,
      imageBase64: `data:image/png;base64,${imageBuffer.toString('base64')}`
    };
  } else {
    // Final Step Solved!
    await prisma.captchaSession.update({
      where: { token },
      data: {
        isSolved: true,
        lastClickAt: now,
        clickIntervals: clickIntervals,
        clickCount: { increment: 1 }
      }
    });

    return {
      success: true,
      isSolved: true,
      token,
      message: 'CAPTCHA completed successfully!'
    };
  }
}

/**
 * Verifies if a given session token is solved, active, and valid.
 * Used by protectRoute middleware to protect Express endpoints.
 * Optionally consumes (deletes) the solved session token once verified.
 *
 * @param {string} token - Session token to verify
 * @param {Object} [options]
 * @param {boolean} [options.consume=true] - Whether to consume (delete) the token once verified
 * @returns {Promise<{ valid: boolean, reason?: string, message: string, session?: Object }>}
 */
export async function verifySolvedSession(token, { consume = true } = {}) {
  if (!token) {
    return { valid: false, reason: 'missing_token', message: 'Unauthorized: CAPTCHA token header missing.' };
  }

  const prisma = getPrisma();
  const session = await prisma.captchaSession.findUnique({
    where: { token }
  });

  if (!session) {
    return { valid: false, reason: 'not_found', message: 'Unauthorized: Invalid or unknown CAPTCHA session token.' };
  }

  if (new Date() > new Date(session.expiresAt)) {
    await prisma.captchaSession.delete({ where: { token } }).catch(() => {});
    return { valid: false, reason: 'expired', message: 'Forbidden: CAPTCHA session token has expired.' };
  }

  if (!session.isSolved) {
    return { valid: false, reason: 'unsolved', message: 'Forbidden: CAPTCHA session has not been solved.' };
  }

  if (consume) {
    await prisma.captchaSession.delete({ where: { token } }).catch(() => {});
  }

  return { valid: true, session };
}

