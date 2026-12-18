import { Injectable, Module, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule, PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { z } from 'zod';
import type { Environment } from '../../config/environment';
import { AccessGuard } from './access.guard';
import { SessionController } from './session.controller';
import { audience, issuer, SessionService } from './session.service';

const claims = z.object({ sub: z.uuid(), sid: z.uuid(), exp: z.number().int() });

@Injectable()
class AccessStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(config: ConfigService<Environment, true>, private readonly sessions: SessionService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      algorithms: ['HS256'],
      issuer,
      audience,
      secretOrKeyProvider: (_request, _token, done) => {
        const key = config.get('AUTH_JWT_SECRET', { infer: true });
        if (!key) return done(new Error('JWT signing key unavailable'));
        done(null, Buffer.from(key, 'hex'));
      },
    });
  }

  async validate(payload: unknown) {
    const parsed = claims.safeParse(payload);
    if (!parsed.success || !await this.sessions.isActive(parsed.data)) throw new UnauthorizedException();
    const { sub, sid } = parsed.data;
    return { sub, sid };
  }
}

@Module({
  imports: [PassportModule, JwtModule.register({})],
  controllers: [SessionController],
  providers: [SessionService, AccessStrategy, AccessGuard],
  exports: [AccessGuard],
})
export class SessionModule {}
