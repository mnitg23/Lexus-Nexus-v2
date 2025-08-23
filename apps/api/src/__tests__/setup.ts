import { beforeAll, afterAll, afterEach } from 'vitest';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'file:./test.db',
    },
  },
});

beforeAll(async () => {
  // Setup test database
  await prisma.$connect();
});

afterEach(async () => {
  // Clean up database after each test
  await prisma.task.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  // Cleanup
  await prisma.$disconnect();
});

// Make prisma available globally in tests
global.prisma = prisma;