import { readFile, writeFile } from 'node:fs/promises';

const FEED_URL =
  process.env.FEED_URL ?? 'https://pietrzakadrian.com/en/blog/feed.xml';
const README = new URL('../README.md', import.meta.url);
const COUNT = 5;
const START = '<!-- articles:start -->';
const END = '<!-- articles:end -->';

const unescape = (value) =>
  value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');

const day = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

function entries(xml) {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].flatMap(([, entry]) => {
    const title = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1];
    const url = entry.match(/<link rel="alternate"[^>]*href="([^"]+)"/)?.[1];
    const date = entry.match(/<published>([^<]+)<\/published>/)?.[1];
    return title && url && date
      ? [{ title: unescape(title.trim()), url: unescape(url), date }]
      : [];
  });
}

/** The feed's text, from a file (file: address) or over HTTP. */
async function feed(address) {
  if (address.startsWith('file:')) {
    return readFile(new URL(address), 'utf8');
  }
  const response = await fetch(address, {
    headers: { accept: 'application/atom+xml' },
  });
  if (!response.ok) {
    throw new Error(`the feed answered ${response.status}`);
  }
  return response.text();
}

const posts = entries(await feed(FEED_URL))
  .sort((a, b) => b.date.localeCompare(a.date))
  .slice(0, COUNT);
if (posts.length === 0) {
  throw new Error('the feed has no articles');
}

const section = [
  '#### Latest articles',
  '',
  ...posts.map(
    ({ title, url, date }) =>
      `- [${title.replace(/([[\]])/g, '\\$1').replace(/</g, '&lt;')}](${url}) <sub>${day(date)}</sub>`,
  ),
].join('\n');

const readme = await readFile(README, 'utf8');
const from = readme.indexOf(START);
const to = readme.indexOf(END);
if (from === -1 || to < from) {
  throw new Error('README.md has lost its article markers');
}
const next = `${readme.slice(0, from + START.length)}\n${section}\n${readme.slice(to)}`;
if (next !== readme) {
  await writeFile(README, next);
  console.log(`README.md now lists ${posts.length} articles`);
} else {
  console.log('README.md is up to date');
}
