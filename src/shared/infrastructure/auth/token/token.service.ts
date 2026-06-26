import { JwtPayload } from '../types/jwt-payload';

export abstract class TokenService {
  abstract issue(payload: JwtPayload): Promise<string>;
  abstract verify(token: string): Promise<JwtPayload>;
}
