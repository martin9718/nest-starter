import { Module } from '@nestjs/common';
import { PasswordHasher } from '../../application/security/password-hasher';
import { RefreshTokenHasher } from '../../application/security/refresh-token-hasher';
import { BcryptPasswordHasher } from './bcrypt-password-hasher';
import { Sha256RefreshTokenHasher } from './sha256-refresh-token-hasher';

@Module({
  providers: [
    { provide: PasswordHasher, useClass: BcryptPasswordHasher },
    { provide: RefreshTokenHasher, useClass: Sha256RefreshTokenHasher },
  ],
  exports: [PasswordHasher, RefreshTokenHasher],
})
export class SecurityModule {}
