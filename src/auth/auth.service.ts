import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import {
  isIranMobile,
  normalizeIranMobile,
} from './utils/mobile.util';
import type { RefreshTokenDto } from './dto/refresh-token.dto';
import type { SendOtpDto } from './dto/send-otp.dto';
import type { VerifyOtpDto } from './dto/verify-otp.dto';
import {
  FALLBACK_JWT_ACCESS_SECRET,
  FALLBACK_JWT_REFRESH_SECRET,
} from './jwt-secrets.fallback';

const OTP_TTL_MS = 2 * 60 * 1000;
const BCRYPT_ROUNDS = 10;

type RefreshJwtPayload = {
  sub: string;
  mobile: string;
  role: UserRole;
  typ: string;
  jti: string;
};

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  private get adminMobiles(): Set<string> {
    const raw = this.config.get<string>('ADMIN_MOBILES') ?? '';
    return new Set(
      raw
        .split(',')
        .map((x) => normalizeIranMobile(x.trim()))
        .filter((m) => isIranMobile(m)),
    );
  }

  private assertMobile(mobileRaw: string): string {
    const mobile = normalizeIranMobile(mobileRaw);
    if (!isIranMobile(mobile)) {
      throw new BadRequestException('شماره موبایل معتبر نیست');
    }
    return mobile;
  }

  async sendOtp(dto: SendOtpDto) {
    const mobile = this.assertMobile(dto.mobile);

    await this.prisma.otpChallenge.deleteMany({ where: { mobile } });

    const code = String(Math.floor(Math.random() * 100_000)).padStart(5, '0');
    const codeHash = await bcrypt.hash(code, BCRYPT_ROUNDS);
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    await this.prisma.otpChallenge.create({
      data: { mobile, codeHash, expiresAt },
    });

    this.logger.warn(
      `[OTP dev] ${mobile} → ${code} (منقضی ${expiresAt.toISOString()})`,
    );

    return {
      sent: true,
      expiresInSeconds: OTP_TTL_MS / 1000,
    };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const mobile = this.assertMobile(dto.mobile);
    const code = dto.code.trim();

    const challenge = await this.prisma.otpChallenge.findFirst({
      where: { mobile, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });

    if (!challenge) {
      throw new UnauthorizedException('کد منقضی یا نامعتبر است');
    }

    const match = await bcrypt.compare(code, challenge.codeHash);
    if (!match) {
      throw new UnauthorizedException('کد اشتباه است');
    }

    await this.prisma.otpChallenge.deleteMany({ where: { mobile } });

    let user = await this.prisma.user.findUnique({ where: { mobile } });
    if (!user) {
      const role = this.adminMobiles.has(mobile)
        ? UserRole.ADMIN
        : UserRole.USER;
      user = await this.prisma.user.create({
        data: {
          mobile,
          name: `کاربر ${mobile.slice(-4)}`,
          role,
        },
      });
    }

    return this.issueTokenPair(user);
  }

  private async issueTokenPair(user: {
    id: string;
    mobile: string;
    role: UserRole;
  }) {
    const accessSecret =
      this.config.get<string>('JWT_ACCESS_SECRET') ?? FALLBACK_JWT_ACCESS_SECRET;
    const refreshSecret =
      this.config.get<string>('JWT_REFRESH_SECRET') ??
      FALLBACK_JWT_REFRESH_SECRET;

    const accessExpires =
      this.config.get<string>('JWT_ACCESS_EXPIRES') ?? '15m';
    const refreshExpires =
      this.config.get<string>('JWT_REFRESH_EXPIRES') ?? '7d';

    const accessExpiresSeconds = Math.max(
      1,
      Math.floor(this.parseDurationMs(accessExpires) / 1000),
    );
    const refreshExpiresSeconds = Math.max(
      1,
      Math.floor(this.parseDurationMs(refreshExpires) / 1000),
    );

    const accessToken = this.jwtService.sign(
      {
        sub: user.id,
        mobile: user.mobile,
        role: user.role,
        typ: 'access',
      },
      { secret: accessSecret, expiresIn: accessExpiresSeconds },
    );

    const jti = randomUUID();
    const refreshExpiryDate = new Date();
    refreshExpiryDate.setTime(
      refreshExpiryDate.getTime() + this.parseDurationMs(refreshExpires),
    );

    const refreshToken = this.jwtService.sign(
      {
        sub: user.id,
        mobile: user.mobile,
        role: user.role,
        typ: 'refresh',
        jti,
      },
      { secret: refreshSecret, expiresIn: refreshExpiresSeconds },
    );

    await this.prisma.refreshToken.create({
      data: {
        jti,
        userId: user.id,
        expiresAt: refreshExpiryDate,
      },
    });

    return {
      accessToken,
      refreshToken,
      expiresInSeconds: Math.floor(this.parseDurationMs(accessExpires) / 1000),
      user: {
        id: user.id,
        mobile: user.mobile,
        role: user.role,
      },
    };
  }

  /** پشتیبانی از واحدهای رایج در env (۷d، ۱۵m، ۶۰s، عدد خام = ثانیه) */
  private parseDurationMs(spec: string): number {
    const s = spec.trim().toLowerCase();
    const m = /^(\d+)([smhd])?$/.exec(s);
    if (!m) {
      return 7 * 24 * 3600 * 1000;
    }
    const n = Number(m[1]);
    const unit = m[2];
    if (!unit) {
      return n * 1000;
    }
    const mul =
      unit === 's'
        ? 1000
        : unit === 'm'
          ? 60_000
          : unit === 'h'
            ? 3600_000
            : 86400_000;
    return n * mul;
  }

  async rotateRefreshTokens(dto: RefreshTokenDto) {
    const refreshSecret =
      this.config.get<string>('JWT_REFRESH_SECRET') ??
      FALLBACK_JWT_REFRESH_SECRET;

    let payload: RefreshJwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<RefreshJwtPayload>(
        dto.refreshToken,
        { secret: refreshSecret },
      );
    } catch {
      throw new UnauthorizedException('توکن رفرش نامعتبر است');
    }

    if (payload.typ !== 'refresh' || !payload.jti || !payload.sub) {
      throw new UnauthorizedException('توکن رفرش نامعتبر است');
    }

    const stored = await this.prisma.refreshToken.findUnique({
      where: { jti: payload.jti },
    });
    const now = new Date();
    if (
      !stored ||
      stored.userId !== payload.sub ||
      stored.revokedAt ||
      stored.expiresAt <= now
    ) {
      throw new UnauthorizedException('نشست منقضی یا باطل شده است');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });
    if (!user) {
      throw new UnauthorizedException('کاربر یافت نشد');
    }

    await this.prisma.refreshToken.update({
      where: { jti: payload.jti },
      data: { revokedAt: now },
    });

    return this.issueTokenPair(user);
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, mobile: true, role: true, joinedAt: true },
    });
    if (!user) {
      throw new UnauthorizedException('کاربر یافت نشد');
    }
    return user;
  }
}
