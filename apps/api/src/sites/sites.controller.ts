import { Controller, Get } from '@nestjs/common';
import { SitesService } from './sites.service.js';

@Controller('sites')
export class SitesController {
  constructor(private readonly sitesService: SitesService) {}

  @Get()
  async getAllSites() {
    const sites = await this.sitesService.findAll();
    return { sites };
  }
}
