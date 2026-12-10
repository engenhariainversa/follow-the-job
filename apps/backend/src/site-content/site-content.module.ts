import { Module } from "@nestjs/common";
import { SiteContentResolver } from "./site-content.resolver";
import { SiteContentService } from "./site-content.service";

@Module({ providers: [SiteContentService, SiteContentResolver] })
export class SiteContentModule {}
