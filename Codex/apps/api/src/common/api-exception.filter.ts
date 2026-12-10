import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import type { Response } from "express";

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const status = error instanceof HttpException ? error.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const payload = error instanceof HttpException ? error.getResponse() : undefined;
    const payloadCode = typeof payload === "object" && payload !== null && "code" in payload && typeof payload.code === "string" ? payload.code : undefined;
    const payloadMessage = typeof payload === "object" && payload !== null && "message" in payload ? payload.message : undefined;
    const message =
      typeof payload === "string"
        ? payload
        : typeof payloadMessage === "string"
          ? payloadMessage
          : Array.isArray(payloadMessage) && payloadMessage.every((item) => typeof item === "string")
            ? payloadMessage.join("; ")
            : "The request could not be completed.";
    const code = payloadCode ?? (error instanceof HttpException ? `HTTP_${status}` : "INTERNAL_ERROR");
    response.status(status).json({
      error: { code, message },
      meta: { requestId: response.locals.requestId },
    });
  }
}
