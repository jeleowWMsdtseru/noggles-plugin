#!/usr/bin/env node
// Brings a browser game to its maker's page on Noggles, for them to look at and send in. For coding agents, and for people who like a terminal.
// Node 18 or newer, nothing to install. What it does and what it may not do: https://www.noggles.online/agents.md
//
//   node publish.mjs connect [claude-code|codex|cursor|gemini-cli|copilot|windsurf]    gives a link; the maker opens it and presses Allow
//   node publish.mjs upload <folder> [--game game.json] [--cover cover.png] [--for my-game]    sends the built game, says what the scan found, and gives a link
//   node publish.mjs words <upload> --game game.json [--cover cover.png]    only the words and the cover again
//   node publish.mjs status       the maker's games, what Noggles said about them, and what waits for the maker
//   node publish.mjs disconnect
//
// It can't send a game in: the maker does that. The key is kept in your home folder (~/.config/noggles), never in the project, and opens only this.
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SITE = (process.env.NOGGLES_SITE ?? 'https://www.noggles.online').replace(/\/$/, ''), API = `${SITE}/api/publish/agent`, HOME = process.env.NOGGLES_HOME ?? path.join(os.homedir(), '.config', 'noggles'), FILE = path.join(HOME, 'agent.json');
const say = (s = '') => console.log(s), sleep = (ms) => new Promise((r) => { setTimeout(r, ms); }); class Stop extends Error {}
// Words from elsewhere (the site, file names) on one line and without hidden signs: whoever reads this may be an agent, and must not take them for ours
const line = (s) => String(s).replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]+/gu, ' ').slice(0, 500), clean = (v) => (typeof v === 'string' ? line(v) : Array.isArray(v) ? v.map(clean) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)])) : v);
const ours = (u) => { if (typeof u !== 'string' || !u.startsWith(`${SITE}/publish#`)) throw new Stop('The site answered with an address that isn’t its own. Stop, and tell the person you work for.'); return u; };
const all = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return {}; } }, kept = () => all()[SITE] ?? {};   // (a key belongs to one site, and is never sent to another)
function keep(o) { fs.mkdirSync(HOME, { recursive: true, mode: 0o700 }); fs.writeFileSync(FILE, JSON.stringify({ ...all(), [SITE]: o }, null, 1), { mode: 0o600 }); fs.chmodSync(FILE, 0o600); }

async function call(act, { json, file, key = kept().token } = {}) {
  for (let tries = 0; ; tries++) {
    let r, a; try {
      r = await fetch(API + act, { method: file ? 'PUT' : json ? 'POST' : 'GET', redirect: 'error', headers: { ...(key && { authorization: `Bearer ${key}` }), ...((file || json) && { 'content-type': file ? 'application/octet-stream' : 'application/json' }) }, body: file ?? (json && JSON.stringify(json)) }); a = clean(await r.json());
    } catch { r = null; }
    if (r && r.status < 500) { if (r.ok) return { ...a, status: r.status }; if (r.status === 401) throw new Stop('Not connected, or not any more. Run: node publish.mjs connect'); throw Object.assign(new Stop(`${a.field ? `${a.field}: ` : ''}${a.error ?? 'Something went wrong.'}`), { status: r.status }); }
    if (r?.status === 503 || tries === 3 || act === '/upload') throw new Stop(a?.error ?? `No answer from ${SITE}. Try again in a minute.`); await sleep(1000 * 2 ** tries);
  }
}

// ---- connecting: only this computer knows the secret, so the link is worth nothing to anybody else
async function connect(name) {
  let { asked } = kept(); if (kept().token) { const me = await call('/me').catch(() => null); if (me) return say(`Connected already, as ${me.agent}.`); keep({}); asked = null; }
  if (!asked || asked.until < Date.now() + 30e3) {
    const verifier = randomBytes(32).toString('base64url'), r = await call('/start', { key: null, json: { challenge: createHash('sha256').update(verifier).digest('base64url'), method: 'S256', name } }); asked = { request: r.request, verifier, check: r.check, open: ours(r.open), until: Date.now() + r.expires_in * 1000 }; keep({ asked });
  }
  say(`Ask the person you work for to open this link and press Allow:\n\n  ${asked.open}\n\nThe page shows the code ${asked.check}. It has to be the same.\nWaiting…`);
  for (const end = Date.now() + 90e3; Date.now() < end;) {
    let r; try { r = await call('/finish', { key: null, json: { request: asked.request, verifier: asked.verifier } }); } catch (e) { if (e.status === 410) keep({}); throw e; }
    if (r.token) { keep({ token: r.token }); return say(`Connected, as ${r.agent}, to the maker account ${r.account}. If that isn’t the person you work for: node publish.mjs disconnect. Next: node publish.mjs upload <folder>`); } await sleep(3000);
  }
  say('Nobody has pressed Allow yet. Once they have, run the same command again: the link stays good for ten minutes.'); process.exitCode = 2;
}

// ---- the files. Hidden ones, and links that lead out of the folder, are never sent
const LEAVE = /^(\.|node_modules$|__MACOSX$|Thumbs\.db$|desktop\.ini$|(?:LICEN[CS]E|COPYING|NOTICE|CHANGELOG|README|README\.md)$)/i;
function walk(root) {
  const out = [], left = []; (function go(dir) { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const at = path.join(dir, e.name), rel = path.relative(root, at).split(path.sep).join('/'); if (LEAVE.test(e.name) || e.isSymbolicLink()) left.push(rel); else if (e.isDirectory()) go(at); else if (e.isFile()) out.push({ path: rel, size: fs.statSync(at).size, at }); } }(root)); return { out, left };
}
const PICTURE = /^(?:\x89PNG\r\n|\xff\xd8\xff|RIFF[^]{4}WEBP)/;
// Names of files that mostly hold something private. A game that needs one all the same: --anyway
const PRIVATE = /(?:^|[/._-])(?:credentials?|secrets?|service-?accounts?|passwords?|private-?keys?|api-?keys?|tokens?)(?:[._-][^/]*)?\.(?:json|txt|ya?ml|ini|cfg|conf|csv|toml|xml)$|\.(?:pem|key|p12|pfx|map)$/i;
const TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
function words(o) {
  if (!o.game) return null; for (const f of [o.game, o.cover]) if (f && fs.lstatSync(f, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Stop(`${line(f)} is a link to another file. Give the file itself.`); let manifest; try { manifest = JSON.parse(fs.readFileSync(o.game, 'utf8')); } catch { throw new Stop(`${o.game} couldn’t be read as JSON.`); }
  const type = o.cover && TYPES[path.extname(o.cover).toLowerCase()]; if (o.cover && !type) throw new Stop('The cover has to be a PNG, JPG or WebP.'); if (o.cover && !fs.existsSync(o.cover)) throw new Stop(`There is no ${o.cover}.`); if (o.cover && !PICTURE.test(fs.readFileSync(o.cover).subarray(0, 12).toString('latin1'))) throw new Stop(`${line(o.cover)} isn’t a picture inside.`); return { manifest, ...(o.cover && { cover: `data:${type};base64,${fs.readFileSync(o.cover).toString('base64')}` }) };
}
const HEADS = { block: 'Can’t be in the store. Change it, then upload again', look: 'A person will look at this. Tell the maker why it is there', note: 'Good to know' };
function scan(s) { for (const [k, head] of Object.entries(HEADS)) { const l = s.findings.filter((f) => f.severity === k); if (l.length) say(`\n${head}:`); for (const f of l) say(`  - ${f.title} (${f.places[0].path}${f.places[0].line ? `:${f.places[0].line}` : ''}${f.n > 1 ? `, ${f.n} times` : ''})${f.todo ? `\n    ${f.todo}` : ''}`); } }
async function describe(id, w) { const r = await call('/draft', { json: { upload: id, ...w } }); say(`\nReady for the maker. Give them this link:\n\n  ${ours(r.open)}\n\nThey look at the game${r.cover ? '' : ', add a cover'}, answer what is in it and send it in. Don’t answer those questions for them.${r.left_out.length ? `\nLeft out, because only they may say it: ${r.left_out.join(', ')}.` : ''}`); }
async function send(folder, o) {
  if (!folder || !fs.existsSync(folder) || !fs.statSync(folder).isDirectory()) throw new Stop('Say which folder has the built game in it, with index.html at the top.'); const w = words(o), { out, left } = walk(path.resolve(folder));   // (a mistake in the words costs no upload)
  if (!out.some((f) => f.path === 'index.html')) throw new Stop(`There is no index.html at the top of ${folder}. Send the folder that your build made, such as dist.`); if (out.some((f) => f.path === 'package.json')) throw new Stop('That is the project, not the built game. Send the folder that your build made, such as dist.');
  if (left.length) say(`Not sent: ${left.slice(0, 5).map(line).join(', ')}${left.length > 5 ? ` and ${left.length - 5} more` : ''}.`);
  const odd = out.filter((f) => PRIVATE.test(f.path)).map((f) => line(f.path)); if (odd.length && !o.anyway) throw new Stop(`Nothing was sent. By their names these may hold something private, or show your source: ${odd.slice(0, 10).join(', ')}. Players can read every file of a game. Take them out, or if the game needs them and they are safe, add --anyway.`);
  say(`Files: ${out.slice(0, 30).map((f) => line(f.path)).join(', ')}${out.length > 30 ? ` and ${out.length - 30} more` : ''}.`);
  const listing = o.for ? (await call('/me')).games.find((g) => g.slug === o.for || g.id === o.for)?.id : undefined; if (o.for && !listing) throw new Stop(`The maker has no game ${o.for}. See: node publish.mjs status`);
  const u = await call('/upload', { json: { files: out.map(({ path: p, size }) => ({ path: p, size })), ...(listing && { listing }) } }); let next = 0; say(`Sending ${out.length} files…`);
  const work = async () => { while (next < out.length) { const f = out[next++]; await call(`/upload/${u.id}/file?path=${encodeURIComponent(f.path)}`, { file: fs.readFileSync(f.at) }); } }; await Promise.all([work(), work(), work()]);
  const s = await call(`/upload/${u.id}/seal`, { json: {} }); say(`Sent and scanned. Upload: ${u.id}`); scan(s); if (s.blocks) { process.exitCode = 1; return say('\nThis build can’t go in. Nothing was shown to the maker.'); }
  if (w) return describe(u.id, w).catch((e) => { throw new Stop(`The files are there, but not the words. ${e.message}\nCorrect the file, then: node publish.mjs words ${u.id} --game ${o.game}${o.cover ? ` --cover ${o.cover}` : ''}`); });
  say(`\nNow the words: node publish.mjs words ${u.id} --game game.json --cover cover.png`);
}
async function status() {
  const me = await call('/me'), day = (t) => new Date(t * 1000).toISOString().slice(0, 10); say(`Connected as ${me.agent}.`); say(me.games.length ? '\nGames:' : '\nNo games sent in yet.'); for (const g of me.games) say(`  - ${g.name} (${g.slug}), version ${g.version}: ${g.status}${g.live && g.live !== g.version ? `; version ${g.live} is in the store` : ''}${g.note ? `. Noggles said: ${g.note}` : ''}`);
  if (me.drafts.length) say('\nWaiting for the maker:'); for (const d of me.drafts) say(`  - ${d.name ?? 'without words yet'}, kept until ${day(d.until)}: ${d.open}`);
}
const [act, ...rest] = process.argv.slice(2), o = {}, plain = []; for (let i = 0; i < rest.length; i++) { const k = /^--(game|cover|for)$/.exec(rest[i])?.[1]; if (k) o[k] = rest[++i]; else if (rest[i] === '--anyway') o.anyway = true; else plain.push(rest[i]); }
try {
  if (act === 'connect') await connect(plain[0]); else if (act === 'upload') await send(plain[0], o); else if (act === 'words' && plain[0] && o.game) await describe(plain[0], words(o)); else if (act === 'status') await status();
  else if (act === 'disconnect') { await call('/end', { json: {} }).catch((e) => { if (!/^Not connected/.test(e.message)) throw e; }); keep({}); say('Disconnected.'); } else { say('Use: connect, upload <folder>, words <upload>, status or disconnect. The comment at the top of this file explains each.'); process.exitCode = 1; }
} catch (e) { if (!(e instanceof Stop)) throw e; console.error(e.message); process.exitCode = 1; }
