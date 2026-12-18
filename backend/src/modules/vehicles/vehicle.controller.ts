import {
  BadRequestException, Body, Controller, DefaultValuePipe, Delete, Get, Header, HttpCode, Param,
  ParseIntPipe, ParseUUIDPipe, Patch, Post, Put, Query, Req, StreamableFile, UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiCreatedResponse, ApiOkResponse, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { uploadLimit } from '../../common/photo-upload';
import { AccessGuard } from '../auth/access.guard';
import type { SessionPrincipal } from '../auth/session.service';
import { UpdateVehicleDto, VehicleDto, VehicleInputDto, VehicleListDto } from './vehicle.dto';
import { VehicleService } from './vehicle.service';

type OwnerRequest = Request & { user: SessionPrincipal };

@ApiTags('vehicles')
@ApiBearerAuth()
@UseGuards(AccessGuard)
@Controller('vehicles')
export class VehicleController {
  constructor(private readonly vehicles: VehicleService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  @ApiOkResponse({ type: VehicleListDto })
  list(
    @Req() req: OwnerRequest,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset: number,
  ) {
    if (limit < 1 || limit > 50 || offset < 0 || !Number.isSafeInteger(offset)) {
      throw new BadRequestException('Supply a limit from 1 to 50 and a non-negative integer offset');
    }
    return this.vehicles.list(req.user.sub, limit, offset);
  }

  @Post()
  @Header('Cache-Control', 'no-store')
  @ApiCreatedResponse({ type: VehicleDto })
  create(@Req() req: OwnerRequest, @Body() body: VehicleInputDto) {
    return this.vehicles.create(req.user.sub, body);
  }

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ type: VehicleDto })
  get(@Req() req: OwnerRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.vehicles.get(req.user.sub, id);
  }

  @Patch(':id')
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ type: VehicleDto })
  update(@Req() req: OwnerRequest, @Param('id', ParseUUIDPipe) id: string, @Body() body: UpdateVehicleDto) {
    return this.vehicles.update(req.user.sub, id, body);
  }

  @Put(':id/default')
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ type: VehicleDto })
  setDefault(@Req() req: OwnerRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.vehicles.setDefault(req.user.sub, id);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Req() req: OwnerRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.vehicles.remove(req.user.sub, id);
  }

  @Put(':id/photo')
  @HttpCode(204)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', required: ['photo'], properties: { photo: { type: 'string', format: 'binary' } } } })
  @UseInterceptors(FileInterceptor('photo', { limits: { fileSize: uploadLimit, files: 1, fields: 0, parts: 2 } }))
  putPhoto(@Req() req: OwnerRequest, @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file?: { buffer?: Buffer; mimetype: string },
  ) {
    return this.vehicles.putPhoto(req.user.sub, id, file);
  }

  @Get(':id/photo')
  @Header('Cache-Control', 'no-store')
  async photo(@Req() req: OwnerRequest, @Param('id', ParseUUIDPipe) id: string) {
    return new StreamableFile(await this.vehicles.photo(req.user.sub, id), { type: 'image/jpeg' });
  }

  @Delete(':id/photo')
  @HttpCode(204)
  removePhoto(@Req() req: OwnerRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.vehicles.removePhoto(req.user.sub, id);
  }
}
