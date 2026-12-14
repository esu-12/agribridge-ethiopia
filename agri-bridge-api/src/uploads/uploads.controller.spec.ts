import { StreamableFile } from '@nestjs/common';

import { UploadsController } from './uploads.controller';
import { UploadsService } from './uploads.service';

describe('UploadsController', () => {
  let controller: UploadsController;

  const uploadsService = {
    uploadImage: jest.fn(),
    getImagePath: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    controller = new UploadsController(
      uploadsService as unknown as UploadsService,
    );
  });

  describe('uploadImage', () => {
    it('should delegate the uploaded file to the service', async () => {
      const file = {
        originalname: 'test.png',
        mimetype: 'image/png',
        buffer: Buffer.from('test'),
      } as Express.Multer.File;

      const expectedResult = {
        message: 'Image uploaded successfully.',
        filename: '550e8400-e29b-41d4-a716-446655440000.webp',
        format: 'webp',
      };

      uploadsService.uploadImage.mockResolvedValue(
        expectedResult,
      );

      await expect(
        controller.uploadImage(file),
      ).resolves.toEqual(expectedResult);

      expect(uploadsService.uploadImage).toHaveBeenCalledWith(
        file,
      );
      expect(uploadsService.uploadImage).toHaveBeenCalledTimes(1);
    });
  });

  describe('getImage', () => {
    it('should return a StreamableFile for the requested image', async () => {
      const filename =
        '550e8400-e29b-41d4-a716-446655440000.webp';

      uploadsService.getImagePath.mockResolvedValue(
        'test-image.webp',
      );

      const result = await controller.getImage(filename);

      expect(uploadsService.getImagePath).toHaveBeenCalledWith(
        filename,
      );
      expect(result).toBeInstanceOf(StreamableFile);
    });
  });
});
