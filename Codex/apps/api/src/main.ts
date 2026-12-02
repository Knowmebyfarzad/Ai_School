import "reflect-metadata";
import { ConsoleLogger, ValidationPipe, VersioningType } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { loadEnvironment } from "./config/environment.js";
import { requestContext } from "./common/request-context.middleware.js";
import { ApiExceptionFilter } from "./common/api-exception.filter.js";
import { ApiResponseInterceptor } from "./common/api-response.interceptor.js";

async function bootstrap() {
  const env = loadEnvironment();
  const app = await NestFactory.create(AppModule, {
    logger: new ConsoleLogger({ json: true, colors: false, prefix: "ai-school-api" }),
  });
  app.setGlobalPrefix("api");
  app.use(requestContext);
  app.useGlobalFilters(new ApiExceptionFilter());
  app.useGlobalInterceptors(new ApiResponseInterceptor());
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: "1" });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.enableShutdownHooks();
  const express = app.getHttpAdapter().getInstance();
  express.set("trust proxy", env.trustProxy);
  await app.listen(env.port, "0.0.0.0");
}

void bootstrap();
