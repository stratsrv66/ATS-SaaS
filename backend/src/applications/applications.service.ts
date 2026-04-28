import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';

@Injectable()
export class ApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Submits a job application from an authenticated user.
   * @param userId - ID of the applying user
   * @param dto - jobId and optional resumeUrl
   * @returns Created application record
   * @throws NotFoundException if job does not exist
   * @throws ConflictException if user has already applied
   */
  async apply(userId: string, dto: CreateApplicationDto) {
    const job = await this.prisma.job.findUnique({ where: { id: dto.jobId } });
    if (!job || !job.isActive)
      throw new NotFoundException(`Job #${dto.jobId} not found or inactive`);

    const existing = await this.prisma.application.findUnique({
      where: { userId_jobId: { userId, jobId: dto.jobId } },
    });
    if (existing)
      throw new ConflictException('You have already applied to this job');

    return this.prisma.application.create({
      data: { userId, jobId: dto.jobId, resumeUrl: dto.resumeUrl },
      include: { job: { select: { id: true, title: true } } },
    });
  }

  /**
   * Returns all candidates who applied to a specific job (recruiter only).
   * @param jobId - ID of the job
   * @param recruiterId - Must be the owner of the job
   * @returns List of applications with applicant details
   * @throws ForbiddenException if recruiter does not own the job
   */
  async findByJob(jobId: string, recruiterId: string) {
    const job = await this.prisma.job.findUnique({ where: { id: jobId } });
    if (!job) throw new NotFoundException(`Job #${jobId} not found`);
    if (job.recruiterId !== recruiterId) {
      throw new ForbiddenException('You do not own this job');
    }

    return this.prisma.application.findMany({
      where: { jobId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            createdAt: true,
            resumeUrl: true,
            resumeName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Updates an application's status and/or notes (recruiter only).
   * @param applicationId - ID of the application to update
   * @param recruiterId - Must own the job linked to this application
   * @param dto - New status and/or notes
   * @returns Updated application
   * @throws NotFoundException / ForbiddenException
   */
  async updateStatus(
    applicationId: string,
    recruiterId: string,
    dto: UpdateApplicationDto,
  ) {
    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: { job: true },
    });

    if (!application)
      throw new NotFoundException(`Application #${applicationId} not found`);
    if (application.job.recruiterId !== recruiterId) {
      throw new ForbiddenException(
        'You do not have permission to update this application',
      );
    }

    return this.prisma.application.update({
      where: { id: applicationId },
      data: dto,
      include: {
        user: { select: { id: true, email: true } },
        job: { select: { id: true, title: true } },
      },
    });
  }
}
