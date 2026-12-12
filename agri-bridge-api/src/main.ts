
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);

  app.setGlobalPrefix('api/v1');

  app.use(helmet());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: false,
      },
    }),
  );

  const frontendUrl = configService.getOrThrow<string>(
    'FRONTEND_URL',
  );

  app.enableCors({
    origin: [frontendUrl],
    credentials: true,
  });

  const port = configService.get<number>('PORT', 3000);

  await app.listen(port);
}

bootstrap();
