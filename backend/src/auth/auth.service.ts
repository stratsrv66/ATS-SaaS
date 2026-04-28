import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

const SALT_ROUNDS = 12;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Registers a new user.
   * @param dto - email, password, optional role
   * @returns JWT access token and user profile (without password)
   * @throws ConflictException if email is already in use
   */
  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) throw new ConflictException('Email is already registered');

    const hashed = await bcrypt.hash(dto.password, SALT_ROUNDS);

    const user = await this.prisma.user.create({
      data: { email: dto.email, password: hashed, role: dto.role },
    });

    const { password: _password, ...profile } = user;
    return {
      accessToken: this.signToken(user.id, user.email, user.role),
      user: profile,
    };
  }

  /**
   * Authenticates a user by email and password.
   * @param dto - email and plaintext password
   * @returns JWT access token and user profile (without password)
   * @throws UnauthorizedException on invalid credentials
   */
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) throw new UnauthorizedException('Invalid email or password');

    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) throw new UnauthorizedException('Invalid email or password');

    const { password: _password, ...profile } = user;
    return {
      accessToken: this.signToken(user.id, user.email, user.role),
      user: profile,
    };
  }

  /** Signs a JWT with the user's id, email, and role as payload. */
  private signToken(userId: string, email: string, role: string): string {
    const expiresIn = this.configService.get('JWT_EXPIRES_IN', '7d');
    return this.jwtService.sign({ sub: userId, email, role }, { expiresIn });
  }
}
