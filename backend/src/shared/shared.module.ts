import { Global, Module } from '@nestjs/common';
import { Db } from './db';

// @Global: every module can inject Db without importing this module again.
@Global()
@Module({ providers: [Db], exports: [Db] })
export class SharedModule {}
