import { Injectable } from '@nestjs/common';

@Injectable()
export class ConfigService {
  get port(): number {
    return parseInt(process.env.PORT || '3000', 10);
  }

  get jwtSecret(): string {
    return (
      process.env.JWT_SECRET || 'auth-service-jwt-secret-change-in-production'
    );
  }

  get jwtExpiresIn(): string {
    return process.env.JWT_EXPIRES_IN || '7d';
  }

  get databaseUrl(): string {
    return process.env.DATABASE_URL || 'file:./data/auth.db';
  }
}
