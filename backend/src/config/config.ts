// CONFIG: the only file that reads environment variables. Change a setting name here once.
import * as dotenv from 'dotenv';
import { resolve } from 'path';

dotenv.config({ path: resolve(process.cwd(), '../.env') }); // repo-root .env
dotenv.config();                                            // or backend/.env

const env = process.env;
function required(name: string): string {
  const v = env[name];
  if (!v) throw new Error(`Missing setting ${name}. Copy .env.example to .env and fill it.`);
  return v;
}

export const config = {
  nodeEnv: env.NODE_ENV || 'development',
  port: Number(env.PORT || 3000),
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),
  appBaseUrl: env.APP_BASE_URL || 'http://localhost:3000',
  otpProvider: env.OTP_PROVIDER || 'test',
};

if (config.jwtSecret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters.');
// SAFETY: the fake OTP (123456) must never run on a live server.
if (config.nodeEnv === 'production' && config.otpProvider === 'test') {
  throw new Error('OTP_PROVIDER=test is not allowed in production.');
}
