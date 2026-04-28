import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { existsSync, mkdirSync, unlinkSync } from 'fs';
import { join } from 'path';
import { PrismaService } from '../prisma/prisma.service';

/** Dossier de stockage des CV (relatif au cwd du process backend). */
export const RESUMES_DIR = join(process.cwd(), 'uploads', 'resumes');

/** Préfixe public servi par useStaticAssets dans main.ts. */
const RESUMES_URL_PREFIX = '/uploads/resumes';

@Injectable()
export class ResumesService {
  constructor(private readonly prisma: PrismaService) {
    // S'assure que le dossier de stockage existe au démarrage
    if (!existsSync(RESUMES_DIR)) {
      mkdirSync(RESUMES_DIR, { recursive: true });
    }
  }

  /**
   * Enregistre un CV uploadé pour l'utilisateur authentifié.
   * Supprime l'ancien fichier s'il existait.
   * @param userId - UUID de l'utilisateur connecté
   * @param file - Fichier multer reçu (PDF, DOC ou DOCX, max 5 Mo)
   * @returns Profil utilisateur mis à jour avec resumeUrl + resumeName
   * @throws BadRequestException si fichier manquant
   * @throws NotFoundException si l'utilisateur n'existe pas
   */
  async upload(userId: string, file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Aucun fichier reçu');
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      // Nettoyage du fichier orphelin
      this.removeFileIfExists(join(RESUMES_DIR, file.filename));
      throw new NotFoundException('Utilisateur introuvable');
    }

    // Supprime l'ancien CV s'il existe
    if (user.resumeUrl) {
      const oldFilename = user.resumeUrl.split('/').pop();
      if (oldFilename) {
        this.removeFileIfExists(join(RESUMES_DIR, oldFilename));
      }
    }

    const resumeUrl = `${RESUMES_URL_PREFIX}/${file.filename}`;
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { resumeUrl, resumeName: file.originalname },
      select: {
        id: true,
        email: true,
        role: true,
        resumeUrl: true,
        resumeName: true,
      },
    });

    return updated;
  }

  /**
   * Supprime le CV de l'utilisateur (fichier + colonnes en base).
   * @param userId - UUID de l'utilisateur connecté
   * @returns Profil utilisateur sans CV
   * @throws NotFoundException si utilisateur ou CV inexistant
   */
  async remove(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    if (!user.resumeUrl) throw new NotFoundException('Aucun CV à supprimer');

    const filename = user.resumeUrl.split('/').pop();
    if (filename) {
      this.removeFileIfExists(join(RESUMES_DIR, filename));
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { resumeUrl: null, resumeName: null },
      select: {
        id: true,
        email: true,
        role: true,
        resumeUrl: true,
        resumeName: true,
      },
    });
  }

  /** Supprime un fichier silencieusement s'il est présent sur le disque. */
  private removeFileIfExists(path: string): void {
    if (existsSync(path)) {
      try {
        unlinkSync(path);
      } catch {
        // Ignore — un fichier déjà supprimé ne doit pas casser la requête
      }
    }
  }
}
