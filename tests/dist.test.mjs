import test from 'node:test';
import assert from 'node:assert/strict';
import { readDist, readDistStyles, count } from './helpers.mjs';

test('dist is a single English page under /me/', () => {
  const html = readDist();
  assert.match(html, /<html lang="en"/);
  assert.match(html, /<main[\s>]/);
  assert.ok(!/(href|src)="\/(?!me\/)[a-z_]/.test(html), 'root-relative URL outside /me/ found');
  assert.ok(!html.includes('fonts.googleapis.com'));
  assert.match(html, /<link rel="manifest" href="\/me\/manifest\.json"/);
});

test('layout: fonts self-hosted, theme defaults light without consulting the OS', () => {
  const html = readDist();
  assert.match(html, /data-theme="light"/);
  assert.ok(!html.includes('prefers-color-scheme'), 'theme must not consult the OS');
  assert.match(html, /try\s*\{[^}]*localStorage/s, 'storage access must be guarded');
  assert.match(html, /<a class="skip" href="#main">/);
  assert.match(html, /property="og:image" content="https:\/\/anunes9\.github\.io\/me\/og\.jpg"/);
  const css = readDistStyles();
  assert.match(css, /\.woff2/, 'self-hosted font files must be referenced');
  assert.ok(!css.includes('googleapis'));
  assert.match(css, /font-family:\s*["']?Instrument Serif/);
});

test('nav, hero and strip', () => {
  const html = readDist();
  assert.equal(count(html, '<h1'), 1);
  assert.match(html, /<h1[^>]*>From client idea to shipped product, <br[^>]*><em[^>]*>with AI in the loop\.<\/em><\/h1>/);
  assert.equal(count(html, '>Start a conversation'), 3, 'nav, hero and band share one verb');
  assert.match(html, /<nav aria-label="Primary"/);
  assert.match(html, /<img[^>]+alt="André Nunes"/);
  assert.match(html, /<h2 class="label"[^>]*>Track record<\/h2>\s*<p class="value"[^>]*>\d+ years/);
  assert.match(html, /<p class="value"[^>]*>4 live sites/);
});

test('AI-first work, about and based in', () => {
  const html = readDist();
  assert.match(html, /<article id="work"[^>]*>\s*<h2 class="label"[^>]*>AI-first work<\/h2>\s*<h3[^>]*>Where AI sits in the product, not just the process<\/h3>/);
  assert.equal((html.match(/<li[^>]*><strong[^>]*>/g) || []).length, 5);
  assert.match(html, /<time id="lisbon-time"[^>]*>--:--<\/time>/);
  assert.match(html, /Europe\/Lisbon/);
  assert.match(html, /Off the clock: padel, music, cars, and long walks with the dog\./);
});

test('experience, toolbox and connect', () => {
  const html = readDist();
  assert.equal((html.match(/<li class="chip chip-hi"[^>]*>/g) || []).length, 5);
  assert.equal((html.match(/<li class="chip"[^>]*>/g) || []).length, 16);
  assert.match(html, /<p class="role"[^>]*>Team Leader, Full Stack &amp; AI Developer<\/p>/);
  assert.match(html, /AWS Certified Cloud Practitioner/);
  assert.match(html, /Bachelor(&#39;|')s degree in Information Technologies/);
  assert.ok(!/Full CV/.test(html));
  assert.match(html, /<button type="button" class="copy"[^>]*data-email="andrenunes\.work@gmail\.com"/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /rel="noopener noreferrer"/);
  assert.match(html, /\(opens in new tab\)/);
  assert.equal((html.match(/class="print-only"/g) || []).length, 3);
});

test('projects, band and footer', () => {
  const html = readDist();
  assert.equal((html.match(/class="pgrid"/g) || []).length, 1);
  assert.equal(count(html, 'https://www.franpadelproject.com/'), 1);
  assert.equal(count(html, 'target="_blank"'), 9, 'three CTAs + LinkedIn + GitHub in Connect + four projects');
  assert.equal(count(html, '(opens in new tab)'), 9);
  assert.match(html, /<h2 id="band-title" class="serif"[^>]*>Have a product that needs <em[^>]*>building<\/em>\?<\/h2>/);
  assert.match(html, new RegExp(`© ${new Date().getFullYear()} André Nunes`));
  assert.equal(count(html, '>Start a conversation'), 3);
});
