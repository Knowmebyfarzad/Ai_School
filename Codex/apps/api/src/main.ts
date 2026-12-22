import "reflect-metadata";
import { ConsoleLogger, ValidationPipe, VersioningType } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { loadEnvironment } from "./config/environment.js";
import { requestContext } from "./common/request-context.middleware.js";
import { ApiExceptionFilter } from "./common/api-exception.filter.js";
import { ApiResponseInterceptor } from "./common/api-response.interceptor.js";
import type { NextFunction, Request, Response } from "express";

async function bootstrap() {
  const env = loadEnvironment();
  const app = await NestFactory.create(AppModule, {
    logger: new ConsoleLogger({ json: true, colors: false, prefix: "ai-school-api" }),
  });
  app.setGlobalPrefix("api");
  app.enableCors({
    origin: env.appOrigin,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token", "X-Request-Id"],
  });
  app.use(requestContext);
  app.use((_request: Request, response: Response, next: NextFunction) => {
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("X-Frame-Options", "DENY");
    response.setHeader("Referrer-Policy", "no-referrer");
    response.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    response.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
    if (env.nodeEnv === "production") response.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    if (_request.path.startsWith("/api/v1/auth")) response.setHeader("Cache-Control", "no-store");
    next();
  });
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
