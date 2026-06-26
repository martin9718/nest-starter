import { Module } from '@nestjs/common';
import { PasswordHasher } from '../../application/security/password-hasher';
import { BcryptPasswordHasher } from './bcrypt-password-hasher';

@Module({
  providers: [{ provide: PasswordHasher, useClass: BcryptPasswordHasher }],
  exports: [PasswordHasher],
})
export class SecurityModule {}
