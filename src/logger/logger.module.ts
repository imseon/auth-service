import { Module, Global } from '@nestjs/common';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { utilities as nestWinstonUtilities } from 'nest-winston/dist/winston.utilities';

@Global()
@Module({
  imports: [
    WinstonModule.forRoot({
      transports: [
        // Console transport with color and formatting
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
            winston.format.ms(),
            nestWinstonUtilities.format.nestLike('AuthService', {
              colors: true,
              prettyPrint: true,
              processId: true,
              appName: true,
            }),
          ),
        }),
        // File transport for all logs
        new winston.transports.File({
          filename: 'logs/combined.log',
          format: winston.format.combine(
            winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
            winston.format.json(),
          ),
          maxsize: 10 * 1024 * 1024, // 10MB
          maxFiles: 5,
        }),
        // File transport for errors only
        new winston.transports.File({
          filename: 'logs/error.log',
          level: 'error',
          format: winston.format.combine(
            winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
            winston.format.json(),
          ),
          maxsize: 10 * 1024 * 1024,
          maxFiles: 5,
        }),
        // File transport for auth-specific logs
        new winston.transports.File({
          filename: 'logs/auth.log',
          format: winston.format.combine(
            winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
            winston.format.json(),
          ),
          maxsize: 10 * 1024 * 1024,
          maxFiles: 5,
        }),
      ],
      defaultMeta: { service: 'auth-service' },
    }),
  ],
  exports: [WinstonModule],
})
export class LoggerModule {}
