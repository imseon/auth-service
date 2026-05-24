import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { SKIP_AUTH_KEY } from './skip-auth.decorator';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { Inject } from '@nestjs/common';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(
    private reflector: Reflector,
    @Inject(WINSTON_MODULE_NEST_PROVIDER) private readonly logger: any,
  ) {
    super();
  }

  canActivate(context: any) {
    const skipAuth = this.reflector.getAllAndOverride<boolean>(SKIP_AUTH_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (skipAuth) {
      return true;
    }

    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any, context: any) {
    if (err || !user) {
      const request = context.switchToHttp().getRequest();
      const message = info?.message || 'Unauthorized';

      this.logger.warn(
        `Authentication failed: ${message} | IP: ${request.ip} | Path: ${request.path}`,
        'JwtAuthGuard',
      );

      if (info?.name === 'TokenExpiredError') {
        throw new UnauthorizedException('Token已过期，请重新登录');
      }
      throw new UnauthorizedException(message || '未登录或Token无效');
    }
    return user;
  }
}
