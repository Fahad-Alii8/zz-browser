import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Site, SiteDocument } from '../schemas/site.schema.js';

export interface SiteSummary {
  address: string;
  title: string;
  author: string;
  excerpt: string;
  outgoingCount: number;
}

export interface SiteDetail {
  address: string;
  title: string;
  author: string;
  sanitizedHtml: string;
  outgoingLinks: string[];
}

@Injectable()
export class SitesService {
  constructor(
    @InjectModel(Site.name) private readonly siteModel: Model<SiteDocument>,
  ) {}

  async findAll(): Promise<SiteSummary[]> {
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

  async findByAddress(rawAddress: string): Promise<SiteDetail> {
    const address = rawAddress
      .trim()
      .toLowerCase()
      .replace(/^(https?:\/\/|zz:\/\/)/, '')
      .replace(/\/+$/, '');

    const site = await this.siteModel
      .findOne(
        { address },
        {
          address: 1,
          title: 1,
          author: 1,
          sanitizedHtml: 1,
          outgoingLinks: 1,
          _id: 0,
        },
      )
      .lean<SiteDetail>();

    if (!site) {
      throw new NotFoundException({ error: 'NOWHERE', address });
    }

    return site;
  }
}
