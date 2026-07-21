import { verifySolvedSession } from '../services/captchaService.js';

/**
 * Middleware function to protect Express backend routes using Pass-N-Go CAPTCHA validation.
 * Supports direct middleware signature: `protectRoute`
 * and parameterized signature: `protectRoute({ headerName: 'x-captcha-token' })`
 *
 * @param {Object|Function} [reqOrOptions] - Express request object or configuration options
 * @param {Object} [res] - Express response object
 * @param {Function} [next] - Express next middleware function
 */
export function protectRoute(reqOrOptions, res, next) {
  // If invoked directly as middleware: protectRoute(req, res, next)
  if (reqOrOptions && reqOrOptions.headers && typeof next === 'function') {
    return handleProtect(reqOrOptions, res, next, {});
  }

  // Otherwise, invoked as options factory: protectRoute(options)(req, res, next)
  const options = reqOrOptions || {};
  return (req, resFn, nextFn) => handleProtect(req, resFn, nextFn, options);
}

async function handleProtect(req, res, next, options = {}) {
  try {
    const headerName = options.headerName || 'x-captcha-token';
    const consumeToken = options.consumeToken !== false; // Default: true (single-use token)

    // Extract token from request headers (case-insensitive lookup)
    const token =
      req.get(headerName) ||
      req.headers[headerName.toLowerCase()] ||
      req.get('x-captcha-token') ||
      req.get('x-captcha-session-token') ||
      req.get('authorization')?.replace(/^Bearer\s+/i, '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: CAPTCHA token header missing.'
      });
    }

    const verification = await verifySolvedSession(token, { consume: consumeToken });
    if (!verification.valid) {
      const statusCode = (verification.reason === 'missing_token' || verification.reason === 'not_found') ? 401 : 403;
      return res.status(statusCode).json({
        success: false,
        message: verification.message
      });
    }

    // Attach validated session to request object
    req.captchaSession = verification.session;
    return next();
  } catch (error) {
    console.error('Error in protectRoute middleware:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error during CAPTCHA token validation.'
    });
  }
}

export default protectRoute;
