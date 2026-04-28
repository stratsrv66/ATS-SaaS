import {
  BadRequestException,
  Controller,
  Delete,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { randomUUID } from 'crypto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RESUMES_DIR, ResumesService } from './resumes.service';

/** Extensions et taille autorisées pour les CV. */
const ALLOWED_EXT = ['.pdf', '.doc', '.docx'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 Mo

@ApiTags('Resumes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.USER)
@Controller('resumes')
export class ResumesController {
  constructor(private readonly resumesService: ResumesService) {}

  /**
   * POST /api/v1/resumes
   * Upload du CV de l'utilisateur connecté (multipart/form-data, champ "file").
   * Formats acceptés : PDF, DOC, DOCX. Taille max : 5 Mo.
   * @returns 201 - { id, email, role, resumeUrl, resumeName }
   * @returns 400 - Fichier manquant ou format/taille invalide
   * @returns 401 - Non authentifié
   * @returns 403 - Réservé aux utilisateurs (rôle USER)
   */
  @Post()
  @ApiOperation({ summary: 'Uploader son CV (USER uniquement)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiResponse({ status: 201, description: 'CV uploadé' })
  @ApiResponse({ status: 400, description: 'Fichier invalide' })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: RESUMES_DIR,
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase();
          cb(null, `${randomUUID()}${ext}`);
        },
      }),
      limits: { fileSize: MAX_SIZE_BYTES },
      fileFilter: (_req, file, cb) => {
        const ext = extname(file.originalname).toLowerCase();
        if (!ALLOWED_EXT.includes(ext)) {
          return cb(
            new BadRequestException(
              'Format invalide. Formats acceptés : PDF, DOC, DOCX.',
            ),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  upload(
    @CurrentUser() user: { id: string },
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.resumesService.upload(user.id, file);
  }

  /**
   * DELETE /api/v1/resumes
   * Supprime le CV de l'utilisateur connecté (fichier + références).
   * @returns 200 - Profil utilisateur sans CV
   * @returns 404 - Aucun CV à supprimer
   */
  @Delete()
  @ApiOperation({ summary: 'Supprimer son CV (USER uniquement)' })
  @ApiResponse({ status: 200, description: 'CV supprimé' })
  remove(@CurrentUser() user: { id: string }) {
    return this.resumesService.remove(user.id);
  }
}
