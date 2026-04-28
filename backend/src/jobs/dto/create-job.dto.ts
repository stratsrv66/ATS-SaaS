import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateJobDto {
  /**
   * @example Software Engineer
   */
  @ApiProperty({ example: 'Software Engineer' })
  @IsString()
  @IsNotEmpty()
  title: string;

  /**
   * @example Full description of the role and responsibilities
   */
  @ApiProperty({
    example: 'Full description of the role and responsibilities.',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  /**
   * @example Paris, France
   */
  @ApiPropertyOptional({ example: 'Paris, France' })
  @IsOptional()
  @IsString()
  location?: string;

  /**
   * @example 60k-80k EUR
   */
  @ApiPropertyOptional({ example: '60k–80k EUR' })
  @IsOptional()
  @IsString()
  salary?: string;

  /**
   * @example company-cuid
   */
  @ApiPropertyOptional({ example: 'company-cuid' })
  @IsOptional()
  @IsString()
  companyId?: string;
}
