import { PartialType } from '@nestjs/mapped-types';

import { CreateCommunityAnnouncementDto } from '../create-community-announcement.dto/create-community-announcement.dto';

export class UpdateCommunityAnnouncementDto extends PartialType(
  CreateCommunityAnnouncementDto,
) {}
