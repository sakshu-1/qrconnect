// PUBLIC API of the "core" module. Other modules may import ONLY from here.
export const MODULE_NAME = 'core';
export { CoreModule } from './core.module';
export { JwtGuard, CurrentUserId } from './jwt.guard';   // protect routes, get the logged-in user id
export { UsersService } from './users.service';
