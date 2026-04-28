import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { RecruitersService } from './recruiters.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Recruiters')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.RECRUITER)
@Controller('recruiters')
export class RecruitersController {
  constructor(private readonly recruitersService: RecruitersService) {}

  /**
   * POST /api/v1/recruiters/company
   * @body CreateCompanyDto - company name
   * @returns 201 - Created company
   * @returns 409 - Company already exists
   */
  @Post('company')
  @ApiOperation({ summary: 'Create a company profile (recruiter only)' })
  @ApiResponse({ status: 201, description: 'Company created' })
  @ApiResponse({ status: 409, description: 'Company already exists' })
  createCompany(
    @CurrentUser() user: { id: string },
    @Body() dto: CreateCompanyDto,
  ) {
    return this.recruitersService.createCompany(user.id, dto);
  }

  /**
   * GET /api/v1/recruiters/company
   * @returns 200 - Recruiter's company with associated jobs
   * @returns 404 - No company found
   */
  @Get('company')
  @ApiOperation({ summary: 'Get my company profile' })
  @ApiResponse({ status: 200, description: 'Company returned' })
  getMyCompany(@CurrentUser() user: { id: string }) {
    return this.recruitersService.getMyCompany(user.id);
  }

  /**
   * GET /api/v1/recruiters/pipeline
   * @returns 200 - Hiring pipeline grouped by status per job
   */
  @Get('pipeline')
  @ApiOperation({ summary: 'Get hiring pipeline overview (kanban-style)' })
  @ApiResponse({ status: 200, description: 'Pipeline returned' })
  getPipeline(@CurrentUser() user: { id: string }) {
    return this.recruitersService.getPipeline(user.id);
  }
}
