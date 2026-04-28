import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ApplicationStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class UpdateApplicationDto {
  /**
   * @example INTERVIEW
   * New pipeline stage for the candidate
   */
  @ApiPropertyOptional({ enum: ApplicationStatus })
  @IsOptional()
  @IsEnum(ApplicationStatus)
  status?: ApplicationStatus;

  /**
   * @example Candidate seems very promising, schedule technical round.
   */
  @ApiPropertyOptional({
    example: 'Candidate seems very promising, schedule technical round.',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}
