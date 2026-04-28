import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateApplicationDto {
  /**
   * @example job-cuid-123
   */
  @ApiProperty({ example: 'job-cuid-123' })
  @IsString()
  @IsNotEmpty()
  jobId: string;

  /**
   * @example https://cdn.example.com/resume.pdf
   * Optional URL to the candidate's resume
   */
  @ApiPropertyOptional({ example: 'https://cdn.example.com/resume.pdf' })
  @IsOptional()
  @IsUrl()
  resumeUrl?: string;
}
