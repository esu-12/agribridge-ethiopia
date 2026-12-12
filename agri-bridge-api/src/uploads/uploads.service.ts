
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import sharp from 'sharp';
import { randomUUID } from 'crypto';
import {
  access,
  mkdir,
  writeFile,
} from 'fs/promises';
import { join, resolve } from 'path';

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);

  private readonly uploadDirectory = resolve(
    process.cwd(),
    'uploads',
  );

  async uploadImage(file: Express.Multer.File) {
    if (!file?.buffer) {
      throw new BadRequestException(
        'An image file is required.',
      );
    }

    let processedImage: Buffer;
    let width: number;
    let height: number;

    try {
      const image = sharp(file.buffer, {
        failOn: 'error',
        limitInputPixels: 25_000_000,
      });

      const metadata = await image.metadata();

      const allowedFormats = ['jpeg', 'png', 'webp'];

      if (
        !metadata.format ||
        !allowedFormats.includes(metadata.format)
      ) {
        throw new BadRequestException(
          'Only JPEG, PNG, and WebP images are allowed.',
        );
      }

      if (!metadata.width || !metadata.height) {
        throw new BadRequestException(
          'The uploaded image has invalid dimensions.',
        );
      }

      const result = await image
        .rotate()
        .resize({
          width: 1600,
          height: 1600,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 80 })
        .toBuffer({ resolveWithObject: true });

      processedImage = result.data;
      width = result.info.width;
      height = result.info.height;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.warn(
        'Image decoding or processing failed.',
      );

      throw new BadRequestException(
        'The uploaded file is not a valid supported image.',
      );
    }

    const filename = `${randomUUID()}.webp`;
    const destination = join(
      this.uploadDirectory,
      filename,
    );

    try {
      await mkdir(this.uploadDirectory, {
        recursive: true,
      });

      await writeFile(destination, processedImage, {
        flag: 'wx',
      });
    } catch (error) {
      this.logger.error(
        'Failed to save processed image.',
        error instanceof Error ? error.stack : undefined,
      );

      throw new InternalServerErrorException(
        'The image could not be saved. Please try again.',
      );
    }

    this.logger.log(
      `Image uploaded successfully: ${filename}`,
    );

    return {
      message: 'Image uploaded successfully.',
      filename,
      url: `/api/v1/uploads/${filename}`,
      format: 'webp',
      width,
      height,
      size: processedImage.length,
    };
  }

  async getImagePath(filename: string): Promise<string> {
    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.webp$/i;

    if (!uuidPattern.test(filename)) {
      throw new NotFoundException('Image not found.');
    }

    const imagePath = resolve(
      this.uploadDirectory,
      filename,
    );

    try {
      await access(imagePath);
      return imagePath;
    } catch {
      throw new NotFoundException('Image not found.');
    }
  }
}
