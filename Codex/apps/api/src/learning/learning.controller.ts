import { Body, Controller, Get, Param, Patch, Post, Put, Query, Req, Res, UseGuards } from "@nestjs/common";
import type { Request, Response } from "express";
import { JwtAuthGuard, currentUser } from "../auth/auth.guard.js";
import { PermissionsGuard, RequirePermissions } from "../auth/rbac.js";
import { EnrollmentStatusDto, GrantEnrollmentDto, LearningLocaleQueryDto, LearningPageQueryDto, LessonProgressDto } from "./learning.dto.js";
import { LearningService } from "./learning.service.js";

@Controller("me")
@UseGuards(JwtAuthGuard)
export class LearningController {
  constructor(private readonly learning: LearningService) {}

  @Get("dashboard")
  dashboard(@Query() query: LearningLocaleQueryDto, @Req() request: Request) { return this.learning.dashboard(currentUser(request)!.id, query.locale); }

  @Get("subscription")
  subscription(@Query() query: LearningLocaleQueryDto, @Req() request: Request) { return this.learning.subscriptionStatus(currentUser(request)!.id, query.locale); }

  @Get("orders")
  orders(@Query() query: LearningPageQueryDto, @Req() request: Request) { return this.learning.listOrders(currentUser(request)!.id, query.page, query.pageSize, query.status); }

  @Get("enrollments")
  enrollments(@Query() query: LearningLocaleQueryDto, @Req() request: Request) { return this.learning.listEnrollments(currentUser(request)!.id, query.locale); }

  @Get("learning/packages/:packageId")
  package(@Param("packageId") packageId: string, @Query() query: LearningLocaleQueryDto, @Req() request: Request) { return this.learning.getPackage(currentUser(request)!.id, packageId, query.locale); }

  @Get("learning/lessons/:lessonId")
  lesson(@Param("lessonId") lessonId: string, @Query() query: LearningLocaleQueryDto, @Req() request: Request) { return this.learning.getLesson(currentUser(request)!.id, lessonId, query.locale); }

  @Get("learning/lessons/:lessonId/progress")
  progress(@Param("lessonId") lessonId: string, @Req() request: Request) { return this.learning.getLesson(currentUser(request)!.id, lessonId); }

  @Put("learning/lessons/:lessonId/progress")
  saveProgress(@Param("lessonId") lessonId: string, @Body() body: LessonProgressDto, @Req() request: Request) { return this.learning.saveProgress(currentUser(request)!.id, lessonId, body); }

  @Post("learning/lessons/:lessonId/playback")
  playback(@Param("lessonId") lessonId: string, @Query() query: LearningLocaleQueryDto, @Req() request: Request) { return this.learning.playbackAccess(currentUser(request)!.id, lessonId, query.locale); }

  @Get("licenses")
  licenses(@Query() query: LearningPageQueryDto, @Req() request: Request) { return this.learning.listOwnLicenses(currentUser(request)!.id, query.page, query.pageSize); }

  @Get("learning/lessons/:lessonId/media/:mediaId")
  async media(@Param("lessonId") lessonId: string, @Param("mediaId") mediaId: string, @Query("stream") stream: string | undefined, @Req() request: Request, @Res() response: Response) {
    const file = await this.learning.getStudentMedia(currentUser(request)!.id, lessonId, mediaId);
    const safeName = file.filename.replace(/["\r\n]/g, "");
    const isStream = stream === "1" || stream === "true";
    response.sendFile(file.path, {
      headers: {
        "Content-Type": file.mimeType,
        "Content-Disposition": isStream ? `inline; filename="${safeName}"` : `attachment; filename="${safeName}"`,
        "Cache-Control": "no-store, private",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
}

@Controller("admin/users")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AdminLearningController {
  constructor(private readonly learning: LearningService) {}

  @Get(":userId/learning")
  @RequirePermissions("users.read")
  userLearning(@Param("userId") userId: string, @Query() query: LearningLocaleQueryDto) { return this.learning.adminUserLearning(userId, query.locale); }

  @Post(":userId/enrollments")
  @RequirePermissions("users.status.manage")
  grant(@Param("userId") userId: string, @Body() body: GrantEnrollmentDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.learning.grantEnrollment(userId, body, currentUser(request)!.id, response.locals.requestId); }
}

@Controller("admin/enrollments")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AdminEnrollmentController {
  constructor(private readonly learning: LearningService) {}

  @Patch(":id/status")
  @RequirePermissions("users.status.manage")
  status(@Param("id") id: string, @Body() body: EnrollmentStatusDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.learning.setEnrollmentStatus(id, body, currentUser(request)!.id, response.locals.requestId); }
}
