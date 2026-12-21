// RepoPulse — dynamic repo health dashboard (GitHub REST + offline snapshot)
import { fmtStars, fmtNumber as fmtNum, relTime, healthScore, healthLabel, langBarConfig, starsPerDay } from './utils.js';

(function () {
  'use strict';

  function escapeHtml(s) { return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }

  const $ = (id) => document.getElementById(id);
  const API = 'https://api.github.com';

  const QUICK = [
    'tensorflow/tensorflow',
    'facebook/react',
    'endenko/cute-games',
  ];

  const state = {
    repo: null,
    languages: null,
    data: null,
    live: false,
    mode: 'loading', // loading | live | snapshot
  };

  // ---------- loader (offline fallback) ----------
  async function loadSnapshot() {
    try {
      const r = await fetch('data/snapshot.json');
      if (!r.ok) return null;
      return await r.json();
    } catch { return null; }
  }

  async function fetchRepo(fullName) {
    const res = await fetch(`${API}/repos/${fullName}`, { headers: { 'User-Agent': 'repo-pulse' } });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const repo = await res.json();
    let languages = {};
    try {
      const lr = await fetch(`${API}/repos/${fullName}/languages`, { headers: { 'User-Agent': 'repo-pulse' } });
      if (lr.ok) languages = await lr.json();
    } catch { /* languages optional */ }
    return { repo, languages };
  }

  // ---------- health ring ----------
  function setRing(pct) {
    const ring = $('ringFg');
    const r = 58, c = 2 * Math.PI * r;
    ring.style.strokeDashoffset = String(c * (1 - Math.max(0, Math.min(1, pct))));
    $('ringText').textContent = Math.round(pct * 100) + '%';
  }

  // ---------- render ----------
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function render(view) {
    const { repo, languages } = view;
    if (!repo) return;
    const stars = repo.stargazers_count || 0;
    const forks = repo.forks_count || 0;
    const issues = repo.open_issues_count || 0;
    const license = repo.license?.spdx_id || '—';
    const created = repo.created_at ? new Date(repo.created_at).toLocaleDateString('vi-VN') : '—';

    $('repoName').textContent = repo.full_name;
    $('ghLink').href = 'https://github.com/' + repo.full_name;
    $('repoDesc').textContent = repo.description || '—';
    $('repoMeta').innerHTML = [
      `<span class="meta-chip">🍴 <b>${fmtNum(forks)}</b> fork</span>`,
      `<span class="meta-chip">🛡️ <b>${escapeHtml(license)}</b></span>`,
      `<span class="meta-chip">🧩 <b>${escapeHtml(repo.language || '—')}</b></span>`,
      `<span class="meta-chip">📅 Tạo <b>${created}</b></span>`,
      repo.private ? '<span class="meta-chip">🔒 Private</span>' : '<span class="meta-chip">🌐 Public</span>',
      repo.archived ? '<span class="meta-chip">⛔ Đã đóng</span>' : '',
    ].filter(Boolean).join('');

    $('cStars').textContent = fmtStars(stars);
    $('cStarsSub').textContent = `${fmtNum(stars)} tổng sao`;
    $('cForks').textContent = fmtStars(forks);
    $('cForksSub').textContent = `${fmtNum(forks)} fork`;
    $('cIssues').textContent = fmtNum(issues);
    $('cIssuesSub').textContent = issues === 0 ? 'không có issue mở' : `Còn ${fmtNum(issues)} open issue`;

    const score = healthScore(repo, languages || {});
    const { text, color } = healthLabel(score);
    $('cHealth').textContent = score != null ? score + '/100' : '—';
    $('cHealth').style.color = color;
    $('cHealthSub').textContent = text;

    // languages
    const bars = langBarConfig(languages || {});
    $('langBars').innerHTML = bars.slice(0, 8).map(b => `
      <div class="lang-bar">
        <span class="name" title="${escapeHtml(b.name)}">${escapeHtml(b.name)}</span>
        <span class="track"><span class="fill" style="width:${b.pct}%"></span></span>
        <span class="pct">${b.pct}%</span>
      </div>`).join('');
    $('langNote').textContent = bars.length ? `Top ${Math.min(8, bars.length)} ngôn ngữ · tổng ${bars.length} ngôn ngữ` : 'Không có dữ liệu ngôn ngữ';

    // kv
    $('kvList').innerHTML = [
      ['Branch mặc định', escapeHtml(repo.default_branch || '—')],
      ['Pushed', relTime(repo.pushed_at)],
      ['Cập nhật', relTime(repo.updated_at)],
      ['Chủ repo', '@' + escapeHtml(repo.full_name.split('/')[0] || '—')],
      ['Dung lượng (KB)', fmtNum(repo.size ? Math.round(repo.size / 1024) : 0)],
    ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

    // topics
    $('topics').innerHTML = (repo.topics || []).map(t => `<span class="topic">#${escapeHtml(t)}</span>`).join('') || '<span class="meta-chip">—</span>';

    // activity ring: recency-based pct
    const daysSince = (Date.now() - new Date(repo.pushed_at || repo.updated_at || 0).getTime()) / 86400000;
    const pct = Math.max(0.02, 1 - daysSince / 365);
    setRing(pct);
    $('activityInfo').innerHTML = `
      <div class="line"><span class="dot" style="background:#4dd8ff"></span><span>Hoạt động: <b>${relTime(repo.pushed_at)}</b></span></div>
      <div class="line"><span class="dot" style="background:#ffb35a"></span><span>⭐ Tỷ lệ sao/ngày: <b>${starsPerDay(repo.created_at, stars, null)}</b></span></div>
      <div class="line"><span class="dot" style="background:#4ade80"></span><span>Tỷ lệ issue/sao: <b>${(issues / Math.max(1, stars) * 100).toFixed(2)}%</b></span></div>
    `;

    $('repoHead').hidden = false;
    $('cards').hidden = false;
    $('modeChip').textContent = state.live ? 'LIVE' : 'OFFLINE';
    $('modeChip').style.color = state.live ? '#062231' : 'var(--muted)';
    $('modeChip').style.background = state.live ? 'linear-gradient(135deg,#4dd8ff,#7ce3ff)' : 'var(--card)';
  }

  // ---------- flow ----------
  async function load(fullName) {
    const clean = (fullName || '').trim().replace(/\s+/g, '');
    if (!/^[\w.-]+\/[\w.-]+$/.test(clean)) {
      toast('Tên repo không hợp lệ — vd: owner/repo');
      return;
    }
    $('loadBtn').disabled = true;
    $('loadBtn').textContent = 'Đang tải…';
    $('repoHead').hidden = true; $('cards').hidden = true;
    document.body.classList.add('loading');
    let ok = false;
    try {
      const { repo, languages } = await fetchRepo(clean);
      state.data = { repo, languages };
      state.live = true;
      ok = true;
    } catch (e) {
      // offline fallback
      const snap = await loadSnapshot();
      if (snap && snap.repo === clean) {
        state.data = { repo: snap.data, languages: snap.languages };
        state.live = false;
        ok = true;
        toast('⚠ Offline — dùng snapshot đã nhúng');
      } else {
        toast('⚠ Không tải được repo: ' + clean + ' (offline fallback không khớp)');
      }
    }
    document.body.classList.remove('loading');
    $('loadBtn').disabled = false;
    $('loadBtn').textContent = 'Xem';
    if (ok && state.data) render(state.data);
    else document.body.classList.remove('loading');
  }

  // ---------- init ----------
  function renderChips() {
    const bar = $('quickChips');
    bar.innerHTML = '';
    for (const repo of QUICK) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.textContent = repo;
      b.addEventListener('click', () => { $('repoInput').value = repo; load(repo); });
      bar.appendChild(b);
    }
  }

  function init() {
    renderChips();
    $('loadBtn').addEventListener('click', () => load($('repoInput').value));
    $('repoInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') load($('repoInput').value); });
    // auto-load default
    const snap = null;
    load('tensorflow/tensorflow');
  }

  init();
})();
