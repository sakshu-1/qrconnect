// CORE MODULE (Phase 1): login, profile, settings, devices, delete account.
import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtGuard } from './jwt.guard';
import { OTP_PROVIDER, createOtpProvider } from './otp-provider';
import { config } from '../../config/config';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  controllers: [AuthController, UsersController],
  providers: [AuthService, UsersService, JwtGuard, { provide: OTP_PROVIDER, useFactory: () => createOtpProvider(config.otpProvider) }],
  exports: [JwtGuard, UsersService],
})
export class CoreModule {}
