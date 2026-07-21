import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createCanvas, loadImage } from 'canvas';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const outputDir = path.join(__dirname, './public/assets');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Locate lucide-static icons directory (checking monorepo workspace resolution)
let lucideDir = path.join(__dirname, '../../node_modules/lucide-static/icons');
if (!fs.existsSync(lucideDir)) {
  lucideDir = path.join(__dirname, './node_modules/lucide-static/icons');
}

const icons = [
  { name: 'bird.png', label: 'bird', lucide: 'bird.svg', strokeColor: '#FFD700' },
  { name: 'pencil.png', label: 'pencil', lucide: 'pencil.svg', strokeColor: '#FFB300' },
  { name: 'shovel.png', label: 'shovel', lucide: 'shovel.svg', strokeColor: '#90A4AE' },
  { name: 'star.png', label: 'star', lucide: 'star.svg', strokeColor: '#FFC107' },
  { name: 'bell.png', label: 'bell', lucide: 'bell.svg', strokeColor: '#FFC107' },
  { name: 'key.png', label: 'key', lucide: 'key.svg', strokeColor: '#FFC107' },
  { name: 'heart.png', label: 'heart', lucide: 'heart.svg', strokeColor: '#EF4444' },
  { name: 'cup.png', label: 'coffee cup', lucide: 'coffee.svg', strokeColor: '#14B8A6' },
  { name: 'umbrella.png', label: 'umbrella', lucide: 'umbrella.svg', strokeColor: '#A855F7' },
  { name: 'cloud.png', label: 'cloud', lucide: 'cloud.svg', strokeColor: '#38BDF8' },
  { name: 'lightning.png', label: 'lightning bolt', lucide: 'zap.svg', strokeColor: '#FACC15' },
  { name: 'moon.png', label: 'crescent moon', lucide: 'moon.svg', strokeColor: '#FACD15' },
  { name: 'sun.png', label: 'sun', lucide: 'sun.svg', strokeColor: '#FB923C' },
  { name: 'diamond.png', label: 'diamond', lucide: 'gem.svg', strokeColor: '#06B6D4' },
  { name: 'house.png', label: 'house', lucide: 'house.svg', strokeColor: '#F97316' },
  { name: 'flower.png', label: 'flower', lucide: 'flower-2.svg', strokeColor: '#EC4899' },
  { name: 'scissors.png', label: 'scissors', lucide: 'scissors.svg', strokeColor: '#94A3B8' },
  { name: 'car.png', label: 'car', lucide: 'car.svg', strokeColor: '#0EA5E9' },
  { name: 'apple.png', label: 'apple', lucide: 'apple.svg', strokeColor: '#EF4444' },
  { name: 'fish.png', label: 'fish', lucide: 'fish.svg', strokeColor: '#F97316' },
  { name: 'clock.png', label: 'clock', lucide: 'clock.svg', strokeColor: '#8B5CF6' },
  { name: 'envelope.png', label: 'envelope', lucide: 'mail.svg', strokeColor: '#F59E0B' },
  { name: 'lightbulb.png', label: 'lightbulb', lucide: 'lightbulb.svg', strokeColor: '#FDE047' },
  { name: 'anchor.png', label: 'anchor', lucide: 'anchor.svg', strokeColor: '#64748B' },
  { name: 'lock.png', label: 'lock', lucide: 'lock.svg', strokeColor: '#EAB308' },
  { name: 'trash.png', label: 'trash can', lucide: 'trash-2.svg', strokeColor: '#94A3B8' },
  { name: 'shield.png', label: 'shield', lucide: 'shield.svg', strokeColor: '#22C55E' },
  { name: 'bookmark.png', label: 'bookmark', lucide: 'bookmark.svg', strokeColor: '#AB47BC' },
  { name: 'target.png', label: 'target', lucide: 'target.svg', strokeColor: '#F43F5E' },
  { name: 'camera.png', label: 'camera', lucide: 'camera.svg', strokeColor: '#64748B' }
];

async function generateAllIcons() {
  console.log(`Generating ${icons.length} accessible high-contrast Lucide SVG icon assets...`);

  for (const item of icons) {
    const lucidePath = path.join(lucideDir, item.lucide);
    if (!fs.existsSync(lucidePath)) {
      throw new Error(`Missing Lucide SVG icon: ${item.lucide} at ${lucidePath}`);
    }

    let rawSvg = fs.readFileSync(lucidePath, 'utf8');
    // Inject stroke color and enhanced 2.2px line width for maximum legibility
    rawSvg = rawSvg
      .replace(/stroke="currentColor"/g, `stroke="${item.strokeColor}"`)
      .replace(/stroke-width="2"/g, 'stroke-width="2.2"');

    const svgImg = await loadImage(Buffer.from(rawSvg));

    const canvas = createCanvas(512, 512);
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, 512, 512);

    // Render SVG centered on 512x512 canvas with crisp high-DPI margins
    ctx.drawImage(svgImg, 48, 48, 416, 416);

    const filePath = path.join(outputDir, item.name);
    fs.writeFileSync(filePath, canvas.toBuffer('image/png'));
    console.log(`✓ Generated ${item.name} (${item.label}) using ${item.lucide}`);
  }

  console.log('All 30 icon assets successfully generated into public/assets!');
}

generateAllIcons().catch((err) => {
  console.error('Failed generating icons:', err);
  process.exit(1);
});
