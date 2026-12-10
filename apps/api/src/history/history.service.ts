import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Person, PersonDocument } from '../schemas/person.schema.js';
import { Visit, VisitDocument, VisitHow } from '../schemas/visit.schema.js';

export interface PersonItem {
  slug: string;
  name: string;
  role: string;
}

export interface VisitItem {
  id: string;
  person: string;
  address: string;
  title: string;
  how: VisitHow;
  found: boolean;
  timestamp: string;
}

@Injectable()
export class HistoryService {
  constructor(
    @InjectModel(Person.name) private readonly personModel: Model<PersonDocument>,
    @InjectModel(Visit.name) private readonly visitModel: Model<VisitDocument>,
  ) {}

  async getPeople(): Promise<PersonItem[]> {
    return this.personModel
      .find({}, { slug: 1, name: 1, role: 1, _id: 0 })
      .sort({ name: 1 })
      .lean<PersonItem[]>();
  }

  async getHistoryForPerson(person: string): Promise<VisitItem[]> {
    if (!person.trim()) {
      throw new BadRequestException('person query parameter is required');
    }
    const rows = await this.visitModel
      .find({ person: person.trim() })
      .sort({ timestamp: -1 })
      .lean();

    return rows.map((v) => ({
      id: String(v._id),
      person: v.person,
      address: v.address,
      title: v.title,
      how: v.how,
      found: v.found,
      timestamp: new Date(v.timestamp).toISOString(),
    }));
  }

  async recordVisit(input: {
    person: string;
    address: string;
    title: string;
    how: VisitHow;
    found: boolean;
  }): Promise<VisitItem> {
    const created = await this.visitModel.create({
      person: input.person.trim(),
      address: input.address.trim().toLowerCase(),
      title: input.title.trim() || input.address,
      how: input.how,
      found: Boolean(input.found),
      timestamp: new Date(),
    });

    return {
      id: String(created._id),
      person: created.person,
      address: created.address,
      title: created.title,
      how: created.how,
      found: created.found,
      timestamp: created.timestamp.toISOString(),
    };
  }
}