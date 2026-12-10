import { Module } from "@nestjs/common";
import { ResumesResolver } from "./resumes.resolver";
import { ResumesService } from "./resumes.service";

@Module({ providers: [ResumesService, ResumesResolver] })
export class ResumesModule {}
