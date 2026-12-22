import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, Res, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import type { Request, Response } from "express";
import { JwtAuthGuard, currentUser } from "../auth/auth.guard.js";
import { PermissionsGuard, RequirePermissions } from "../auth/rbac.js";
import { AttachMediaDto, CategoryDto, CourseDto, LessonDto, PackageDto, StatusDto } from "./catalog.dto.js";
import { CatalogService } from "./catalog.service.js";

@Controller("admin/catalog")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AdminCatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get("packages")
  @RequirePermissions("catalog.read")
  packages(@Query("status") status?: string, @Query("search") search?: string) { return this.catalog.listPackages(status, search); }

  @Get("packages/:id")
  @RequirePermissions("catalog.read")
  package(@Param("id") id: string) { return this.catalog.getPackage(id); }

  @Post("packages")
  @RequirePermissions("catalog.write")
  createPackage(@Body() body: PackageDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.createPackage(body, currentUser(request)!.id, response.locals.requestId); }

  @Patch("packages/:id")
  @RequirePermissions("catalog.write")
  updatePackage(@Param("id") id: string, @Body() body: PackageDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.updatePackage(id, body, currentUser(request)!.id, response.locals.requestId); }

  @Post("packages/:id/status")
  @RequirePermissions("catalog.publish")
  setPackageStatus(@Param("id") id: string, @Body() body: StatusDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.setPackageStatus(id, body.status, currentUser(request)!.id, response.locals.requestId); }

  @Delete("packages/:id")
  @RequirePermissions("catalog.write")
  deletePackage(@Param("id") id: string, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.deletePackage(id, currentUser(request)!.id, response.locals.requestId); }

  @Get("courses")
  @RequirePermissions("catalog.read")
  courses(@Query("status") status?: string) { return this.catalog.listCourses(status); }

  @Get("courses/:id")
  @RequirePermissions("catalog.read")
  course(@Param("id") id: string) { return this.catalog.getCourse(id); }

  @Post("courses")
  @RequirePermissions("catalog.write")
  createCourse(@Body() body: CourseDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.createCourse(body, currentUser(request)!.id, response.locals.requestId); }

  @Patch("courses/:id")
  @RequirePermissions("catalog.write")
  updateCourse(@Param("id") id: string, @Body() body: CourseDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.updateCourse(id, body, currentUser(request)!.id, response.locals.requestId); }

  @Post("courses/:id/status")
  @RequirePermissions("catalog.publish")
  setCourseStatus(@Param("id") id: string, @Body() body: StatusDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.setCourseStatus(id, body.status, currentUser(request)!.id, response.locals.requestId); }

  @Delete("courses/:id")
  @RequirePermissions("catalog.write")
  deleteCourse(@Param("id") id: string, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.deleteCourse(id, currentUser(request)!.id, response.locals.requestId); }

  @Post("courses/:courseId/lessons")
  @RequirePermissions("catalog.write")
  createLesson(@Param("courseId") courseId: string, @Body() body: LessonDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.createLesson(courseId, body, currentUser(request)!.id, response.locals.requestId); }

  @Patch("lessons/:id")
  @RequirePermissions("catalog.write")
  updateLesson(@Param("id") id: string, @Body() body: LessonDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.updateLesson(id, body, currentUser(request)!.id, response.locals.requestId); }

  @Post("lessons/:id/status")
  @RequirePermissions("catalog.publish")
  setLessonStatus(@Param("id") id: string, @Body() body: StatusDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.setLessonStatus(id, body.status, currentUser(request)!.id, response.locals.requestId); }

  @Delete("lessons/:id")
  @RequirePermissions("catalog.write")
  deleteLesson(@Param("id") id: string, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.deleteLesson(id, currentUser(request)!.id, response.locals.requestId); }

  @Get("categories")
  @RequirePermissions("catalog.read")
  categories() { return this.catalog.listCategories(); }

  @Post("categories")
  @RequirePermissions("catalog.write")
  createCategory(@Body() body: CategoryDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.createCategory(body, currentUser(request)!.id, response.locals.requestId); }

  @Patch("categories/:id")
  @RequirePermissions("catalog.write")
  updateCategory(@Param("id") id: string, @Body() body: CategoryDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.updateCategory(id, body, currentUser(request)!.id, response.locals.requestId); }

  @Post("categories/:id/status")
  @RequirePermissions("catalog.publish")
  setCategoryStatus(@Param("id") id: string, @Body() body: StatusDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.setCategoryStatus(id, body.status, currentUser(request)!.id, response.locals.requestId); }

  @Delete("categories/:id")
  @RequirePermissions("catalog.write")
  deleteCategory(@Param("id") id: string, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.deleteCategory(id, currentUser(request)!.id, response.locals.requestId); }

  @Get("media")
  @RequirePermissions("catalog.read")
  media(@Query("status") status?: string) { return this.catalog.listMedia(status); }

  @Post("media/upload")
  @RequirePermissions("catalog.write")
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: 524_288_000 } }))
  uploadMedia(@UploadedFile() file: { buffer: Buffer; originalname: string; mimetype: string; size: number } | undefined, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.uploadMedia(file, currentUser(request)!.id, response.locals.requestId); }

  @Post("lessons/:lessonId/media")
  @RequirePermissions("catalog.write")
  attachMedia(@Param("lessonId") lessonId: string, @Body() body: AttachMediaDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.catalog.attachMedia(lessonId, body, currentUser(request)!.id, response.locals.requestId); }

  @Get("media/:id")
  @RequirePermissions("catalog.read")
  async mediaFile(@Param("id") id: string, @Res() response: Response) {
    const item = await this.catalog.getMedia(id);
    response.sendFile(this.catalog.mediaPath(item.storageKey), { headers: { "Content-Type": item.mimeType, "Content-Disposition": `attachment; filename="${item.originalFilename.replace(/["\r\n]/g, "")}"` } });
  }

  @Delete("media/:id")
  @RequirePermissions("catalog.write")
  deleteMedia(@Param("id") id: string, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.catalog.deleteMedia(id, currentUser(request)!.id, response.locals.requestId);
  }
}
