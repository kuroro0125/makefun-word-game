// share-grid.js — the one job: turn a run result into a copyable emoji share grid.
const GLYPH = { good: '🟩', near: '🟨', miss: '⬛' };
const CHAR = { good: 'G', near: 'Y', miss: '.' };
export function shareText(result) {
  const r = result || {};
  const lines = [];
  lines.push(`WORDLOCK — ${r.title || r.mode || 'Run'}`);
  lines.push(`Score ${r.score || 0}${r.stars ? ` · ${'★'.repeat(r.stars)}${'☆'.repeat(Math.max(0, 3 - r.stars))}` : ''}${r.won === undefined ? '' : (r.won ? ' · CLEARED' : ' · LOCKED OUT')}`);
  for (const row of (r.tiles || [])) {
    const cells = Array.isArray(row) ? row : String(row).split('');
    lines.push(cells.map(c => GLYPH[c] || (CHAR[c] ? GLYPH[{ G: 'good', Y: 'near', '.': 'miss' }[c]] : '⬛')).join(''));
  }
  if (Array.isArray(r.lines)) for (const l of r.lines.slice(0, 2)) lines.push(l);
  lines.push('WORDLOCK — the locked letters never move');
  return lines.join('\n');
}
export function shareChars(result) {
  return (result && result.tiles || []).map(row => (Array.isArray(row) ? row : String(row).split('')).map(c => CHAR[c] || c).join('')).join('\n');
}
