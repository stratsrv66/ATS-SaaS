import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Jobs')
@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  // ──────────────────────────────────────────────
  // Public routes (no auth required)
  // ──────────────────────────────────────────────

  /**
   * GET /api/v1/jobs
   * @returns 200 - List of all active jobs
   */
  @Get()
  @ApiOperation({ summary: 'List all active job offers (public)' })
  @ApiResponse({ status: 200, description: 'Jobs returned' })
  findAll() {
    return this.jobsService.findAll();
  }

  /**
   * GET /api/v1/jobs/:id
   * @param id - Job ID
   * @returns 200 - Job details
   * @returns 404 - Job not found
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get a single job by ID (public)' })
  @ApiResponse({ status: 200, description: 'Job returned' })
  @ApiResponse({ status: 404, description: 'Job not found' })
  findOne(@Param('id') id: string) {
    return this.jobsService.findOne(id);
  }

  // ──────────────────────────────────────────────
  // Recruiter-only routes
  // ──────────────────────────────────────────────

  /**
   * GET /api/v1/jobs/recruiter/mine
   * @returns 200 - All jobs owned by the authenticated recruiter
   * @returns 401 - Unauthorized
   * @returns 403 - Not a recruiter
   */
  @Get('recruiter/mine')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.RECRUITER)
  @ApiOperation({
    summary: 'Get all jobs posted by the authenticated recruiter',
  })
  @ApiResponse({ status: 200, description: 'Recruiter jobs returned' })
  findMyJobs(@CurrentUser() user: { id: string }) {
    return this.jobsService.findByRecruiter(user.id);
  }

  /**
   * POST /api/v1/jobs
   * @body CreateJobDto
   * @returns 201 - Created job
   * @returns 401 - Unauthorized
   * @returns 403 - Not a recruiter
   */
  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.RECRUITER)
  @ApiOperation({ summary: 'Create a new job posting (recruiter only)' })
  @ApiResponse({ status: 201, description: 'Job created' })
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateJobDto) {
    return this.jobsService.create(user.id, dto);
  }

  /**
   * PATCH /api/v1/jobs/:id
   * @param id - Job ID
   * @body UpdateJobDto
   * @returns 200 - Updated job
   * @returns 403 - Not the owner
   * @returns 404 - Job not found
   */
  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.RECRUITER)
  @ApiOperation({ summary: 'Update a job (owner recruiter only)' })
  @ApiResponse({ status: 200, description: 'Job updated' })
  update(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
    @Body() dto: UpdateJobDto,
  ) {
    return this.jobsService.update(id, user.id, dto);
  }

  /**
   * DELETE /api/v1/jobs/:id
   * @param id - Job ID
   * @returns 200 - Success message
   * @returns 403 - Not the owner
   * @returns 404 - Job not found
   */
  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.RECRUITER)
  @ApiOperation({ summary: 'Delete a job (owner recruiter only)' })
  @ApiResponse({ status: 200, description: 'Job deleted' })
  remove(@Param('id') id: string, @CurrentUser() user: { id: string }) {
    return this.jobsService.remove(id, user.id);
  }
}
