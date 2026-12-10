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

export interface SearchResult {
  address: string;
  title: string;
  author: string;
  score: number;
  snippet: string;
  matchedIn: ('title' | 'address' | 'author' | 'body')[];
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
  async search(rawQuery: string): Promise<{
    query: string;
    results: SearchResult[];
    totalSites: number;
  }> {
    const query = rawQuery.trim();
    const allSites = await this.siteModel
      .find({}, { address: 1, title: 1, author: 1, bodyText: 1, _id: 0 })
      .lean();

    if (!query) {
      return { query: '', results: [], totalSites: allSites.length };
    }

    const terms = query.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 10);
    const results: SearchResult[] = [];

    for (const site of allSites) {
      const addr = site.address.toLowerCase();
      const title = site.title.toLowerCase();
      const author = site.author.toLowerCase();
      const body = site.bodyText.toLowerCase();
      const combined = `${addr} ${title} ${author} ${body}`;

      if (!terms.every((t) => combined.includes(t))) continue;

      let score = 0;
      const matchedIn = new Set<'title' | 'address' | 'author' | 'body'>();

      for (const term of terms) {
        if (addr.includes(term)) {
          score += 12;
          matchedIn.add('address');
        }
        if (title.includes(term)) {
          score += 10;
          matchedIn.add('title');
        }
        if (author.includes(term)) {
          score += 5;
          matchedIn.add('author');
        }
        if (body.includes(term)) {
          score += 6;
          matchedIn.add('body');
        }
      }

      // Build prose snippet around the first match in bodyText
      const firstIdx = terms
        .map((t) => body.indexOf(t))
        .filter((i) => i >= 0)
        .sort((a, b) => a - b)[0];

      let snippet = site.bodyText.slice(0, 160);
      if (typeof firstIdx === 'number') {
        const start = Math.max(0, firstIdx - 55);
        const end = Math.min(site.bodyText.length, firstIdx + 125);
        snippet =
          (start > 0 ? '…' : '') +
          site.bodyText.slice(start, end).trim() +
          (end < site.bodyText.length ? '…' : '');
      }

      results.push({
        address: site.address,
        title: site.title,
        author: site.author,
        score,
        snippet,
        matchedIn: Array.from(matchedIn),
      });
    }

    results.sort(
      (a, b) => b.score - a.score || a.address.localeCompare(b.address),
    );
    return { query, results, totalSites: allSites.length };
  }
}
