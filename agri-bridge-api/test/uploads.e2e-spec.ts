
import { INestApplication } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { App } from 'supertest/types';
import {
  mkdtemp,
  rm,
  writeFile,
} from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';

import { AuthModule } from '../src/auth/auth.module';
import { User } from '../src/users/entities/user.entity';
import { UsersService } from '../src/users/users.service';
import { UploadsModule } from '../src/uploads/uploads.module';
import { UploadsService } from '../src/uploads/uploads.service';

describe('UploadsController (e2e)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let accessToken: string;
  let temporaryDirectory: string;
  let imagePath: string;

  const testSecret =
    'test-access-secret-with-at-least-thirty-two-characters';

  const filename =
    '550e8400-e29b-41d4-a716-446655440000.webp';

  const testUser = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    isActive: true,
    roles: [],
  };

  const usersService = {
    findById: jest.fn(),
  };

  const uploadsService = {
    uploadImage: jest.fn(),
    getImagePath: jest.fn(),
  };

  beforeAll(async () => {
    temporaryDirectory = await mkdtemp(
      join(tmpdir(), 'agribridge-uploads-e2e-'),
    );

    imagePath = join(temporaryDirectory, filename);

    await writeFile(imagePath, Buffer.from('test-image-content'));

    usersService.findById.mockResolvedValue(testUser);

    uploadsService.uploadImage.mockResolvedValue({
      message: 'Image uploaded successfully',
      filename,
      url: `/api/v1/uploads/${filename}`,
      format: 'webp',
      width: 800,
      height: 600,
      size: 12345,
    });

    uploadsService.getImagePath.mockResolvedValue(imagePath);

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [
            () => ({
              JWT_ACCESS_SECRET: testSecret,
              JWT_ACCESS_EXPIRES_IN: '15m',
            }),
          ],
        }),
        AuthModule,
        UploadsModule,
      ],
    })
      .overrideProvider(UsersService)
      .useValue(usersService)
      .overrideProvider(UploadsService)
      .useValue(uploadsService)
      .overrideProvider(getRepositoryToken(User))
      .useValue({})
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');

    await app.init();

    jwtService = moduleFixture.get<JwtService>(JwtService);

    accessToken = await jwtService.signAsync({
      sub: testUser.id,
    });
  });

  beforeEach(() => {
    jest.clearAllMocks();

    usersService.findById.mockResolvedValue(testUser);
    uploadsService.getImagePath.mockResolvedValue(imagePath);
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }

    if (temporaryDirectory) {
      await rm(temporaryDirectory, {
        recursive: true,
        force: true,
      });
    }
  });

  describe('POST /api/v1/uploads/image', () => {
    it('should reject requests without a JWT', async () => {
      await request(app.getHttpServer() as App)
        .post('/api/v1/uploads/image')
        .expect(401);

      expect(uploadsService.uploadImage).not.toHaveBeenCalled();
    });

    it('should upload an image for an authenticated user', async () => {
      const imageBuffer = Buffer.from('fake-image-content');

      const response = await request(app.getHttpServer() as App)
        .post('/api/v1/uploads/image')
        .set('Authorization', `Bearer ${accessToken}`)
        .attach('file', imageBuffer, {
          filename: 'test.png',
          contentType: 'image/png',
        })
        .expect(201);

      expect(usersService.findById).toHaveBeenCalledWith(
        testUser.id,
      );

      expect(uploadsService.uploadImage).toHaveBeenCalledWith(
        expect.objectContaining({
          originalname: 'test.png',
          mimetype: 'image/png',
          buffer: expect.any(Buffer),
        }),
      );

      expect(response.body).toEqual(
        expect.objectContaining({
          message: 'Image uploaded successfully',
          format: 'webp',
        }),
      );
    });

    it('should reject files larger than 5 MB', async () => {
      const oversizedBuffer = Buffer.alloc(
        5 * 1024 * 1024 + 1,
      );

      await request(app.getHttpServer() as App)
        .post('/api/v1/uploads/image')
        .set('Authorization', `Bearer ${accessToken}`)
        .attach('file', oversizedBuffer, {
          filename: 'large.png',
          contentType: 'image/png',
        })
        .expect(413);

      expect(uploadsService.uploadImage).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/v1/uploads/:filename', () => {
    it('should reject requests without a JWT', async () => {
      await request(app.getHttpServer() as App)
        .get(`/api/v1/uploads/${filename}`)
        .expect(401);

      expect(uploadsService.getImagePath).not.toHaveBeenCalled();
    });

    it('should allow an authenticated user to retrieve an image', async () => {
      await request(app.getHttpServer() as App)
        .get(`/api/v1/uploads/${filename}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect('Content-Type', 'image/webp');

      expect(usersService.findById).toHaveBeenCalledWith(
        testUser.id,
      );

      expect(uploadsService.getImagePath).toHaveBeenCalledWith(
        filename,
      );
    });
  });
});
