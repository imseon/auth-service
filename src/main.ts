import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { AppModule } from './app.module';
import * as path from 'path';
import * as fs from 'fs';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: false, // We'll use nest-winston instead
  });

  // Use Winston logger
  const winstonLogger = app.get(WINSTON_MODULE_NEST_PROVIDER);
  app.useLogger(winstonLogger);

  // Enable CORS for all origins
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Global prefix
  app.setGlobalPrefix('api');

  // Swagger setup
  const config = new DocumentBuilder()
    .setTitle('通用用户认证服务 API')
    .setDescription(
      '多平台用户注册与登录服务，支持手机号验证码和手机号密码两种方式。' +
        '用户注册时记录平台来源，登录时统一验证。所有账户跨平台互通。',
    )
    .setVersion('1.0.0')
    .addTag('认证', '用户注册、登录、验证码等认证相关接口')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'access-token',
    )
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api/docs', app, documentFactory, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
    customSiteTitle: 'Auth Service API',
  });

  // Serve static API doc as fallback
  const apiDocPath = path.join(__dirname, '..', 'api-doc');
  if (fs.existsSync(apiDocPath)) {
    app.use('/api/doc', express.static(apiDocPath));
    winstonLogger.log(
      `Serving static API doc from ${apiDocPath}`,
      'Bootstrap',
    );
  }

  // Health check
  app.getHttpAdapter().get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  const port = process.env.PORT || 3000;
  await app.listen(port, '0.0.0.0');
  winstonLogger.log(
    `🚀 Auth Service is running on http://0.0.0.0:${port}`,
    'Bootstrap',
  );
  winstonLogger.log(
    `📚 Swagger docs at http://0.0.0.0:${port}/api/docs`,
    'Bootstrap',
  );
  winstonLogger.log(
    `📖 Static API doc at http://0.0.0.0:${port}/api/doc`,
    'Bootstrap',
  );
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
