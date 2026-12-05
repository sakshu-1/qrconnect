// ROUTES: /me/*  (logged-in owner only)
import { Body, Controller, Delete, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { CurrentUserId, JwtGuard } from './jwt.guard';
import { UsersService } from './users.service';

@Controller('me')
@UseGuards(JwtGuard)
export class UsersController {
  constructor(private users: UsersService) {}

  @Get() me(@CurrentUserId() id: string) { return this.users.getById(id); }
  @Patch() update(@CurrentUserId() id: string, @Body() b: any) { return this.users.updateProfile(id, b); }
  @Get('settings') settings(@CurrentUserId() id: string) { return this.users.getSettings(id); }
  @Patch('settings') updateSettings(@CurrentUserId() id: string, @Body() b: any) { return this.users.updateSettings(id, b); }
  @Post('devices') device(@CurrentUserId() id: string, @Body() b: any) { return this.users.registerDevice(id, b); }
  @Delete() remove(@CurrentUserId() id: string, @Body() b: any) { return this.users.deleteAccount(id, b); }
}
