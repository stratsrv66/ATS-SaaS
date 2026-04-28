import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

/** Manages the Prisma database connection lifecycle with NestJS. */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    // Prisma v7 requires an explicit adapter for the connection URL
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL,
    });
    super({ adapter });
  }

  /** Connects to the database when the module initializes. */
  async onModuleInit() {
    await this.$connect();
  }

  /** Gracefully disconnects when the module is destroyed. */
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
