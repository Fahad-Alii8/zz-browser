import 'dotenv/config';
import mongoose from 'mongoose';
import { SiteSchema } from './schemas/site.schema.js';
import { SanitizeService } from './sites/sanitize.service.js';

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

async function runSeed() {
  await mongoose.connect(process.env.MONGODB_URI!);
  const SiteModel = mongoose.model('Site', SiteSchema);
  const sanitizer = new SanitizeService();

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

  const total = await SiteModel.countDocuments();
  console.log(`Seed complete. Total sites in DB: ${total}`);
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});
