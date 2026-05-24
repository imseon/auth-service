import { Module } from '@nestjs/common';
import { ConfigModule } from './config/config.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { LoggerModule } from './logger/logger.module';
import { AppController } from './app.controller';

@Module({
  imports: [LoggerModule, ConfigModule, PrismaModule, AuthModule],
  controllers: [AppController],
})
export class AppModule {}
