import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import sharp from 'sharp';
import {
  mkdtemp,
  readFile,
  rm,
} from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';

import { UploadsService } from './uploads.service';

describe('UploadsService', () => {
  let service: UploadsService;
  let temporaryDirectory: string;
  let originalWorkingDirectory: string;

  beforeEach(async () => {
    originalWorkingDirectory = process.cwd();

    temporaryDirectory = await mkdtemp(
      join(tmpdir(), 'agribridge-uploads-test-'),
    );

    process.chdir(temporaryDirectory);
    service = new UploadsService();
  });

  afterEach(async () => {
    process.chdir(originalWorkingDirectory);

    await rm(temporaryDirectory, {
      recursive: true,
      force: true,
    });
  });

  async function createPng(): Promise<Buffer> {
    return sharp({
      create: {
        width: 100,
        height: 80,
        channels: 3,
        background: '#228B22',
      },
    })
      .png()
      .toBuffer();
  }

  function createFile(
    buffer: Buffer,
    originalname = 'test.png',
  ): Express.Multer.File {
    return {
      fieldname: 'file',
      originalname,
      encoding: '7bit',
      mimetype: 'image/png',
      size: buffer.length,
      buffer,
      destination: '',
      filename: '',
      path: '',
      stream: undefined as never,
    };
  }

  describe('uploadImage', () => {
    it('should reject a missing file', async () => {
      await expect(
        service.uploadImage(undefined as never),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('should reject an unsupported image format', async () => {
      const svg = Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>',
      );

      await expect(
        service.uploadImage(createFile(svg, 'test.svg')),
      ).rejects.toThrow(
        'Only JPEG, PNG, and WebP images are allowed.',
      );
    });

    it('should reject corrupted image data', async () => {
      const corruptedImage = Buffer.from(
        'this is not a valid image',
      );

      await expect(
        service.uploadImage(createFile(corruptedImage)),
      ).rejects.toThrow(
        'The uploaded file is not a valid supported image.',
      );
    });

    it('should process and save a valid PNG as WebP', async () => {
      const png = await createPng();

      const result = await service.uploadImage(
        createFile(png),
      );

      expect(result).toMatchObject({
        message: 'Image uploaded successfully.',
        format: 'webp',
        width: 100,
        height: 80,
      });

      expect(result.filename).toMatch(
        /^[0-9a-f-]+\.webp$/i,
      );

      expect(result.url).toBe(
        `/api/v1/uploads/${result.filename}`,
      );

      const savedImagePath = await service.getImagePath(
        result.filename,
      );

      const savedImage = await readFile(savedImagePath);
      const metadata = await sharp(savedImage).metadata();

      expect(metadata.format).toBe('webp');
      expect(metadata.width).toBe(100);
      expect(metadata.height).toBe(80);
      expect(result.size).toBe(savedImage.length);
    });
  });

  describe('getImagePath', () => {
    it('should reject an invalid filename', async () => {
      await expect(
        service.getImagePath('../secret.webp'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('should reject a valid UUID filename that does not exist', async () => {
      await expect(
        service.getImagePath(
          '550e8400-e29b-41d4-a716-446655440000.webp',
        ),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
