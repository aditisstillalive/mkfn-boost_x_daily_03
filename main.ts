// Entry for make.fun's "Boost make.fun's newest posts on X" bounty (boost-x-daily-20261203-0800), Node 22, stdlib only.
//
// The entry is up to 4 posts by @postduluaja on X, each quoting a different post of @makefunai's pool. The house reads
// POSTS.json from this repository and the posts from X; this program only checks POSTS.json the way the gate reads it
// and copies it, byte for byte, to the output directory. It exits 1 on a list the gate would refuse for its shape
// (not an object with a `posts` list, 0 or more than 4 items, an address that is not an X status URL, a repeated
// post, posts from two accounts, a post by @makefunai). Times outside the bounty window only warn: a post id dates
// its post, but the house's own reading decides.
//
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const MAX_POSTS = 4;
const WINDOW_OPENS = Date.parse('2026-12-03T08:00:00.000Z');
const WINDOW_CLOSES = Date.parse('2026-12-04T08:00:00.000Z');
const TWITTER_EPOCH_MS = 1288834974657n;
const MAKEFUN_HANDLE = 'makefunai';

// https://x.com/<handle>/status/<id>, twitter.com too, www. or mobile. before either, or /i/web/status/<id>;
// a query or fragment after the id is read past, as the rules say.
const STATUS_URL =
  /^https:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/(?:i\/web|([A-Za-z0-9_]{1,15}))\/status(?:es)?\/(\d{1,20})\/?(?:[?#].*)?$/;

interface ParsedPost {
  url: string;
  handle: string | null; // null for the /i/web/status form, which names no account
  id: bigint;
}

function fail(message: string): never {
  console.error(`POSTS.json refused: ${message}`);
  process.exit(1);
}

function parsePost(item: unknown, index: number): ParsedPost {
  if (typeof item !== 'string') fail(`posts[${index}] is ${JSON.stringify(item)}, not an address string`);
  const match = STATUS_URL.exec(item.trim());
  if (!match) fail(`posts[${index}] "${item}" is not an x.com/<handle>/status/<id> address`);
  const handle = match[1] ? match[1].toLowerCase() : null;
  if (handle === MAKEFUN_HANDLE) fail(`posts[${index}] is @makefunai's own post; name your own posts`);
  return { url: item, handle, id: BigInt(match[2]) };
}

// A post id is a snowflake: its top bits are milliseconds since X's epoch.
function postedAt(id: bigint): number {
  return Number((id >> 22n) + TWITTER_EPOCH_MS);
}

const raw = (() => {
  try {
    return readFileSync(join(BOT_DIR, 'POSTS.json'));
  } catch (err) {
    fail(`could not read ${join(BOT_DIR, 'POSTS.json')}: ${(err as Error).message}`);
  }
})();

let doc: unknown;
try {
  doc = JSON.parse(raw.toString('utf8'));
} catch (err) {
  fail(`not valid JSON: ${(err as Error).message}`);
}
if (typeof doc !== 'object' || doc === null || Array.isArray(doc)) fail('the file must be an object {"posts": [...]}');
const list = (doc as Record<string, unknown>).posts;
if (!Array.isArray(list)) fail('"posts" must be a list, even for one post (the {"url": ...} form is refused)');
if (list.length < 1) fail('the list names no post');
if (list.length > MAX_POSTS) fail(`the list has ${list.length} items; at most ${MAX_POSTS}, counted as written`);

const posts = list.map(parsePost);

const seen = new Map<bigint, number>();
posts.forEach((post, i) => {
  const first = seen.get(post.id);
  if (first !== undefined) fail(`posts[${i}] repeats posts[${first}] (status ${post.id})`);
  seen.set(post.id, i);
});

const handles = new Set(posts.map((p) => p.handle).filter((h): h is string => h !== null));
if (handles.size > 1) fail(`posts come from ${handles.size} accounts (${[...handles].join(', ')}); use one X account`);

for (const [i, post] of posts.entries()) {
  const at = postedAt(post.id);
  const when = new Date(at).toISOString();
  if (at < WINDOW_OPENS || at >= WINDOW_CLOSES) {
    console.warn(`warning: posts[${i}] (${post.id}) dates to ${when}, outside the window; the house may refuse it`);
  } else {
    console.log(`ok posts[${i}] @${post.handle ?? '?'} status ${post.id} posted ${when}`);
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), raw);
console.log(`POSTS.json: ${posts.length} post(s) checked and copied to ${OUTPUT_DIR}`);
