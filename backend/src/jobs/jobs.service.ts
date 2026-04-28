import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';

@Injectable()
export class JobsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates a new job posting linked to the recruiter.
   * @param recruiterId - ID of the authenticated recruiter
   * @param dto - Job creation data
   * @returns Created job record
   */
  async create(recruiterId: string, dto: CreateJobDto) {
    return this.prisma.job.create({
      data: { ...dto, recruiterId },
      include: { company: true },
    });
  }

  /**
   * Lists all active jobs (public endpoint, no auth required).
   * @returns Array of active jobs with recruiter and company info
   */
  async findAll() {
    return this.prisma.job.findMany({
      where: { isActive: true },
      include: {
        recruiter: { select: { id: true, email: true } },
        company: true,
        _count: { select: { applications: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Returns a single job by ID (public).
   * @param id - Job ID
   * @throws NotFoundException if job does not exist
   */
  async findOne(id: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      include: {
        recruiter: { select: { id: true, email: true } },
        company: true,
        _count: { select: { applications: true } },
      },
    });
    if (!job) throw new NotFoundException(`Job #${id} not found`);
    return job;
  }

  /**
   * Lists all jobs owned by the authenticated recruiter.
   * @param recruiterId - ID of the recruiter
   */
  async findByRecruiter(recruiterId: string) {
    return this.prisma.job.findMany({
      where: { recruiterId },
      include: {
        company: true,
        _count: { select: { applications: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Updates a job — only the owning recruiter can update.
   * @param id - Job ID
   * @param recruiterId - ID of the authenticated recruiter
   * @param dto - Fields to update
   * @throws NotFoundException / ForbiddenException
   */
  async update(id: string, recruiterId: string, dto: UpdateJobDto) {
    const job = await this.assertOwnership(id, recruiterId);
    return this.prisma.job.update({
      where: { id: job.id },
      data: dto,
      include: { company: true },
    });
  }

  /**
   * Deletes a job — only the owning recruiter can delete.
   * @param id - Job ID
   * @param recruiterId - ID of the authenticated recruiter
   * @throws NotFoundException / ForbiddenException
   */
  async remove(id: string, recruiterId: string) {
    const job = await this.assertOwnership(id, recruiterId);
    await this.prisma.job.delete({ where: { id: job.id } });
    return { message: 'Job deleted successfully' };
  }

  /** Verifies the job exists and belongs to the recruiter. */
  private async assertOwnership(jobId: string, recruiterId: string) {
    const job = await this.prisma.job.findUnique({ where: { id: jobId } });
    if (!job) throw new NotFoundException(`Job #${jobId} not found`);
    if (job.recruiterId !== recruiterId)
      throw new ForbiddenException('You do not own this job');
    return job;
  }
}
