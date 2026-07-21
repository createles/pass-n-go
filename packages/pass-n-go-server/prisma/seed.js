import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const initialChallenges = [
  { imagePath: '/assets/bird.png', instructions: 'Click on the bird', gridSize: 3 },
  { imagePath: '/assets/pencil.png', instructions: 'Click on the pencil', gridSize: 3 },
  { imagePath: '/assets/shovel.png', instructions: 'Click on the shovel', gridSize: 3 },
  { imagePath: '/assets/star.png', instructions: 'Click on the star', gridSize: 3 },
  { imagePath: '/assets/bell.png', instructions: 'Click on the bell', gridSize: 3 },
  { imagePath: '/assets/key.png', instructions: 'Click on the key', gridSize: 3 },
  { imagePath: '/assets/heart.png', instructions: 'Click on the heart', gridSize: 3 },
  { imagePath: '/assets/cup.png', instructions: 'Click on the coffee cup', gridSize: 3 },
  { imagePath: '/assets/umbrella.png', instructions: 'Click on the umbrella', gridSize: 3 },
  { imagePath: '/assets/cloud.png', instructions: 'Click on the cloud', gridSize: 3 },
  { imagePath: '/assets/lightning.png', instructions: 'Click on the lightning bolt', gridSize: 3 },
  { imagePath: '/assets/moon.png', instructions: 'Click on the crescent moon', gridSize: 3 },
  { imagePath: '/assets/sun.png', instructions: 'Click on the sun', gridSize: 3 },
  { imagePath: '/assets/diamond.png', instructions: 'Click on the diamond', gridSize: 3 },
  { imagePath: '/assets/house.png', instructions: 'Click on the house', gridSize: 3 },
  { imagePath: '/assets/flower.png', instructions: 'Click on the flower', gridSize: 3 },
  { imagePath: '/assets/scissors.png', instructions: 'Click on the scissors', gridSize: 3 },
  { imagePath: '/assets/car.png', instructions: 'Click on the car', gridSize: 3 },
  { imagePath: '/assets/apple.png', instructions: 'Click on the apple', gridSize: 3 },
  { imagePath: '/assets/fish.png', instructions: 'Click on the fish', gridSize: 3 },
  { imagePath: '/assets/clock.png', instructions: 'Click on the clock', gridSize: 3 },
  { imagePath: '/assets/envelope.png', instructions: 'Click on the envelope', gridSize: 3 },
  { imagePath: '/assets/lightbulb.png', instructions: 'Click on the lightbulb', gridSize: 3 },
  { imagePath: '/assets/anchor.png', instructions: 'Click on the anchor', gridSize: 3 },
  { imagePath: '/assets/lock.png', instructions: 'Click on the lock', gridSize: 3 },
  { imagePath: '/assets/trash.png', instructions: 'Click on the trash can', gridSize: 3 },
  { imagePath: '/assets/shield.png', instructions: 'Click on the shield', gridSize: 3 },
  { imagePath: '/assets/bookmark.png', instructions: 'Click on the bookmark', gridSize: 3 },
  { imagePath: '/assets/target.png', instructions: 'Click on the target', gridSize: 3 },
  { imagePath: '/assets/camera.png', instructions: 'Click on the camera', gridSize: 3 }
];

async function main() {
  console.log('Connecting to MongoDB Atlas...');
  await prisma.$connect();
  console.log('Connected! Seeding Pass-N-Go Challenge collection...');

  let seededCount = 0;
  for (const item of initialChallenges) {
    const existing = await prisma.challenge.findFirst({
      where: { imagePath: item.imagePath }
    });

    if (!existing) {
      await prisma.challenge.create({
        data: {
          imagePath: item.imagePath,
          instructions: item.instructions,
          gridSize: item.gridSize,
          targets: [
            { xMin: 0.0, xMax: 1.0, yMin: 0.0, yMax: 1.0 }
          ]
        }
      });
      seededCount++;
      console.log(`✓ Inserted: ${item.instructions}`);
    } else {
      console.log(`- Exists: ${item.instructions}`);
    }
  }

  const total = await prisma.challenge.count();
  console.log(`Successfully completed seeding! Total challenges in DB: ${total} (newly added: ${seededCount})`);
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
