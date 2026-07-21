import { PrismaClient } from '@prisma/client';

let prismaInstance = null;

/**
 * Returns the active PrismaClient singleton instance.
 * Instantiates a new PrismaClient if one does not exist.
 *
 * @returns {PrismaClient}
 */
export function getPrisma() {
  if (!prismaInstance) {
    prismaInstance = new PrismaClient();
  }
  return prismaInstance;
}

/**
 * Sets or overrides the active PrismaClient instance.
 * Useful for custom dependency injection in configureCaptcha.
 *
 * @param {PrismaClient} client
 */
export function setPrisma(client) {
  prismaInstance = client;
}

export default getPrisma;
