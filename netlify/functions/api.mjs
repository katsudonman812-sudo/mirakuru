// ミラクル集計 API（Netlify Functions + Netlify Blobs）
import { getStore } from '@netlify/blobs';

const RES_JA = { L: '負け', M: 'ミラクル', W: 'ミラクル無しで勝ち' };

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

const store = () => getStore({ name: 'miracle-shukei', consistency: 'strong' });

// 1件ずつ別々に保存する（同時に記録しても消し合わない）
async function readAll(s) {
  const { blobs } = await s.list({ prefix: 'r/' });
  const out = [];
  for (let i = 0; i < blobs.length; i += 50) {
    const part = await Promise.all(blobs.slice(i, i + 50).map(b => s.get(b.key, { type: 'json' }).catch(() => null)));
    out.push(...part.filter(Boolean));
  }
  return out;
}

const int = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

function clean(b) {
  if (!b || typeof b !== 'object') return null;
  const id = String(b.id || '');
  if (!/^[a-z0-9]{1,30}$/.test(id)) return null;
  if (!['L', 'M', 'W'].includes(b.res)) return null;
  if (!int(b.n, 0, 99)) return null;
  if (!Array.isArray(b.up) || b.up.length !== 3 || !b.up.every(v => int(v, 0, 3))) return null;
  const by = String(b.by || '').trim().slice(0, 20);
  return { id, res: b.res, n: b.n, up: b.up, by, ts: Date.now() };
}

const csvCell = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };

export default async (req) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api/, '');
  const PASSCODE = process.env.PASSCODE || '';
  try {
    if (path === '/info') return json({ passcode: !!PASSCODE });

    if (path === '/export.csv') {
      if (PASSCODE && url.searchParams.get('key') !== PASSCODE) return json({ error: '合言葉が違います' }, 401);
      const list = await readAll(store());
      const rows = [...list].sort((a, b) => b.ts - a.ts).map(r => {
        const d = new Date(r.ts + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
        return [d, r.by, RES_JA[r.res], r.n, r.up[0], r.up[1], r.up[2]].map(csvCell).join(',');
      });
      return new Response('﻿' + ['日時,記録者,結果,その前の連敗数,ミラクル率少しアップ,ミラクル率アップ,ミラクル率超アップ', ...rows].join('\n'), {
        headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="miracle-shukei.csv"', 'Cache-Control': 'no-store' }
      });
    }

    if (PASSCODE && req.headers.get('x-passcode') !== PASSCODE) return json({ error: '合言葉が違います' }, 401);

    if (path === '/records' && req.method === 'GET') {
      const list = await readAll(store());
      return json([...list].sort((a, b) => b.ts - a.ts));
    }
    if (path === '/records' && req.method === 'POST') {
      const rec = clean(await req.json().catch(() => null));
      if (!rec) return json({ error: '入力が正しくありません' }, 400);
      await store().setJSON('r/' + rec.id, rec, { onlyIfNew: true });
      return json(rec);
    }
    const m = path.match(/^\/records\/([a-z0-9]{1,30})$/);
    if (m && req.method === 'DELETE') {
      await store().delete('r/' + m[1]);
      return json({ ok: true });
    }
    return json({ error: 'not found' }, 404);
  } catch (e) {
    console.error(e);
    return json({ error: e.message || 'サーバーでエラーが起きました' }, 500);
  }
};

export const config = { path: '/api/*' };
