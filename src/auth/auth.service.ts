import {
  Injectable,
  BadRequestException,
  ConflictException,
  UnauthorizedException,
  Inject,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { PrismaService } from '../prisma/prisma.service';
import {
  RegisterWithCodeDto,
  RegisterWithPasswordDto,
  LoginWithCodeDto,
  LoginWithPasswordDto,
  SendCodeDto,
} from './dto/auth.dto';
import { ApiResponse, TokenResponse } from './dto/response.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    @Inject(WINSTON_MODULE_NEST_PROVIDER) private readonly logger: any,
  ) {}

  /**
   * 生成6位随机验证码
   */
  private generateCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * 生成 JWT Token
   */
  private async generateToken(
    userId: string,
    phone: string,
    platform: string,
  ): Promise<TokenResponse> {
    const payload = { sub: userId, phone, platform };
    const expiresInSeconds = 7 * 24 * 60 * 60; // 7 days

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      expiresIn: expiresInSeconds,
      userId,
      phone,
      platform,
    };
  }

  /**
   * 发送验证码（开发环境直接返回验证码）
   */
  async sendCode(dto: SendCodeDto): Promise<ApiResponse> {
    const { phone } = dto;
    const code = this.generateCode();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5分钟有效

    this.logger.log(
      `Sending verification code to ${phone}: code=${code}`,
      'AuthService',
    );

    // 将旧验证码标记为已使用
    await this.prisma.verificationCode.updateMany({
      where: { phone, used: false },
      data: { used: true },
    });

    // 保存新验证码
    await this.prisma.verificationCode.create({
      data: {
        phone,
        code,
        expiresAt,
      },
    });

    this.logger.verbose(
      `Verification code saved for ${phone}, expires at ${expiresAt.toISOString()}`,
      'AuthService',
    );

    return ApiResponse.ok(
      {
        phone,
        code,
        expiresIn: 300,
      },
      '验证码已发送',
    );
  }

  /**
   * 验证验证码
   */
  private async verifyCode(
    phone: string,
    code: string,
  ): Promise<boolean> {
    const record = await this.prisma.verificationCode.findFirst({
      where: {
        phone,
        code,
        used: false,
        expiresAt: { gte: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!record) {
      return false;
    }

    // 标记为已使用
    await this.prisma.verificationCode.update({
      where: { id: record.id },
      data: { used: true },
    });

    return true;
  }

  /**
   * 验证码注册
   */
  async registerWithCode(
    dto: RegisterWithCodeDto,
  ): Promise<ApiResponse<TokenResponse>> {
    const { phone, code, platform } = dto;

    this.logger.log(
      `Register attempt (code) - phone: ${phone}, platform: ${platform}`,
      'AuthService',
    );

    // 检查手机号是否已注册
    const existingUser = await this.prisma.user.findUnique({
      where: { phone },
    });

    if (existingUser) {
      this.logger.warn(
        `Registration failed - phone already exists: ${phone}`,
        'AuthService',
      );
      throw new ConflictException('该手机号已注册');
    }

    // 验证验证码
    const isValid = await this.verifyCode(phone, code);
    if (!isValid) {
      this.logger.warn(
        `Registration failed - invalid code for: ${phone}`,
        'AuthService',
      );
      throw new BadRequestException('验证码错误或已过期');
    }

    // 创建用户
    const user = await this.prisma.user.create({
      data: { phone, platform },
    });

    this.logger.log(
      `User registered (code) - id: ${user.id}, phone: ${phone}, platform: ${platform}`,
      'AuthService',
    );

    const token = await this.generateToken(user.id, user.phone, user.platform);

    return ApiResponse.ok(token, '注册成功');
  }

  /**
   * 密码注册
   */
  async registerWithPassword(
    dto: RegisterWithPasswordDto,
  ): Promise<ApiResponse<TokenResponse>> {
    const { phone, password, platform } = dto;

    this.logger.log(
      `Register attempt (password) - phone: ${phone}, platform: ${platform}`,
      'AuthService',
    );

    // 检查手机号是否已注册
    const existingUser = await this.prisma.user.findUnique({
      where: { phone },
    });

    if (existingUser) {
      this.logger.warn(
        `Registration failed - phone already exists: ${phone}`,
        'AuthService',
      );
      throw new ConflictException('该手机号已注册');
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建用户
    const user = await this.prisma.user.create({
      data: {
        phone,
        password: hashedPassword,
        platform,
      },
    });

    this.logger.log(
      `User registered (password) - id: ${user.id}, phone: ${phone}, platform: ${platform}`,
      'AuthService',
    );

    const token = await this.generateToken(user.id, user.phone, user.platform);

    return ApiResponse.ok(token, '注册成功');
  }

  /**
   * 验证码登录
   */
  async loginWithCode(
    dto: LoginWithCodeDto,
  ): Promise<ApiResponse<TokenResponse>> {
    const { phone, code } = dto;

    this.logger.log(`Login attempt (code) - phone: ${phone}`, 'AuthService');

    // 查找用户
    const user = await this.prisma.user.findUnique({ where: { phone } });

    if (!user) {
      this.logger.warn(
        `Login failed - user not found: ${phone}`,
        'AuthService',
      );
      throw new BadRequestException('该手机号未注册，请先注册');
    }

    // 验证验证码
    const isValid = await this.verifyCode(phone, code);
    if (!isValid) {
      this.logger.warn(`Login failed - invalid code for: ${phone}`, 'AuthService');
      throw new BadRequestException('验证码错误或已过期');
    }

    this.logger.log(
      `User logged in (code) - id: ${user.id}, phone: ${phone}`,
      'AuthService',
    );

    const token = await this.generateToken(user.id, user.phone, user.platform);

    return ApiResponse.ok(token, '登录成功');
  }

  /**
   * 密码登录
   */
  async loginWithPassword(
    dto: LoginWithPasswordDto,
  ): Promise<ApiResponse<TokenResponse>> {
    const { phone, password } = dto;

    this.logger.log(
      `Login attempt (password) - phone: ${phone}`,
      'AuthService',
    );

    // 查找用户
    const user = await this.prisma.user.findUnique({ where: { phone } });

    if (!user) {
      this.logger.warn(
        `Login failed - user not found: ${phone}`,
        'AuthService',
      );
      throw new BadRequestException('该手机号未注册，请先注册');
    }

    // 检查是否有密码
    if (!user.password) {
      this.logger.warn(
        `Login failed - no password set: ${phone}`,
        'AuthService',
      );
      throw new BadRequestException('该账户未设置密码，请使用验证码登录');
    }

    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      this.logger.warn(
        `Login failed - wrong password for: ${phone}`,
        'AuthService',
      );
      throw new UnauthorizedException('密码错误');
    }

    this.logger.log(
      `User logged in (password) - id: ${user.id}, phone: ${phone}`,
      'AuthService',
    );

    const token = await this.generateToken(user.id, user.phone, user.platform);

    return ApiResponse.ok(token, '登录成功');
  }

  /**
   * 获取用户资料
   */
  async getProfile(userId: string): Promise<ApiResponse> {
    this.logger.log(`Fetching profile for user: ${userId}`, 'AuthService');

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        phone: true,
        platform: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      this.logger.warn(`Profile fetch failed - user not found: ${userId}`);
      throw new BadRequestException('用户不存在');
    }

    return ApiResponse.ok(user);
  }

  /**
   * 刷新Token
   */
  async refreshToken(
    userId: string,
    phone: string,
    platform: string,
  ): Promise<ApiResponse<TokenResponse>> {
    this.logger.log(
      `Refreshing token for user: ${userId}`,
      'AuthService',
    );

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      this.logger.warn(
        `Token refresh failed - user not found: ${userId}`,
        'AuthService',
      );
      throw new BadRequestException('用户不存在');
    }

    const token = await this.generateToken(user.id, user.phone, user.platform);

    return ApiResponse.ok(token, 'Token已刷新');
  }
}
