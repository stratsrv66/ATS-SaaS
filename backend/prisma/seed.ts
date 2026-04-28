import { PrismaClient, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config();

// Prisma v7 requires an explicit adapter
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter } as any);

/** Seeds the database with test users, a company, and sample job offers. */
async function main() {
  console.log('Seeding database...');

  const SALT_ROUNDS = 12;
  const recruiterPassword = await bcrypt.hash('Recruiter@123', SALT_ROUNDS);
  const userPassword = await bcrypt.hash('User@1234', SALT_ROUNDS);

  // Create recruiter
  const recruiter = await prisma.user.upsert({
    where: { email: 'recruiter@ats.dev' },
    update: {},
    create: {
      email: 'recruiter@ats.dev',
      password: recruiterPassword,
      role: Role.RECRUITER,
    },
  });

  // Create company for recruiter
  const company = await prisma.company.upsert({
    where: { ownerId: recruiter.id },
    update: {},
    create: {
      name: 'TechVision Inc.',
      ownerId: recruiter.id,
    },
  });

  // Create sample users
  const user1 = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      email: 'alice@example.com',
      password: userPassword,
      role: Role.USER,
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      email: 'bob@example.com',
      password: userPassword,
      role: Role.USER,
    },
  });

  // Create sample jobs
  const job1 = await prisma.job.upsert({
    where: { id: 'seed-job-1' },
    update: {},
    create: {
      id: 'seed-job-1',
      title: 'Senior Full-Stack Engineer',
      description:
        'We are looking for a Senior Full-Stack Engineer to join our growing team. You will work on building scalable web applications using React and NestJS.',
      location: 'Paris, France (Hybrid)',
      salary: '70k–90k EUR',
      recruiterId: recruiter.id,
      companyId: company.id,
    },
  });

  const job2 = await prisma.job.upsert({
    where: { id: 'seed-job-2' },
    update: {},
    create: {
      id: 'seed-job-2',
      title: 'DevOps Engineer',
      description:
        'Join our infrastructure team to manage CI/CD pipelines, Kubernetes clusters, and cloud deployments on AWS.',
      location: 'Remote',
      salary: '65k–85k EUR',
      recruiterId: recruiter.id,
      companyId: company.id,
    },
  });

  // Create sample applications
  await prisma.application.upsert({
    where: { userId_jobId: { userId: user1.id, jobId: job1.id } },
    update: {},
    create: {
      userId: user1.id,
      jobId: job1.id,
      status: 'INTERVIEW',
      notes: 'Strong React background, schedule technical interview.',
    },
  });

  await prisma.application.upsert({
    where: { userId_jobId: { userId: user2.id, jobId: job1.id } },
    update: {},
    create: {
      userId: user2.id,
      jobId: job1.id,
      status: 'APPLIED',
    },
  });

  await prisma.application.upsert({
    where: { userId_jobId: { userId: user1.id, jobId: job2.id } },
    update: {},
    create: {
      userId: user1.id,
      jobId: job2.id,
      status: 'APPLIED',
    },
  });

  console.log('\nSeed complete!');
  console.log('─────────────────────────────────');
  console.log('Recruiter  →  recruiter@ats.dev  /  Recruiter@123');
  console.log('User       →  alice@example.com  /  User@1234');
  console.log('User       →  bob@example.com    /  User@1234');
  console.log('─────────────────────────────────');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
