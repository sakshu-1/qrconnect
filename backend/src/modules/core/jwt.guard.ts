// GUARD: put @UseGuards(JwtGuard) on any route that needs a logged-in owner.
// Other modules import it from the core module's index.ts.
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException, createParamDecorator } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { config } from '../../config/config';
import { Db } from '../../shared/db';

@Injectable()
export class JwtGuard implements CanActivate {
  constructor(private db: Db) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const m = /^Bearer (.+)$/.exec(req.headers['authorization'] || '');
    if (!m) throw new UnauthorizedException();
    let payload: any;
    try { payload = jwt.verify(m[1], config.jwtSecret); } catch { throw new UnauthorizedException('Session expired'); }
    const u = await this.db.one('SELECT id, status FROM users WHERE id=$1', [payload.sub]);
    if (!u || u.status !== 'active') throw new UnauthorizedException();
    req.userId = u.id;
    return true;
  }
}

// Use in a route: myRoute(@CurrentUserId() userId: string)
export const CurrentUserId = createParamDecorator((_d: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().userId);
