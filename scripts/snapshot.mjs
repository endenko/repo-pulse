#!/usr/bin/env node
/**
 * snapshot.mjs — build data/snapshot.json (offline fallback for RepoPulse).
 * Usage: node scripts/snapshot.mjs [owner/repo]
 */
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repo = process.argv[2] || 'tensorflow/tensorflow';

const url = `https://api.github.com/repos/${repo}`;
const res = await fetch(url, { headers: { 'User-Agent': 'repo-pulse-snapshot' } });
if (!res.ok) throw new Error(`repo fetch failed: ${res.status}`);
const d = await res.json();

const langRes = await fetch(`${url}/languages`, { headers: { 'User-Agent': 'repo-pulse-snapshot' } });
const langs = langRes.ok ? await langRes.json() : {};

const snapshot = {
  generatedAt: new Date().toISOString(),
  repo: d.full_name,
  query: d.full_name,
  data: {
    full_name: d.full_name,
    description: d.description || '',
    stargazers_count: d.stargazers_count ?? 0,
    forks_count: d.forks_count ?? 0,
    open_issues_count: d.open_issues_count ?? 0,
    language: d.language || null,
    license: d.license?.spdx_id || null,
    created_at: d.created_at,
    updated_at: d.updated_at,
    pushed_at: d.pushed_at,
    default_branch: d.default_branch,
    size: d.size,
    archived: d.archived,
    private: d.private,
    topics: d.topics || [],
  },
  languages: langs,
};

await writeFile(path.join(ROOT, 'data', 'snapshot.json'), JSON.stringify(snapshot, null, 2));
console.log(`[snapshot] wrote data/snapshot.json for ${repo} (${Object.keys(langs).length} languages)`);
