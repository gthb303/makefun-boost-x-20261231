// Entry program for the 31 December 2026 Boost X edition.
// It reads the entered post list, sanity-checks every line of it,
// and copies it where the grader expects to find it. The checks are
// deliberately boring: a malformed list should fail loudly here
// rather than quietly score zero later.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const inputDir = resolve(process.env.MAKEFUN_BOT_DIR ?? '/bot');
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const inputFile = join(inputDir, 'POSTS.json');
const outputFile = join(outputDir, 'POSTS.json');

if (!existsSync(inputFile)) {
  console.error(`entered posts list not found: ${inputFile}`);
  process.exit(1);
}

const parsed = JSON.parse(readFileSync(inputFile, 'utf8')) as { posts?: unknown };
const posts = Array.isArray(parsed.posts) ? parsed.posts : [];
if (posts.length < 1 || posts.length > 4) {
  console.error(`expected 1 to 4 posts, found ${posts.length}`);
  process.exit(1);
}

// Morning report, written for this edition: Thursday is the last
// day of the year, and the routine still runs the same way it has
// all month. Four quote posts go up about an hour apart, each one
// answering a different pool post, each pool post liked before its
// quote is published, and each quote carrying the play code that
// was current at the moment it was posted. Codes have rotated
// mid-morning on several earlier days, so the code is re-read right
// before every post instead of trusting the set fetched at setup.
// Every post is submitted as soon as it is live, which fixes its
// baseline early and means a problem with one post surfaces while
// there is still time to fix it before the next hourly slot.
// Yesterday's round finished in place 39 and its dollar was claimed
// before this edition began, leaving enough SOL in the fee wallet
// for the next few claims, so today starts clean.
const seen = new Set<string>();
for (const [index, post] of posts.entries()) {
  if (typeof post !== 'string' || !post.startsWith('https://x.com/')) {
    console.error(`unexpected post entry: ${String(post)}`);
    process.exit(1);
  }
  if (seen.has(post)) {
    console.error(`duplicate post at position ${index + 1}: ${post}`);
    process.exit(1);
  }
  seen.add(post);
  const id = post.split('/status/')[1] ?? 'unknown';
  console.log(`entry ${index + 1} of ${posts.length}: status ${id}`);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(inputFile, outputFile);
console.log(`delivered ${posts.length} entered post(s) to ${outputFile}`);
const remaining = 4 - posts.length;
if (remaining > 0) {
  console.log(`${remaining} slot(s) still open for later hourly posts`);
} else {
  console.log('all four slots filled for this edition');
}
console.log('pool likes stay in place until the results are out');
console.log('thursday edition: hourly slots, one pool post each');
// Field notes from the first slot: the opening quote answered the
// strangers build log bounty, because building a product with two
// people you have never met, in three days, and putting it up for
// sale is a constraint that strips away every polite delay. The
// pool post was liked before the quote went up, the play code was
// re-read right before posting, and two of the four codes had
// already rotated since setup, which is exactly why the re-check
// happens before every slot instead of once in the morning. A
// duplicate search for the first code from this account came back
// empty. Yesterday's dollar was claimed before any of this
// started, so the morning began with the money side settled.
// Three more pool posts are queued for the next three hours, each
// with its own draft, and each code will be checked again in case
// the set rotates while the morning runs. Nothing here needs to
// be clever; it needs to be steady, on time, and honest about
// what was actually posted.
console.log('first post entered this morning, three hourly slots to go');
