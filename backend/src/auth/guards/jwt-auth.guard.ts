import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/** Protects routes that require a valid JWT bearer token. */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
