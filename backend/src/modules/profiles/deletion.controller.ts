import { Body, Controller, Delete, Get, Header, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { AccessGuard } from '../auth/access.guard';
import type { SessionPrincipal } from '../auth/session.service';
import { DeletionStatusDto, RequestDeletionDto } from './deletion.dto';
import { DeletionService } from './deletion.service';

type OwnerRequest = Request & { user: SessionPrincipal };

@ApiTags('profiles')
@ApiBearerAuth()
@UseGuards(AccessGuard)
@Controller('users/me/deletion-request')
export class DeletionController {
  constructor(private readonly deletion: DeletionService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ type: DeletionStatusDto })
  status(@Req() req: OwnerRequest) {
    return this.deletion.status(req.user.sub);
  }

  @Post()
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOkResponse({ type: DeletionStatusDto })
  request(@Req() req: OwnerRequest, @Body() body: RequestDeletionDto) {
    return this.deletion.request(req.user, body.password);
  }

  @Delete()
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ type: DeletionStatusDto })
  cancel(@Req() req: OwnerRequest) {
    return this.deletion.cancel(req.user);
  }
}
