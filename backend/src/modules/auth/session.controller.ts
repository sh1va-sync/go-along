import {
  BadRequestException, Body, Controller, DefaultValuePipe, Delete, ForbiddenException, Get, Header, HttpCode,
  Param, ParseIntPipe, ParseUUIDPipe, Post, Query, Req, Res, UnauthorizedException, UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiBearerAuth, ApiOkResponse, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { CookieOptions, Request, Response } from 'express';
import type { Environment } from '../../config/environment';
import { AccessGuard } from './access.guard';
import { ActiveSessionPageDto, LoginDto, RefreshDto, refreshPattern, SessionResponseDto } from './session.dto';
import { accessLifetime, SessionService } from './session.service';
import type { SessionPrincipal } from './session.service';

const cookieName = '__Secure-goalong-refresh';
const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  path: '/api/v1/auth',
};

@ApiTags('auth')
@Controller('auth')
export class SessionController {
  constructor(
    private readonly sessions: SessionService,
    private readonly config: ConfigService<Environment, true>,
  ) {}

  private isWeb(req: Request): boolean {
    const origin = req.get('Origin');
    const csrf = req.get('X-goAlong-CSRF');
    if (origin === undefined && csrf === undefined && req.get('Cookie') === undefined &&
        req.get('Sec-Fetch-Site') === undefined) return false;
    if (!origin || csrf !== '1' || !this.config.getOrThrow('CORS_ORIGINS', { infer: true }).includes(origin)) {
      throw new ForbiddenException();
    }
    return true;
  }

  private token(req: Request, body: RefreshDto, web: boolean): string | undefined {
    if (!web) return body.refreshToken;
    if (body.refreshToken !== undefined) throw new BadRequestException();
    const matches = (req.get('Cookie') ?? '').split(';').map((part) => part.trim())
      .filter((part) => part.startsWith(`${cookieName}=`));
    const value = matches.length === 1 ? matches[0]?.slice(cookieName.length + 1) : undefined;
    return value && refreshPattern.test(value) ? value : undefined;
  }

  private respond(res: Response, web: boolean, session: { accessToken: string; refreshToken: string; expiresAt: Date }): SessionResponseDto {
    const response = { accessToken: session.accessToken, expiresIn: accessLifetime };
    if (!web) return { ...response, refreshToken: session.refreshToken };
    res.cookie(cookieName, session.refreshToken, { ...cookieOptions, expires: session.expiresAt });
    return response;
  }

  @Post('login')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOkResponse({ type: SessionResponseDto })
  async login(@Req() req: Request, @Res({ passthrough: true }) res: Response, @Body() body: LoginDto) {
    const web = this.isWeb(req);
    return this.respond(res, web, await this.sessions.login(body.email, body.password, web ? 'web' : 'native'));
  }

  @Post('refresh')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ type: SessionResponseDto })
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response, @Body() body: RefreshDto) {
    const web = this.isWeb(req);
    const token = this.token(req, body, web);
    if (!token) throw new UnauthorizedException();
    return this.respond(res, web, await this.sessions.refresh(token));
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response, @Body() body: RefreshDto): Promise<void> {
    const web = this.isWeb(req);
    const token = this.token(req, body, web);
    if (token) await this.sessions.logout(token);
    if (web) res.clearCookie(cookieName, cookieOptions);
  }

  @Post('logout-all')
  @HttpCode(204)
  @ApiBearerAuth()
  @UseGuards(AccessGuard)
  async logoutAll(@Req() req: Request & { user: SessionPrincipal }, @Res({ passthrough: true }) res: Response): Promise<void> {
    const web = this.isWeb(req);
    await this.sessions.logoutAll(req.user);
    if (web) res.clearCookie(cookieName, cookieOptions);
  }

  @Get('sessions')
  @Header('Cache-Control', 'no-store')
  @ApiBearerAuth()
  @UseGuards(AccessGuard)
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  @ApiOkResponse({ type: ActiveSessionPageDto })
  activeSessions(@Req() req: Request & { user: SessionPrincipal },
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset: number,
  ) {
    if (limit < 1 || limit > 50 || offset < 0 || !Number.isSafeInteger(offset)) throw new BadRequestException('Invalid pagination');
    return this.sessions.listActive(req.user, limit, offset);
  }

  @Delete('sessions/:id')
  @HttpCode(204)
  @ApiBearerAuth()
  @UseGuards(AccessGuard)
  revokeSession(@Req() req: Request & { user: SessionPrincipal }, @Param('id', ParseUUIDPipe) id: string) {
    return this.sessions.revokeOther(req.user, id);
  }
}
