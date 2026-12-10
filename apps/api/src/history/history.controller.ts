import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { HistoryService, PersonItem, VisitItem } from './history.service.js';
import { VisitHow } from '../schemas/visit.schema.js';

@Controller()
export class HistoryController {
  constructor(private readonly historyService: HistoryService) {}

  @Get('people')
  async getPeople(): Promise<{ people: PersonItem[] }> {
    const people = await this.historyService.getPeople();
    return { people };
  }

  @Get('history')
  async getHistory(
    @Query('person') person = '',
  ): Promise<{ visits: VisitItem[] }> {
    const visits = await this.historyService.getHistoryForPerson(person);
    return { visits };
  }

  @Post('visits')
  async createVisit(
    @Body()
    body: {
      person: string;
      address: string;
      title: string;
      how: VisitHow;
      found: boolean;
    },
  ): Promise<{ visit: VisitItem }> {
    const visit = await this.historyService.recordVisit(body);
    return { visit };
  }
}
