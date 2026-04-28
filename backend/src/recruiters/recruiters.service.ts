import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCompanyDto } from './dto/create-company.dto';

@Injectable()
export class RecruitersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates a company profile for the recruiter.
   * Each recruiter can only own one company.
   * @param ownerId - ID of the authenticated recruiter
   * @param dto - Company name
   * @returns Created company record
   * @throws ConflictException if recruiter already has a company
   */
  async createCompany(ownerId: string, dto: CreateCompanyDto) {
    const existing = await this.prisma.company.findUnique({
      where: { ownerId },
    });
    if (existing)
      throw new ConflictException('You already have a company profile');

    return this.prisma.company.create({
      data: { name: dto.name, ownerId },
    });
  }

  /**
   * Returns the company owned by the authenticated recruiter.
   * @param ownerId - Recruiter ID
   * @throws NotFoundException if no company exists
   */
  async getMyCompany(ownerId: string) {
    const company = await this.prisma.company.findUnique({
      where: { ownerId },
      include: {
        jobs: { include: { _count: { select: { applications: true } } } },
      },
    });
    if (!company)
      throw new NotFoundException('No company found. Create one first.');
    return company;
  }

  /**
   * Returns a pipeline overview: all jobs + their applications grouped by status.
   * Useful for a recruiter's dashboard kanban view.
   * @param recruiterId - Recruiter ID
   */
  async getPipeline(recruiterId: string) {
    const jobs = await this.prisma.job.findMany({
      where: { recruiterId },
      include: {
        applications: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                resumeUrl: true,
                resumeName: true,
              },
            },
          },
          orderBy: { updatedAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Group applications by status for each job
    return jobs.map((job) => {
      const { applications, ...jobData } = job;
      return {
        ...jobData,
        pipeline: {
          APPLIED: applications.filter((a) => a.status === 'APPLIED'),
          INTERVIEW: applications.filter((a) => a.status === 'INTERVIEW'),
          OFFER: applications.filter((a) => a.status === 'OFFER'),
          REJECTED: applications.filter((a) => a.status === 'REJECTED'),
        },
      };
    });
  }
}
