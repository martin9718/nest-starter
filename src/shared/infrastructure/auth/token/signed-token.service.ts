import { ConfigType } from '@nestjs/config';
import { jwtVerify, SignJWT } from 'jose';
import { authConfig } from '../../../config/auth.config';
import { UserRole } from '../enums/user-role.enum';
import { JwtPayload } from '../types/jwt-payload';
import { TokenService } from './token.service';

export class SignedTokenService extends TokenService {
  private readonly secret: Uint8Array;

  constructor(private readonly config: ConfigType<typeof authConfig>) {
    super();
    this.secret = new TextEncoder().encode(config.secret);
  }

  issue(payload: JwtPayload): Promise<string> {
    return new SignJWT({
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
      permissions: payload.permissions,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime(this.config.expiresIn)
      .sign(this.secret);
  }

  async verify(token: string): Promise<JwtPayload> {
    const { payload } = await jwtVerify(token, this.secret);

    return {
      sub: payload.sub as string,
      email: payload.email as string,
      role: payload.role as UserRole,
      permissions: payload.permissions as string[],
    };
  }
}
