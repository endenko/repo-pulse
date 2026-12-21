// Pure helpers for RepoPulse — testable without a DOM.
export function fmtStars(n) {
  if (n == null) return '—';
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(n);
}

export function fmtNumber(n) {
  if (n == null) return '—';
  return Number(n).toLocaleString('vi-VN');
}

export function relTime(iso) {
  if (!iso) return '—';
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 0) return 'vừa xong';
  const d = Math.floor(diff / 86400000);
  const h = Math.floor(diff / 3600000);
  if (d === 0) return h < 1 ? 'vài phút trước' : h + ' giờ trước';
  if (d === 1) return 'hôm qua';
  if (d < 30) return d + ' ngày trước';
  if (d < 365) return Math.floor(d / 30) + ' tháng trước';
  return Math.floor(d / 365) + ' năm trước';
}

export function healthScore(repo, languages) {
  if (!repo) return null;
  let score = 0;
  const daysSincePush = (Date.now() - new Date(repo.pushed_at || repo.updated_at || 0).getTime()) / 86400000;
  const activity = daysSincePush < 7 ? 25 : daysSincePush < 30 ? 18 : daysSincePush < 90 ? 10 : 3;
  score += activity;
  const issueRatio = repo.open_issues_count > 0 ? repo.open_issues_count / Math.max(1, repo.stargazers_count) : 0;
  score += issueRatio > 0.08 ? 2 : issueRatio > 0.02 ? 10 : 14;
  const langCount = Object.keys(languages || {}).length;
  score += langCount <= 3 ? 10 : langCount <= 6 ? 14 : 18;
  const stars = repo.stargazers_count || 0;
  score += stars >= 100000 ? 25 : stars >= 10000 ? 20 : stars >= 1000 ? 15 : stars >= 100 ? 10 : 5;
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function healthLabel(score) {
  if (score == null) return { text: '—', color: '#8d87a8' };
  if (score >= 75) return { text: 'Rất mạnh 🔥', color: '#4ade80' };
  if (score >= 55) return { text: 'Khỏe mạnh 💪', color: '#22d3ee' };
  if (score >= 35) return { text: 'Ổn định 🙂', color: '#fbbf24' };
  return { text: 'Cần chú ý ⚠️', color: '#fb7185' };
}

export function langBarConfig(languages) {
  const total = Object.values(languages || {}).reduce((s, v) => s + v, 0);
  return Object.entries(languages || {})
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => ({ name, bytes, pct: total ? Math.round((bytes / total) * 100) : 0 }));
}

export function starsPerDay(createdAt, stars, updatedAt) {
  if (!createdAt || !stars) return 0;
  const days = Math.max(1, (Date.now() - new Date(createdAt).getTime()) / 86400000);
  return Math.round((stars / days) * 10) / 10;
}

export function formatLicense(spdx) {
  return spdx || 'Không rõ';
}
