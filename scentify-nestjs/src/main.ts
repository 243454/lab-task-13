import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useStaticAssets(join(process.cwd(), 'public'));
  await app.listen(Number(process.env.PORT || 3000));
  console.log(`Scentify is running at http://localhost:${process.env.PORT || 3000}`);
}
bootstrap();
