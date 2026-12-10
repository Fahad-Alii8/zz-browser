import { Controller, Get, Query } from '@nestjs/common';
import { SearchResult, SitesService } from './sites.service.js';

@Controller('search')
export class SearchController {
  constructor(private readonly sitesService: SitesService) {}

  @Get()
  async search(@Query('q') q = ''): Promise<{
    query: string;
    results: SearchResult[];
    totalSites: number;
  }> {
    return this.sitesService.search(q);
  }
}
