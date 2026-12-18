import {
  Body, Controller, Delete, Get, Header, HttpCode, Param, ParseUUIDPipe, Patch, Post,
  Put, Req, StreamableFile, UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth, ApiBody, ApiConsumes, ApiCreatedResponse, ApiOkResponse, ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { AccessGuard } from '../auth/access.guard';
import type { SessionPrincipal } from '../auth/session.service';
import {
  EmergencyContactDto, EmergencyContactInputDto, PreferencesDto, PrivateProfileDto,
  PublicProfileDto, UpdatePreferencesDto, UpdateProfileDto,
} from './profile.dto';
import { uploadLimit } from '../../common/photo-upload';
import { ProfilePhotoService } from './profile-photo.service';
import { ProfileService } from './profile.service';

type OwnerRequest = Request & { user: SessionPrincipal };

@ApiTags('profiles')
@ApiBearerAuth()
@UseGuards(AccessGuard)
@Controller('users/me')
export class OwnProfileController {
  constructor(private readonly profiles: ProfileService, private readonly photos: ProfilePhotoService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ type: PrivateProfileDto })
  get(@Req() req: OwnerRequest) {
    return this.profiles.ownProfile(req.user.sub);
  }

  @Patch()
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ type: PrivateProfileDto })
  update(@Req() req: OwnerRequest, @Body() body: UpdateProfileDto) {
    return this.profiles.updateProfile(req.user.sub, body);
  }

  @Get('preferences')
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ type: PreferencesDto })
  async preferences(@Req() req: OwnerRequest) {
    return (await this.profiles.ownProfile(req.user.sub)).preferences;
  }

  @Patch('preferences')
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ type: PreferencesDto })
  updatePreferences(@Req() req: OwnerRequest, @Body() body: UpdatePreferencesDto) {
    return this.profiles.updatePreferences(req.user.sub, body);
  }

  @Get('emergency-contacts')
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ type: [EmergencyContactDto] })
  contacts(@Req() req: OwnerRequest) {
    return this.profiles.contacts(req.user.sub);
  }

  @Post('emergency-contacts')
  @Header('Cache-Control', 'no-store')
  @ApiCreatedResponse({ type: EmergencyContactDto })
  addContact(@Req() req: OwnerRequest, @Body() body: EmergencyContactInputDto) {
    return this.profiles.addContact(req.user.sub, body);
  }

  @Put('emergency-contacts/:id')
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ type: EmergencyContactDto })
  updateContact(@Req() req: OwnerRequest, @Param('id', ParseUUIDPipe) id: string, @Body() body: EmergencyContactInputDto) {
    return this.profiles.updateContact(req.user.sub, id, body);
  }

  @Delete('emergency-contacts/:id')
  @HttpCode(204)
  deleteContact(@Req() req: OwnerRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.profiles.deleteContact(req.user.sub, id);
  }

  @Put('photo')
  @HttpCode(204)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', required: ['photo'], properties: { photo: { type: 'string', format: 'binary' } } } })
  @UseInterceptors(FileInterceptor('photo', { limits: { fileSize: uploadLimit, files: 1, fields: 0, parts: 2 } }))
  upload(@Req() req: OwnerRequest, @UploadedFile() file?: { buffer?: Buffer; mimetype: string }) {
    return this.photos.put(req.user.sub, file);
  }

  @Get('photo')
  @Header('Cache-Control', 'no-store')
  async photo(@Req() req: OwnerRequest) {
    return new StreamableFile(await this.photos.get(req.user.sub, false), { type: 'image/jpeg' });
  }

  @Delete('photo')
  @HttpCode(204)
  removePhoto(@Req() req: OwnerRequest) {
    return this.photos.remove(req.user.sub);
  }
}

@ApiTags('profiles')
@Controller('users/:id')
export class PublicProfileController {
  constructor(private readonly profiles: ProfileService, private readonly photos: ProfilePhotoService) {}

  @Get('profile')
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ type: PublicProfileDto })
  profile(@Param('id', ParseUUIDPipe) id: string) {
    return this.profiles.publicProfile(id);
  }

  @Get('photo')
  @Header('Cache-Control', 'no-store')
  @Header('Cross-Origin-Resource-Policy', 'cross-origin')
  async photo(@Param('id', ParseUUIDPipe) id: string) {
    return new StreamableFile(await this.photos.get(id, true), { type: 'image/jpeg' });
  }
}
