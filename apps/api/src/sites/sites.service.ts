import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Person, PersonDocument } from '../schemas/person.schema.js';
import { Site, SiteDocument } from '../schemas/site.schema.js';
import { SanitizeService } from './sanitize.service.js';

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

export interface SearchResult {
  address: string;
  title: string;
  author: string;
  score: number;
  snippet: string;
  matchedIn: ('title' | 'address' | 'author' | 'body')[];
}

@Injectable()
export class SitesService {
  constructor(
    @InjectModel(Site.name) private readonly siteModel: Model<SiteDocument>,
    @InjectModel(Person.name)
    private readonly personModel: Model<PersonDocument>,
    private readonly sanitizeService: SanitizeService,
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

  async createSite(input: {
    address: string;
    title: string;
    html: string;
    author: string;
  }): Promise<SiteDetail> {
    const address = (input.address ?? '')
      .trim()
      .toLowerCase()
      .replace(/^(https?:\/\/|zz:\/\/)/, '')
      .replace(/\/+$/, '');

    if (!/^[a-z0-9](?:[a-z0-9-]{0,46}[a-z0-9])?\.zz$/.test(address)) {
      throw new BadRequestException(
        'Address must use lowercase letters, numbers, or hyphens and end in .zz',
      );
    }

    const title = (input.title ?? '').trim();
    if (!title || title.length > 120) {
      throw new BadRequestException('Title is required (max 120 characters).');
    }

    const rawHtml = input.html ?? '';
    if (!rawHtml.trim()) {
      throw new BadRequestException('HTML body is required.');
    }

    const author = (input.author ?? '').trim();
    const authorExists = await this.personModel.exists({ name: author });
    if (!author || !authorExists) {
      throw new BadRequestException(
        'Please select a valid author from the list.',
      );
    }

    const taken = await this.siteModel.exists({ address });
    if (taken) {
      throw new ConflictException(
        `The address ${address} is already published.`,
      );
    }

    const { sanitizedHtml, bodyText, outgoingLinks } =
      this.sanitizeService.clean(rawHtml);

    if (!sanitizedHtml.trim() && !bodyText) {
      throw new BadRequestException(
        'HTML contained no permitted content after sanitization.',
      );
    }

    await this.siteModel.create({
      address,
      title,
      author,
      rawHtml,
      sanitizedHtml,
      bodyText,
      outgoingLinks,
    });

    return { address, title, author, sanitizedHtml, outgoingLinks };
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
