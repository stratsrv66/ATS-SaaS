import {
  Body,
  Controller,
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
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Applications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  /**
   * POST /api/v1/applications
   * @body CreateApplicationDto - jobId and optional resumeUrl
   * @returns 201 - Created application
   * @returns 409 - Already applied
   * @returns 404 - Job not found
   */
  @Post()
  @Roles(Role.USER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Apply to a job (user only)' })
  @ApiResponse({ status: 201, description: 'Application submitted' })
  @ApiResponse({ status: 409, description: 'Already applied to this job' })
  apply(
    @CurrentUser() user: { id: string },
    @Body() dto: CreateApplicationDto,
  ) {
    return this.applicationsService.apply(user.id, dto);
  }

  /**
   * GET /api/v1/applications/job/:jobId
   * @param jobId - ID of the job
   * @returns 200 - List of applications for the job
   * @returns 403 - Recruiter does not own the job
   */
  @Get('job/:jobId')
  @Roles(Role.RECRUITER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Get all applicants for a job (recruiter only)' })
  @ApiResponse({ status: 200, description: 'Applicants returned' })
  findByJob(
    @Param('jobId') jobId: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.applicationsService.findByJob(jobId, user.id);
  }

  /**
   * PATCH /api/v1/applications/:id
   * @param id - Application ID
   * @body UpdateApplicationDto - status and/or notes
   * @returns 200 - Updated application
   * @returns 403 - Recruiter does not own the related job
   * @returns 404 - Application not found
   */
  @Patch(':id')
  @Roles(Role.RECRUITER)
  @UseGuards(RolesGuard)
  @ApiOperation({
    summary: 'Update application status and notes (recruiter only)',
  })
  @ApiResponse({ status: 200, description: 'Application updated' })
  updateStatus(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
    @Body() dto: UpdateApplicationDto,
  ) {
    return this.applicationsService.updateStatus(id, user.id, dto);
  }
}
