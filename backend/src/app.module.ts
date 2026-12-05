// APP MODULE: the list of modules that make up the API.
// Add a new module here (and gate it with features.ts if it is optional).
import { Controller, Get, Module } from '@nestjs/common';
import { SharedModule } from './shared/shared.module';
import { CoreModule } from './modules/core';

@Controller('health')
class HealthController {
  @Get() ok() { return { ok: true }; }   // used by uptime monitoring
}

@Module({
  imports: [SharedModule, CoreModule],
  controllers: [HealthController],
})
export class AppModule {}
