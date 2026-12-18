import { Injectable, NotFoundException } from '@nestjs/common';
import { validatedPhoto } from '../../common/photo-upload';
import { ProfilePhotoStorage } from './profile-photo.storage';

@Injectable()
export class ProfilePhotoService {
  constructor(private readonly storage: ProfilePhotoStorage) {}

  async put(userId: string, file?: { buffer?: Buffer; mimetype: string }): Promise<void> {
    const jpeg = await validatedPhoto(file);
    await this.storage.put(userId, jpeg);
  }

  async get(userId: string, publicRead: boolean): Promise<Buffer> {
    const jpeg = await this.storage.get(userId, publicRead);
    if (!jpeg) throw new NotFoundException();
    return jpeg;
  }

  remove(userId: string): Promise<void> {
    return this.storage.remove(userId);
  }
}
