import 'dotenv/config';
import mongoose from 'mongoose';
import { PersonSchema } from './schemas/person.schema.js';
import { SiteSchema } from './schemas/site.schema.js';
import { VisitHow, VisitSchema } from './schemas/visit.schema.js';
import { SanitizeService } from './sites/sanitize.service.js';

const SEED_PEOPLE = [
  { slug: 'elena-brooks', name: 'Elena Brooks', role: 'Digital Illustrator' },
  { slug: 'daniel-foster', name: 'Daniel Foster', role: 'Color Theorist' },
  { slug: 'marcus-reed', name: 'Marcus Reed', role: 'Archivist' },
  { slug: 'aisha-rahman', name: 'Aisha Rahman', role: 'Signal Listener' },
  { slug: 'ryan-mitchell', name: 'Ryan Mitchell', role: 'Systems Engineer' },
  { slug: 'sophia-chen', name: 'Sophia Chen', role: 'Frontend & DB Writer' },
];

const SEED_SITES = [
  {
    address: 'pixelgarden.zz',
    title: 'Pixel Garden — Digital Art Journal',
    author: 'Elena Brooks',
    rawHtml: `
      <h1>Welcome to Pixel Garden</h1>
      <p>A quiet corner of the web dedicated to digital illustrations, creative experiments, and visual storytelling.</p>
      <ul>
        <li><a href="colorlab.zz">colorlab.zz</a> — Experiments with colors and gradients.</li>
        <li><a href="sketchbook.zz">sketchbook.zz</a> — My collection of daily sketches.</li>
        <li><a href="forgotten-gallery.zz">forgotten-gallery.zz</a> — An abandoned gallery.</li>
      </ul>
    `,
  },
  {
    address: 'colorlab.zz',
    title: 'The Color Laboratory',
    author: 'Daniel Foster',
    rawHtml: `
      <h1>Inside the Color Laboratory</h1>
      <p>Colors influence how we experience the world. This laboratory explores unusual combinations, gradients, and visual patterns.</p>
      <p>Explore my latest experiments in the <a href="sketchbook.zz">digital sketchbook</a>.</p>
      <p>Visit the <a href="pixelgarden.zz">Pixel Garden homepage</a>.</p>
    `,
  },
  {
    address: 'sketchbook.zz',
    title: 'The Daily Sketchbook',
    author: 'Elena Brooks',
    rawHtml: `
      <h1>My Daily Sketchbook</h1>
      <p>Every day begins with a blank page and a simple idea. Some sketches become illustrations, while others remain small experiments.</p>
      <p>My favorite color combinations are documented in the <a href="colorlab.zz">Color Laboratory</a>.</p>
      <p>Return to <a href="pixelgarden.zz">Pixel Garden</a>.</p>
    `,
  },
  {
    address: 'nightarchive.zz',
    title: 'The Night Archive',
    author: 'Marcus Reed',
    rawHtml: `
      <h1>Welcome to the Night Archive</h1>
      <p>A collection of strange observations, forgotten stories, and discoveries made after midnight.</p>
      <ul>
        <li><a href="signalroom.zz">signalroom.zz</a> — Unusual signals captured at night.</li>
        <li><a href="lostletters.zz">lostletters.zz</a> — Letters that were never delivered.</li>
        <li><a href="silent-station.zz">silent-station.zz</a> — A station that no longer exists.</li>
      </ul>
    `,
  },
  {
    address: 'signalroom.zz',
    title: 'Signals from Somewhere',
    author: 'Aisha Rahman',
    rawHtml: `
      <h1>The Signal Room</h1>
      <p>Every evening, I record unusual radio frequencies and mysterious transmissions from distant locations.</p>
      <p>Some recordings sound like conversations. Others are nothing more than static.</p>
      <p>Return to the <a href="nightarchive.zz">Night Archive</a>.</p>
    `,
  },
  {
    address: 'lostletters.zz',
    title: 'Letters Never Delivered',
    author: 'Marcus Reed',
    rawHtml: `
      <h1>Letters Never Delivered</h1>
      <p>Some words are written but never sent. This page collects fictional letters, unfinished thoughts, and stories waiting for an ending.</p>
      <p>Read more unusual stories in the <a href="nightarchive.zz">Night Archive</a>.</p>
      <p>Explore the <a href="signalroom.zz">Signal Room</a>.</p>
    `,
  },
  {
    address: 'opensource-notes.zz',
    title: 'Open Source Developer Notes',
    author: 'Ryan Mitchell',
    rawHtml: `
      <h1>Developer Notes</h1>
      <p>A personal collection of programming tutorials, development experiments, and useful engineering resources.</p>
      <ul>
        <li><a href="javascript-lab.zz">javascript-lab.zz</a> — JavaScript experiments.</li>
        <li><a href="database-corner.zz">database-corner.zz</a> — Database design notes.</li>
        <li><a href="react-journal.zz">react-journal.zz</a> — React development journal.</li>
      </ul>
    `,
  },
  {
    address: 'javascript-lab.zz',
    title: 'JavaScript Experiment Lab',
    author: 'Ryan Mitchell',
    rawHtml: `
      <h1>JavaScript Lab</h1>
      <p>Testing small JavaScript ideas, exploring asynchronous programming, and understanding how the browser works behind the scenes.</p>
      <p>Explore database concepts at <a href="database-corner.zz">Database Corner</a>.</p>
      <p>Back to <a href="opensource-notes.zz">Developer Notes</a>.</p>
    `,
  },
  {
    address: 'database-corner.zz',
    title: 'The Database Corner',
    author: 'Sophia Chen',
    rawHtml: `
      <h1>Understanding Databases</h1>
      <p>Databases are the foundation of modern applications. This page explores data modeling, indexing, queries, and database architecture.</p>
      <p>Continue learning with the <a href="javascript-lab.zz">JavaScript Lab</a>.</p>
      <p>Visit <a href="opensource-notes.zz">Developer Notes</a>.</p>
    `,
  },
  {
    address: 'react-journal.zz',
    title: 'React Development Journal',
    author: 'Sophia Chen',
    rawHtml: `
      <h1>React Development Journal</h1>
      <p>Notes about reusable components, hooks, state management, rendering strategies, and frontend architecture.</p>
      <p>Visit the <a href="opensource-notes.zz">Developer Notes homepage</a>.</p>
    `,
  },
];

const BASE_TIME_MS = Date.parse('2026-12-10T11:00:00.000Z');

const RAW_VISITS: {
  person: string;
  address: string;
  title: string;
  how: VisitHow;
  found: boolean;
  offsetMins: number;
}[] = [
  {
    person: 'Elena Brooks',
    address: 'pixelgarden.zz',
    title: 'Pixel Garden — Digital Art Journal',
    how: 'typed',
    found: true,
    offsetMins: 2,
  },
  {
    person: 'Elena Brooks',
    address: 'colorlab.zz',
    title: 'The Color Laboratory',
    how: 'link',
    found: true,
    offsetMins: 6,
  },
  {
    person: 'Elena Brooks',
    address: 'sketchbook.zz',
    title: 'The Daily Sketchbook',
    how: 'link',
    found: true,
    offsetMins: 10,
  },
  {
    person: 'Elena Brooks',
    address: 'pixelgarden.zz',
    title: 'Pixel Garden — Digital Art Journal',
    how: 'link',
    found: true,
    offsetMins: 14,
  },
  {
    person: 'Elena Brooks',
    address: 'forgotten-gallery.zz',
    title: 'forgotten-gallery.zz',
    how: 'link',
    found: false,
    offsetMins: 17,
  },
  {
    person: 'Elena Brooks',
    address: 'nightarchive.zz',
    title: 'The Night Archive',
    how: 'typed',
    found: true,
    offsetMins: 22,
  },
  {
    person: 'Elena Brooks',
    address: 'signalroom.zz',
    title: 'Signals from Somewhere',
    how: 'link',
    found: true,
    offsetMins: 26,
  },
  {
    person: 'Elena Brooks',
    address: 'lostletters.zz',
    title: 'Letters Never Delivered',
    how: 'search',
    found: true,
    offsetMins: 32,
  },
  {
    person: 'Elena Brooks',
    address: 'opensource-notes.zz',
    title: 'Open Source Developer Notes',
    how: 'typed',
    found: true,
    offsetMins: 39,
  },
  {
    person: 'Elena Brooks',
    address: 'javascript-lab.zz',
    title: 'JavaScript Experiment Lab',
    how: 'link',
    found: true,
    offsetMins: 44,
  },
  {
    person: 'Elena Brooks',
    address: 'database-corner.zz',
    title: 'The Database Corner',
    how: 'link',
    found: true,
    offsetMins: 49,
  },
  {
    person: 'Elena Brooks',
    address: 'react-journal.zz',
    title: 'React Development Journal',
    how: 'search',
    found: true,
    offsetMins: 54,
  },
  {
    person: 'Elena Brooks',
    address: 'pixelgarden.zz',
    title: 'Pixel Garden — Digital Art Journal',
    how: 'history',
    found: true,
    offsetMins: 58,
  },

  {
    person: 'Marcus Reed',
    address: 'nightarchive.zz',
    title: 'The Night Archive',
    how: 'typed',
    found: true,
    offsetMins: 4,
  },
  {
    person: 'Marcus Reed',
    address: 'lostletters.zz',
    title: 'Letters Never Delivered',
    how: 'link',
    found: true,
    offsetMins: 11,
  },
  {
    person: 'Marcus Reed',
    address: 'signalroom.zz',
    title: 'Signals from Somewhere',
    how: 'link',
    found: true,
    offsetMins: 18,
  },
  {
    person: 'Marcus Reed',
    address: 'nightarchive.zz',
    title: 'The Night Archive',
    how: 'link',
    found: true,
    offsetMins: 24,
  },
  {
    person: 'Marcus Reed',
    address: 'silent-station.zz',
    title: 'silent-station.zz',
    how: 'link',
    found: false,
    offsetMins: 28,
  },
  {
    person: 'Marcus Reed',
    address: 'lostletters.zz',
    title: 'Letters Never Delivered',
    how: 'history',
    found: true,
    offsetMins: 52,
  },

  {
    person: 'Sophia Chen',
    address: 'opensource-notes.zz',
    title: 'Open Source Developer Notes',
    how: 'typed',
    found: true,
    offsetMins: 8,
  },
  {
    person: 'Sophia Chen',
    address: 'database-corner.zz',
    title: 'The Database Corner',
    how: 'link',
    found: true,
    offsetMins: 15,
  },
  {
    person: 'Sophia Chen',
    address: 'javascript-lab.zz',
    title: 'JavaScript Experiment Lab',
    how: 'link',
    found: true,
    offsetMins: 23,
  },
  {
    person: 'Sophia Chen',
    address: 'opensource-notes.zz',
    title: 'Open Source Developer Notes',
    how: 'link',
    found: true,
    offsetMins: 31,
  },
  {
    person: 'Sophia Chen',
    address: 'react-journal.zz',
    title: 'React Development Journal',
    how: 'link',
    found: true,
    offsetMins: 40,
  },
  {
    person: 'Sophia Chen',
    address: 'database-corner.zz',
    title: 'The Database Corner',
    how: 'history',
    found: true,
    offsetMins: 55,
  },

  // Ryan Mitchell
  {
    person: 'Ryan Mitchell',
    address: 'opensource-notes.zz',
    title: 'Open Source Developer Notes',
    how: 'typed',
    found: true,
    offsetMins: 9,
  },
  {
    person: 'Ryan Mitchell',
    address: 'javascript-lab.zz',
    title: 'JavaScript Experiment Lab',
    how: 'link',
    found: true,
    offsetMins: 19,
  },
  {
    person: 'Ryan Mitchell',
    address: 'database-corner.zz',
    title: 'The Database Corner',
    how: 'link',
    found: true,
    offsetMins: 35,
  },
  {
    person: 'Ryan Mitchell',
    address: 'react-journal.zz',
    title: 'React Development Journal',
    how: 'search',
    found: true,
    offsetMins: 47,
  },

  // Daniel Foster
  {
    person: 'Daniel Foster',
    address: 'colorlab.zz',
    title: 'The Color Laboratory',
    how: 'typed',
    found: true,
    offsetMins: 13,
  },
  {
    person: 'Daniel Foster',
    address: 'sketchbook.zz',
    title: 'The Daily Sketchbook',
    how: 'link',
    found: true,
    offsetMins: 27,
  },
  {
    person: 'Daniel Foster',
    address: 'pixelgarden.zz',
    title: 'Pixel Garden — Digital Art Journal',
    how: 'link',
    found: true,
    offsetMins: 42,
  },
  {
    person: 'Daniel Foster',
    address: 'colorlab.zz',
    title: 'The Color Laboratory',
    how: 'history',
    found: true,
    offsetMins: 56,
  },

  // Aisha Rahman
  {
    person: 'Aisha Rahman',
    address: 'signalroom.zz',
    title: 'Signals from Somewhere',
    how: 'typed',
    found: true,
    offsetMins: 16,
  },
  {
    person: 'Aisha Rahman',
    address: 'nightarchive.zz',
    title: 'The Night Archive',
    how: 'link',
    found: true,
    offsetMins: 30,
  },
  {
    person: 'Aisha Rahman',
    address: 'lostletters.zz',
    title: 'Letters Never Delivered',
    how: 'link',
    found: true,
    offsetMins: 45,
  },
  {
    person: 'Aisha Rahman',
    address: 'silent-station.zz',
    title: 'silent-station.zz',
    how: 'typed',
    found: false,
    offsetMins: 51,
  },
];

async function runSeed() {
  await mongoose.connect(process.env.MONGODB_URI!);
  const SiteModel = mongoose.model('Site', SiteSchema);
  const PersonModel = mongoose.model('Person', PersonSchema);
  const VisitModel = mongoose.model('Visit', VisitSchema);
  const sanitizer = new SanitizeService();

  for (const person of SEED_PEOPLE) {
    await PersonModel.updateOne(
      { slug: person.slug },
      { $set: person },
      { upsert: true },
    );
  }

  for (const item of SEED_SITES) {
    const { sanitizedHtml, bodyText, outgoingLinks } = sanitizer.clean(
      item.rawHtml,
    );
    await SiteModel.updateOne(
      { address: item.address },
      {
        $set: {
          address: item.address,
          title: item.title,
          author: item.author,
          rawHtml: item.rawHtml.trim(),
          sanitizedHtml,
          bodyText,
          outgoingLinks,
        },
      },
      { upsert: true },
    );
  }

  for (let i = 0; i < RAW_VISITS.length; i++) {
    const visit = RAW_VISITS[i];
    const seedKey = `seed-visit-${String(i + 1).padStart(3, '0')}`;
    await VisitModel.updateOne(
      { seedKey },
      {
        $set: {
          seedKey,
          person: visit.person,
          address: visit.address,
          title: visit.title,
          how: visit.how,
          found: visit.found,
          timestamp: new Date(BASE_TIME_MS + visit.offsetMins * 60_000),
        },
      },
      { upsert: true },
    );
  }

  const totalSites = await SiteModel.countDocuments();
  const totalPeople = await PersonModel.countDocuments();
  const totalVisits = await VisitModel.countDocuments();
  console.log(
    `Seed complete. Sites: ${totalSites}, People: ${totalPeople}, Visits: ${totalVisits}`,
  );
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});
