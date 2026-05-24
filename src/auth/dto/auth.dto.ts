import { IsString, IsNotEmpty, Matches, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterWithCodeDto {
  @ApiProperty({
    example: '13800138000',
    description: '手机号码',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^1\d{10}$/, { message: '手机号格式不正确' })
  phone: string;

  @ApiProperty({
    example: '123456',
    description: '短信验证码',
  })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({
    example: 'app1',
    description: '注册来源平台标识',
  })
  @IsString()
  @IsNotEmpty()
  platform: string;
}

export class RegisterWithPasswordDto {
  @ApiProperty({
    example: '13800138000',
    description: '手机号码',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^1\d{10}$/, { message: '手机号格式不正确' })
  phone: string;

  @ApiProperty({
    example: 'MyPass123!',
    description: '密码（6-32位）',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^.{6,32}$/, { message: '密码长度需在6-32位之间' })
  password: string;

  @ApiProperty({
    example: 'app1',
    description: '注册来源平台标识',
  })
  @IsString()
  @IsNotEmpty()
  platform: string;
}

export class LoginWithCodeDto {
  @ApiProperty({
    example: '13800138000',
    description: '手机号码',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^1\d{10}$/, { message: '手机号格式不正确' })
  phone: string;

  @ApiProperty({
    example: '123456',
    description: '短信验证码',
  })
  @IsString()
  @IsNotEmpty()
  code: string;
}

export class LoginWithPasswordDto {
  @ApiProperty({
    example: '13800138000',
    description: '手机号码',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^1\d{10}$/, { message: '手机号格式不正确' })
  phone: string;

  @ApiProperty({
    example: 'MyPass123!',
    description: '密码',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class SendCodeDto {
  @ApiProperty({
    example: '13800138000',
    description: '手机号码',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^1\d{10}$/, { message: '手机号格式不正确' })
  phone: string;
}
