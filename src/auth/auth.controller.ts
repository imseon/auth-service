import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse as SwaggerResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { SkipAuth } from './skip-auth.decorator';
import { CurrentUser, JwtPayload } from './current-user.decorator';
import { JwtAuthGuard } from './jwt-auth.guard';
import {
  RegisterWithCodeDto,
  RegisterWithPasswordDto,
  LoginWithCodeDto,
  LoginWithPasswordDto,
  SendCodeDto,
} from './dto/auth.dto';
import {
  ApiResponse,
  TokenResponse,
  UserProfileResponse,
  SendCodeResponse,
} from './dto/response.dto';
import { Inject } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';

@ApiTags('认证')
@Controller('auth')
@UseGuards(JwtAuthGuard)
export class AuthController {
  constructor(
    private authService: AuthService,
    @Inject(WINSTON_MODULE_NEST_PROVIDER) private readonly logger: any,
  ) {}

  // ────── 发送验证码 ──────

  @Post('code/send')
  @SkipAuth()
  @ApiOperation({
    summary: '发送验证码',
    description:
      '发送手机验证码（开发环境直接返回验证码，不接入真实短信服务）',
  })
  @SwaggerResponse({
    status: 200,
    description: '验证码发送成功',
    type: ApiResponse<SendCodeResponse>,
  })
  @SwaggerResponse({ status: 400, description: '手机号格式错误' })
  async sendCode(@Body() dto: SendCodeDto) {
    const start = Date.now();
    try {
      const result = await this.authService.sendCode(dto);
      this.logger.log(
        `[sendCode] success | phone: ${dto.phone} | duration: ${Date.now() - start}ms`,
        'AuthController',
      );
      return result;
    } catch (error) {
      this.logger.error(
        `[sendCode] failed | phone: ${dto.phone} | error: ${error.message}`,
        error.stack,
        'AuthController',
      );
      throw error;
    }
  }

  // ────── 验证码注册 ──────

  @Post('register/code')
  @SkipAuth()
  @ApiOperation({
    summary: '验证码注册',
    description: '使用手机号+验证码注册新账户，需要指定平台来源',
  })
  @SwaggerResponse({
    status: 201,
    description: '注册成功，返回Token',
    type: ApiResponse<TokenResponse>,
  })
  @SwaggerResponse({ status: 409, description: '手机号已注册' })
  @SwaggerResponse({ status: 400, description: '验证码错误或已过期' })
  async registerWithCode(@Body() dto: RegisterWithCodeDto) {
    const start = Date.now();
    try {
      const result = await this.authService.registerWithCode(dto);
      this.logger.log(
        `[registerWithCode] success | phone: ${dto.phone} | platform: ${dto.platform} | duration: ${Date.now() - start}ms`,
        'AuthController',
      );
      return result;
    } catch (error) {
      this.logger.error(
        `[registerWithCode] failed | phone: ${dto.phone} | platform: ${dto.platform} | error: ${error.message}`,
        error.stack,
        'AuthController',
      );
      throw error;
    }
  }

  // ────── 密码注册 ──────

  @Post('register/password')
  @SkipAuth()
  @ApiOperation({
    summary: '密码注册',
    description: '使用手机号+密码注册新账户，需要指定平台来源',
  })
  @SwaggerResponse({
    status: 201,
    description: '注册成功，返回Token',
    type: ApiResponse<TokenResponse>,
  })
  @SwaggerResponse({ status: 409, description: '手机号已注册' })
  async registerWithPassword(@Body() dto: RegisterWithPasswordDto) {
    const start = Date.now();
    try {
      const result = await this.authService.registerWithPassword(dto);
      this.logger.log(
        `[registerWithPassword] success | phone: ${dto.phone} | platform: ${dto.platform} | duration: ${Date.now() - start}ms`,
        'AuthController',
      );
      return result;
    } catch (error) {
      this.logger.error(
        `[registerWithPassword] failed | phone: ${dto.phone} | platform: ${dto.platform} | error: ${error.message}`,
        error.stack,
        'AuthController',
      );
      throw error;
    }
  }

  // ────── 验证码登录 ──────

  @Post('login/code')
  @SkipAuth()
  @ApiOperation({
    summary: '验证码登录',
    description: '使用手机号+验证码登录，所有平台统一登录',
  })
  @SwaggerResponse({
    status: 200,
    description: '登录成功，返回Token',
    type: ApiResponse<TokenResponse>,
  })
  @SwaggerResponse({ status: 400, description: '手机号未注册或验证码错误' })
  async loginWithCode(@Body() dto: LoginWithCodeDto) {
    const start = Date.now();
    try {
      const result = await this.authService.loginWithCode(dto);
      this.logger.log(
        `[loginWithCode] success | phone: ${dto.phone} | duration: ${Date.now() - start}ms`,
        'AuthController',
      );
      return result;
    } catch (error) {
      this.logger.error(
        `[loginWithCode] failed | phone: ${dto.phone} | error: ${error.message}`,
        error.stack,
        'AuthController',
      );
      throw error;
    }
  }

  // ────── 密码登录 ──────

  @Post('login/password')
  @SkipAuth()
  @ApiOperation({
    summary: '密码登录',
    description: '使用手机号+密码登录，所有平台统一登录',
  })
  @SwaggerResponse({
    status: 200,
    description: '登录成功，返回Token',
    type: ApiResponse<TokenResponse>,
  })
  @SwaggerResponse({ status: 400, description: '手机号未注册' })
  @SwaggerResponse({ status: 401, description: '密码错误' })
  async loginWithPassword(@Body() dto: LoginWithPasswordDto) {
    const start = Date.now();
    try {
      const result = await this.authService.loginWithPassword(dto);
      this.logger.log(
        `[loginWithPassword] success | phone: ${dto.phone} | duration: ${Date.now() - start}ms`,
        'AuthController',
      );
      return result;
    } catch (error) {
      this.logger.error(
        `[loginWithPassword] failed | phone: ${dto.phone} | error: ${error.message}`,
        error.stack,
        'AuthController',
      );
      throw error;
    }
  }

  // ────── 获取用户资料 ──────

  @Get('profile')
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: '获取用户资料',
    description: '获取当前登录用户的资料信息（需携带Token）',
  })
  @SwaggerResponse({
    status: 200,
    description: '用户资料',
    type: ApiResponse<UserProfileResponse>,
  })
  @SwaggerResponse({ status: 401, description: '未登录或Token无效' })
  async getProfile(@CurrentUser() user: JwtPayload) {
    const start = Date.now();
    try {
      const result = await this.authService.getProfile(user.sub);
      this.logger.log(
        `[getProfile] success | userId: ${user.sub} | duration: ${Date.now() - start}ms`,
        'AuthController',
      );
      return result;
    } catch (error) {
      this.logger.error(
        `[getProfile] failed | userId: ${user.sub} | error: ${error.message}`,
        error.stack,
        'AuthController',
      );
      throw error;
    }
  }

  // ────── 刷新Token ──────

  @Post('refresh')
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: '刷新Token',
    description: '用当前有效的Token换取新的Token（续期）',
  })
  @SwaggerResponse({
    status: 200,
    description: 'Token刷新成功',
    type: ApiResponse<TokenResponse>,
  })
  @SwaggerResponse({ status: 401, description: '未登录或Token无效' })
  async refreshToken(@CurrentUser() user: JwtPayload) {
    const start = Date.now();
    try {
      const result = await this.authService.refreshToken(
        user.sub,
        user.phone,
        user.platform,
      );
      this.logger.log(
        `[refreshToken] success | userId: ${user.sub} | duration: ${Date.now() - start}ms`,
        'AuthController',
      );
      return result;
    } catch (error) {
      this.logger.error(
        `[refreshToken] failed | userId: ${user.sub} | error: ${error.message}`,
        error.stack,
        'AuthController',
      );
      throw error;
    }
  }
}
