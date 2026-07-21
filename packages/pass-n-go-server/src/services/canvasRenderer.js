import { createCanvas, loadImage } from 'canvas';
import path from 'path';

const imageCache = new Map();
const MAX_CACHE_SIZE = 100;

/**
 * Loads an image asset using canvas loadImage with in-memory caching.
 * Prevents filesystem reads on subsequent requests.
 *
 * @param {string} fullPath - Absolute path to asset file
 * @returns {Promise<import('canvas').Image>}
 */
async function getCachedImage(fullPath) {
  if (imageCache.has(fullPath)) {
    const img = imageCache.get(fullPath);
    imageCache.delete(fullPath);
    imageCache.set(fullPath, img);
    return img;
  }
  const img = await loadImage(fullPath);
  if (imageCache.size >= MAX_CACHE_SIZE) {
    const firstKey = imageCache.keys().next().value;
    imageCache.delete(firstKey);
  }
  imageCache.set(fullPath, img);
  return img;
}

/**
 * Clears the in-memory asset image cache.
 */
export function clearImageCache() {
  imageCache.clear();
}

/**
 * Renders a 3x3 CAPTCHA grid image with 1 target icon and 8 decoy icons.
 *
 * @param {Object} options
 * @param {string} options.targetImagePath - Relative or absolute path to the target PNG icon.
 * @param {Array<string>} options.allAssetPaths - Array of all available asset file paths.
 * @param {string} [options.assetsBaseDir] - Base directory containing asset files.
 * @param {string} [options.theme='dark'] - 'dark' or 'light' theme.
 * @param {number} [options.canvasSize=300] - Canvas width & height in pixels.
 * @returns {Promise<{ imageBuffer: Buffer, targetBounds: { targetXMin: number, targetXMax: number, targetYMin: number, targetYMax: number }, targetCellIndex: number }>}
 */
export async function generateCaptchaGrid({
  targetImagePath,
  allAssetPaths,
  assetsBaseDir,
  theme = 'dark',
  canvasSize = 600,
  isHoneypot = false,
  targetCellIndex: forcedCellIndex = null
}) {
  const canvas = createCanvas(canvasSize, canvasSize);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Set colors based on theme
  const isDark = theme === 'dark';
  const bgColor = isDark ? '#0f172a' : '#f8fafc';
  const gridColor = isDark ? '#334155' : '#cbd5e1';

  // Fill background
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvasSize, canvasSize);

  // Pick target cell index randomly from 0 to 8 (or -1 if honeypot zero-match), or use forcedCellIndex if provided
  const targetCellIndex = isHoneypot
    ? -1
    : (typeof forcedCellIndex === 'number' && forcedCellIndex >= 0 && forcedCellIndex < 9)
    ? forcedCellIndex
    : Math.floor(Math.random() * 9);

  // Filter out target from potential decoys
  const decoyPool = allAssetPaths.filter((p) => p !== targetImagePath);

  // Select 9 decoys if honeypot (zero-match), else 8 decoys
  const decoyCount = isHoneypot ? 9 : 8;
  const selectedDecoys = [];
  const poolCopy = [...decoyPool];
  for (let i = 0; i < decoyCount; i++) {
    if (poolCopy.length === 0) {
      poolCopy.push(...decoyPool);
    }
    const randomIndex = Math.floor(Math.random() * poolCopy.length);
    selectedDecoys.push(poolCopy.splice(randomIndex, 1)[0]);
  }

  // Cell size
  const cellSize = canvasSize / 3;
  const padding = cellSize * 0.15; // 15% padding for clarity
  const iconDrawSize = cellSize - padding * 2;

  let decoyIdx = 0;
  for (let cellIndex = 0; cellIndex < 9; cellIndex++) {
    const row = Math.floor(cellIndex / 3);
    const col = cellIndex % 3;

    const cellX = col * cellSize;
    const cellY = row * cellSize;

    // Icon image path
    const isTarget = !isHoneypot && cellIndex === targetCellIndex;
    const relativePath = isTarget ? targetImagePath : selectedDecoys[decoyIdx++];

    // Resolve full file path
    const fullPath = assetsBaseDir
      ? path.join(assetsBaseDir, path.basename(relativePath))
      : relativePath;

    try {
      const img = await getCachedImage(fullPath);
      // Center icon inside cell with padding
      ctx.drawImage(
        img,
        cellX + padding,
        cellY + padding,
        iconDrawSize,
        iconDrawSize
      );
    } catch (err) {
      console.error(`Failed to load asset image at ${fullPath}:`, err);
    }
  }

  // Draw 3x3 grid lines
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = Math.max(2, Math.round(canvasSize / 150));

  for (let i = 1; i < 3; i++) {
    // Vertical line
    ctx.beginPath();
    ctx.moveTo(i * cellSize, 0);
    ctx.lineTo(i * cellSize, canvasSize);
    ctx.stroke();

    // Horizontal line
    ctx.beginPath();
    ctx.moveTo(0, i * cellSize);
    ctx.lineTo(canvasSize, i * cellSize);
    ctx.stroke();
  }

  // Calculate target bounding box as relative percentages [0.0, 1.0]
  let targetBounds;
  if (isHoneypot) {
    targetBounds = {
      targetXMin: -1.0,
      targetXMax: -1.0,
      targetYMin: -1.0,
      targetYMax: -1.0
    };
  } else {
    const targetCol = targetCellIndex % 3;
    const targetRow = Math.floor(targetCellIndex / 3);

    targetBounds = {
      targetXMin: targetCol / 3.0,
      targetXMax: (targetCol + 1) / 3.0,
      targetYMin: targetRow / 3.0,
      targetYMax: (targetRow + 1) / 3.0
    };
  }

  const imageBuffer = canvas.toBuffer('image/png');

  return {
    imageBuffer,
    targetBounds,
    targetCellIndex
  };
}
