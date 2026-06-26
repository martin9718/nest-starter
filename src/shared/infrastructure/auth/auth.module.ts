import { Module } from '@nestjs/common';
import { ConfigModule, ConfigType } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { authConfig } from '../../config/auth.config';
import { JwtStrategy } from './jwt.strategy';
import { EncryptedTokenService } from './token/encrypted-token.service';
import { SignedTokenService } from './token/signed-token.service';
import { TokenService } from './token/token.service';

@Module({
  imports: [PassportModule, ConfigModule.forFeature(authConfig)],
  providers: [
    {
      provide: TokenService,
      useFactory: (config: ConfigType<typeof authConfig>): TokenService =>
        config.encryption
          ? new EncryptedTokenService(config)
          : new SignedTokenService(config),
      inject: [authConfig.KEY],
    },
    JwtStrategy,
  ],
  exports: [TokenService, PassportModule],
})
export class AuthModule {}
