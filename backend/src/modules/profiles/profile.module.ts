import { Module } from '@nestjs/common';
import { SessionModule } from '../auth/session.module';
import { OwnProfileController, PublicProfileController } from './profile.controller';
import { ProfilePhotoService } from './profile-photo.service';
import { DatabaseProfilePhotoStorage, ProfilePhotoStorage } from './profile-photo.storage';
import { ProfileService } from './profile.service';
import { DeletionController } from './deletion.controller';
import { DeletionService } from './deletion.service';

@Module({
  imports: [SessionModule],
  controllers: [OwnProfileController, PublicProfileController, DeletionController],
  providers: [
    ProfileService, ProfilePhotoService, DeletionService,
    { provide: ProfilePhotoStorage, useClass: DatabaseProfilePhotoStorage },
  ],
})
export class ProfileModule {}
