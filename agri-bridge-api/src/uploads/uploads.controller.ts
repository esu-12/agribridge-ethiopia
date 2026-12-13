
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
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiPayloadTooLargeResponse,
  ApiProduces,
  ApiTags,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { UploadsService } from './uploads.service';

@ApiTags('Uploads')
@ApiBearerAuth('JWT-auth')
@Controller('uploads')
export class UploadsController {
  constructor(
    private readonly uploadsService: UploadsService,
  ) {}

  @Post('image')
  @ApiOperation({
    summary: 'Upload and process an image',
    description:
      'Uploads a JPEG, PNG, or WebP image. The image is validated, resized to fit within 1600 × 1600 pixels, converted to WebP format, and saved. Maximum upload size is 5 MB.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Image file to upload (maximum 5 MB).',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'JPEG, PNG, or WebP image.',
        },
      },
      required: ['file'],
    },
  })
  @ApiCreatedResponse({
    description: 'Image uploaded and processed successfully.',
    schema: {
      example: {
        message: 'Image uploaded successfully.',
        filename: '550e8400-e29b-41d4-a716-446655440000.webp',
        url: '/api/v1/uploads/550e8400-e29b-41d4-a716-446655440000.webp',
        format: 'webp',
        width: 1200,
        height: 800,
        size: 85432,
      },
    },
  })
  @ApiBadRequestResponse({
    description:
      'Missing file, unsupported image format, invalid dimensions, or invalid image data.',
  })
  @ApiPayloadTooLargeResponse({
    description: 'Uploaded file exceeds the 5 MB limit.',
  })
  @ApiUnauthorizedResponse({
    description: 'Authentication token is missing or invalid.',
  })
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
  @ApiOperation({
    summary: 'Retrieve an uploaded image',
    description:
      'Returns a previously uploaded image in WebP format. The filename must be a valid UUID ending in .webp.',
  })
  @ApiParam({
    name: 'filename',
    description: 'UUID-based WebP image filename.',
    example:
      '550e8400-e29b-41d4-a716-446655440000.webp',
  })
  @ApiProduces('image/webp')
  @ApiOkResponse({
    description: 'Image returned successfully.',
    content: {
      'image/webp': {
        schema: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiNotFoundResponse({
    description:
      'Image does not exist or filename is invalid.',
  })
  @ApiUnauthorizedResponse({
    description: 'Authentication token is missing or invalid.',
  })
  async getImage(
    @Param('filename') filename: string,
  ): Promise<StreamableFile> {
    const imagePath =
      await this.uploadsService.getImagePath(filename);

    return new StreamableFile(createReadStream(imagePath));
  }
}
