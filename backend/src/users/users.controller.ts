import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * GET /api/v1/users/me
   * @returns 200 - Authenticated user profile (no password)
   * @returns 401 - Unauthorized
   */
  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'User profile returned' })
  getProfile(@CurrentUser() user: { id: string }) {
    return this.usersService.getProfile(user.id);
  }

  /**
   * GET /api/v1/users/me/applications
   * @returns 200 - List of the current user's applications
   * @returns 401 - Unauthorized
   */
  @Get('me/applications')
  @ApiOperation({
    summary: 'Get all applications submitted by the current user',
  })
  @ApiResponse({ status: 200, description: 'Applications returned' })
  getMyApplications(@CurrentUser() user: { id: string }) {
    return this.usersService.getMyApplications(user.id);
  }
}
