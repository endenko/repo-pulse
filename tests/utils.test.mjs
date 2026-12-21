import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fmtStars, fmtNumber, relTime, healthScore, healthLabel, langBarConfig, starsPerDay, formatLicense } from '../js/utils.js';

test('fmtStars formats K/M with one decimal, drops trailing .0', () => {
  assert.equal(fmtStars(999), '999');
  assert.equal(fmtStars(1234), '1.2K');
  assert.equal(fmtStars(1000000), '1M');
  assert.equal(fmtStars(21000000), '21M');
  assert.equal(fmtStars(null), '—');
});

test('fmtNumber formats with vi-VN thousand separators', () => {
  assert.equal(fmtNumber(1234567), '1.234.567');
  assert.equal(fmtNumber(null), '—');
});

test('relTime: recent vs older', () => {
  const now = Date.now();
  assert.match(relTime(new Date(now - 30 * 60000).toISOString()), /phút/);
  assert.match(relTime(new Date(now - 3 * 3600000).toISOString()), /giờ/);
  assert.match(relTime(new Date(now - 2 * 86400000).toISOString()), /ngày/);
  assert.equal(relTime(null), '—');
});

test('healthScore returns 0-100 and is monotone for thriving repos', () => {
  const repo = {
    pushed_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    open_issues_count: 10,
    stargazers_count: 50000,
  };
  const languages = { JavaScript: 1000, 'Jupyter Notebook': 200 };
  const s = healthScore(repo, languages);
  assert.ok(s >= 0 && s <= 100, `score ${s} in range`);
  const stale = { ...repo, pushed_at: new Date(Date.now() - 400 * 86400000).toISOString(), updated_at: new Date(Date.now() - 400 * 86400000).toISOString(), stargazers_count: 50, open_issues_count: 100 };
  const s2 = healthScore(stale, {});
  assert.ok(s > s2, 'active repo scores better than stale');
});

test('healthLabel returns text/color pairs', () => {
  assert.equal(healthLabel(80).text.includes('mạnh'), true);
  assert.equal(healthLabel(50).text.includes('định') || healthLabel(50).text.includes('ổn'), true);
  assert.equal(healthLabel(null).text, '—');
});

test('langBarConfig sorts desc and computes pct', () => {
  const bars = langBarConfig({ JavaScript: 60, CSS: 20, HTML: 20 });
  assert.equal(bars[0].name, 'JavaScript');
  assert.equal(bars[0].pct, 60);
  assert.equal(bars.length, 3);
});

test('starsPerDay is positive for growing repos', () => {
  const created = new Date(Date.now() - 365 * 86400000).toISOString();
  const s = starsPerDay(created, 1000, null);
  assert.ok(s > 0);
  assert.equal(starsPerDay(null, 1000, null), 0);
});

test('formatLicense falls back gracefully', () => {
  assert.equal(formatLicense('MIT'), 'MIT');
  assert.equal(formatLicense(null), 'Không rõ');
});
