
import {
  Controller,
  Get,
  Post,
  UploadedFile,
  UseInterceptors,
  StreamableFile,
  Param,
  Header,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { createReadStream } from 'fs';
import { UploadsService } from './uploads.service';

@Controller('uploads')
export class UploadsController {
  constructor(
    private readonly uploadsService: UploadsService,
  ) {}

  @Post('image')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
      },
    }),
  )
  uploadImage(
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.uploadsService.uploadImage(file);
  }

  @Get(':filename')
  @Header('Content-Type', 'image/webp')
  async getImage(
    @Param('filename') filename: string,
  ): Promise<StreamableFile> {
    const imagePath =
      await this.uploadsService.getImagePath(filename);

    return new StreamableFile(createReadStream(imagePath));
  }
}
