import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import type { UserRole } from '@prisma/client';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { FALLBACK_JWT_ACCESS_SECRET } from '../jwt-secrets.fallback';

type AccessPayload = {
  sub: string;
  mobile: string;
  role: UserRole;
  typ?: string;
};

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(configService: ConfigService) {
    const secret =
      configService.get<string>('JWT_ACCESS_SECRET') ??
      FALLBACK_JWT_ACCESS_SECRET;
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  validate(payload: AccessPayload): Express.User {
    if (payload.typ !== 'access') {
      throw new UnauthorizedException('توکن نامعتبر است');
    }
    return {
      userId: payload.sub,
      mobile: payload.mobile,
      role: payload.role,
    };
  }
}
