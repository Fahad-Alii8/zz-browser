import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { SiteDetail, SitesService, SiteSummary } from './sites.service.js';

@Controller('sites')
export class SitesController {
  constructor(private readonly sitesService: SitesService) {}

  @Get()
  async getAllSites(): Promise<{ sites: SiteSummary[] }> {
    const sites = await this.sitesService.findAll();
    return { sites };
  }

  @Get(':address')
  async getSite(
    @Param('address') address: string,
  ): Promise<{ site: SiteDetail }> {
    const site = await this.sitesService.findByAddress(address);
    return { site };
  }

  @Post()
  async publishSite(
    @Body()
    body: {
      address: string;
      title: string;
      html: string;
      author: string;
    },
  ): Promise<{ site: SiteDetail }> {
    const site = await this.sitesService.createSite(body);
    return { site };
  }
}
