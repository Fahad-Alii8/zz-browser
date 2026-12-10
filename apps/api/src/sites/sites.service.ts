import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Site, SiteDocument } from '../schemas/site.schema.js';

@Injectable()
export class SitesService {
  constructor(
    @InjectModel(Site.name) private readonly siteModel: Model<SiteDocument>,
  ) {}

  async findAll() {
    const sites = await this.siteModel
      .find(
        {},
        {
          address: 1,
          title: 1,
          author: 1,
          bodyText: 1,
          outgoingLinks: 1,
          _id: 0,
        },
      )
      .sort({ address: 1 })
      .lean();

    return sites.map((s) => ({
      address: s.address,
      title: s.title,
      author: s.author,
      excerpt: s.bodyText.slice(0, 140) + (s.bodyText.length > 140 ? '…' : ''),
      outgoingCount: s.outgoingLinks.length,
    }));
  }
}
