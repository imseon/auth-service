import { ApiProperty } from '@nestjs/swagger';

export class ApiResponse<T = any> {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ description: '返回消息' })
  message: string;

  data?: T;

  @ApiProperty({ example: 200, required: false })
  statusCode?: number;

  static ok<T>(data?: T, message = '操作成功'): ApiResponse<T> {
    return { success: true, message, data };
  }

  static fail(message: string, statusCode = 400): ApiResponse {
    return { success: false, message, statusCode };
  }
}

export class TokenResponse {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIs...' })
  accessToken: string;

  @ApiProperty({ example: 604800 })
  expiresIn: number;

  @ApiProperty({ example: 'user_cuid_xxx' })
  userId: string;

  @ApiProperty({ example: '13800138000' })
  phone: string;

  @ApiProperty({ example: 'app1' })
  platform: string;
}

export class UserProfileResponse {
  @ApiProperty({ example: 'user_cuid_xxx' })
  id: string;

  @ApiProperty({ example: '13800138000' })
  phone: string;

  @ApiProperty({ example: 'app1' })
  platform: string;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  createdAt: string;

  @ApiProperty({ example: '2024-01-01T00:00:00.000Z' })
  updatedAt: string;
}

export class SendCodeResponse {
  @ApiProperty({ example: '13800138000' })
  phone: string;

  @ApiProperty({ example: '123456' })
  code: string;

  @ApiProperty({ example: 300 })
  expiresIn: number;
}
