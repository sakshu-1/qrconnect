// ROUTES: /auth/*  (public). IP limits stop one device from draining your SMS credit.
import { BadRequestException, Body, Controller, HttpException, HttpStatus, Post, Req } from '@nestjs/common';
import { config } from '../../config/config';
import { allow } from '../../shared/ratelimit';
import { AuthService } from './auth.service';

const HOUR = 3600_000;
const IP_OTP_MAX = config.nodeEnv === 'production' ? 10 : 100;     // OTP requests per IP per hour
const IP_VERIFY_MAX = config.nodeEnv === 'production' ? 30 : 300;  // verify tries per IP per hour
const limit = (ok: boolean) => { if (!ok) throw new HttpException('Too many requests. Try later.', HttpStatus.TOO_MANY_REQUESTS); };

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('otp/request')
  requestOtp(@Req() req: any, @Body() b: any) {
    limit(allow('otp:' + req.ip, IP_OTP_MAX, HOUR));
    return this.auth.requestOtp(b?.phone);
  }
  @Post('otp/verify')
  verifyOtp(@Req() req: any, @Body() b: any) {
    limit(allow('verify:' + req.ip, IP_VERIFY_MAX, HOUR));
    return this.auth.verifyOtp(b?.phone, b?.code, b?.deviceLabel);
  }
  @Post('refresh')
  refresh(@Body() b: any) {
    if (typeof b?.refreshToken !== 'string') throw new BadRequestException('refreshToken required');
    return this.auth.refresh(b.refreshToken);
  }
  @Post('logout')
  logout(@Body() b: any) { return this.auth.logout(b?.refreshToken); }
}
