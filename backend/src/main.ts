// ENTRY POINT: starts the API.
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { config } from './config/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.getHttpAdapter().getInstance().set('trust proxy', 1);   // real visitor IP behind Cloudflare
  app.use(helmet());
  app.enableCors({ origin: config.nodeEnv === 'production' ? [config.appBaseUrl] : true });
  await app.listen(config.port);
  console.log(`API running on http://localhost:${config.port}`);
}
bootstrap();
