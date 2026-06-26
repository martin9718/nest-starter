import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { Strategy } from 'passport-custom';
import { TokenService } from './token/token.service';
import { AuthenticatedUser } from './types/authenticated-user';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private readonly tokenService: TokenService) {
    super();
  }

  async validate(req: Request): Promise<AuthenticatedUser> {
    const token = this.extractBearerToken(req);
    if (!token) {
      throw new UnauthorizedException();
    }

    try {
      const payload = await this.tokenService.verify(token);
      return {
        id: payload.sub,
        email: payload.email,
        role: payload.role,
        permissions: payload.permissions,
      };
    } catch {
      throw new UnauthorizedException();
    }
  }

  private extractBearerToken(req: Request): string | null {
    const header = req.headers.authorization;
    if (!header) {
      return null;
    }

    const [scheme, token] = header.split(' ');
    if (scheme?.toLowerCase() !== 'bearer' || !token) {
      return null;
    }

    return token;
  }
}
