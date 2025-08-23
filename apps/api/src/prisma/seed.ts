import { PrismaClient } from '@prisma/client';
import { PasswordService } from '../utils/password';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create demo users
  const demoUser1 = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      name: 'Demo User',
      password: await PasswordService.hash('Password123'),
    },
  });

  const demoUser2 = await prisma.user.upsert({
    where: { email: 'jane@example.com' },
    update: {},
    create: {
      email: 'jane@example.com',
      name: 'Jane Doe',
      password: await PasswordService.hash('Password456'),
    },
  });

  console.log('👤 Created demo users:', { demoUser1: demoUser1.email, demoUser2: demoUser2.email });

  // Create demo tasks for user 1
  const tasks1 = await Promise.all([
    prisma.task.upsert({
      where: { id: 'task-1-demo' },
      update: {},
      create: {
        id: 'task-1-demo',
        title: 'Set up development environment',
        description: 'Install Node.js, PostgreSQL, and other development tools',
        status: 'COMPLETED',
        userId: demoUser1.id,
      },
    }),
    prisma.task.upsert({
      where: { id: 'task-2-demo' },
      update: {},
      create: {
        id: 'task-2-demo',
        title: 'Implement user authentication',
        description: 'Create login, register, and JWT token management',
        status: 'IN_PROGRESS',
        userId: demoUser1.id,
      },
    }),
    prisma.task.upsert({
      where: { id: 'task-3-demo' },
      update: {},
      create: {
        id: 'task-3-demo',
        title: 'Design mobile app UI',
        description: 'Create wireframes and prototypes for the mobile application',
        status: 'PENDING',
        userId: demoUser1.id,
      },
    }),
  ]);

  // Create demo tasks for user 2
  const tasks2 = await Promise.all([
    prisma.task.upsert({
      where: { id: 'task-4-demo' },
      update: {},
      create: {
        id: 'task-4-demo',
        title: 'Write project documentation',
        description: 'Document API endpoints and usage examples',
        status: 'PENDING',
        userId: demoUser2.id,
      },
    }),
    prisma.task.upsert({
      where: { id: 'task-5-demo' },
      update: {},
      create: {
        id: 'task-5-demo',
        title: 'Set up CI/CD pipeline',
        description: 'Configure automated testing and deployment',
        status: 'COMPLETED',
        userId: demoUser2.id,
      },
    }),
  ]);

  console.log('📋 Created demo tasks:', { 
    user1Tasks: tasks1.length, 
    user2Tasks: tasks2.length 
  });

  console.log('✅ Database seeding completed successfully!');
  console.log(`\n📧 Demo credentials:`);
  console.log(`   Email: demo@example.com`);
  console.log(`   Password: Password123`);
  console.log(`\n   Email: jane@example.com`);
  console.log(`   Password: Password456`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });