import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Returns the profile of the currently authenticated user.
   * @param userId - UUID of the user
   * @returns User record without the password field
   * @throws NotFoundException if user does not exist
   */
  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    const { password: _password, ...profile } = user;
    return profile;
  }

  /**
   * Returns all applications submitted by the authenticated user.
   * @param userId - UUID of the user
   * @returns List of applications with job details
   */
  async getMyApplications(userId: string) {
    return this.prisma.application.findMany({
      where: { userId },
      include: {
        job: {
          include: {
            recruiter: { select: { id: true, email: true } },
            company: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
