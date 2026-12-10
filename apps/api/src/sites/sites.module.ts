import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Site, SiteSchema } from '../schemas/site.schema.js';
import { SanitizeService } from './sanitize.service.js';
import { SitesController } from './sites.controller.js';
import { SitesService } from './sites.service.js';
import { SearchController } from './search.controller.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Site.name, schema: SiteSchema }]),
  ],
  controllers: [SitesController, SearchController],
  providers: [SitesService, SanitizeService],
  exports: [SitesService, SanitizeService],
})
export class SitesModule {}
