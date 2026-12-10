#!/usr/bin/env node
// wherefrom — the install-moment check for MCP servers, as a command.
//   npx wherefrom check <name-or-url>   trust score, verdict, recent changes
//   npx wherefrom search <words>        find servers in the directory
// Data: https://api.getwherefrom.com (free, no key). Exit code for `check`:
// 0 = listed and not thin · 1 = thin trust or not listed (CI-friendly).
const API = process.env.WHEREFROM_API || 'https://api.getwherefrom.com';

function usage() {
  console.log(`wherefrom — check an MCP server before you install it

  npx wherefrom check <name-or-url>   trust score, verdict, change history
  npx wherefrom search <words>        search the directory

  Examples:
  npx wherefrom check modelcontextprotocol/fetch
  npx wherefrom check https://github.com/owner/repo`);
}

async function check(q) {
  const r = await fetch(`${API}/v1/check`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ query: q }),
  });
  const d = await r.json();
  if (!d.found) {
    console.log(`✗ ${q} — no listing found.`);
    console.log('  It is not in the Official MCP Registry. Be extra careful with');
    console.log('  servers that have no public listing at all.');
    process.exit(1);
  }
  const s = d.server;
  const mark = s.trust_tier === 'strong' ? '✓' : s.trust_tier === 'mixed' ? '~' : '✗';
  console.log(`${mark} ${s.title || s.name} (${s.name})`);
  console.log(`  Trust: ${s.trust_score}/100 — ${s.trust_tier}`);
  if (s.verdict) console.log(`  ${s.verdict}`);
  if (d.changes && d.changes.length) {
    console.log('  Recent changes:');
    for (const c of d.changes.slice(0, 5)) console.log(`   - ${String(c.changed_at).slice(0, 10)} ${c.field_summary}`);
  } else {
    console.log('  No manifest changes recorded.');
  }
  console.log(`  Full record: https://getwherefrom.com/server/${s.id}`);
  process.exit(s.trust_tier === 'thin' ? 1 : 0);
}

async function search(q) {
  const r = await fetch(`${API}/v1/servers?q=${encodeURIComponent(q)}&page_size=10&sort=trust`);
  const d = await r.json();
  if (!d.items || !d.items.length) { console.log(`No servers matched "${q}".`); return; }
  for (const s of d.items) {
    console.log(`${String(s.trust_score).padStart(3)} ${s.trust_tier.padEnd(6)} ${s.title || s.name} (${s.name})`);
  }
  console.log(`\n${d.total} listed. Full directory: https://getwherefrom.com/directory`);
}

const [cmd, ...rest] = process.argv.slice(2);
const arg = rest.join(' ').trim();
try {
  if (cmd === 'check' && arg) await check(arg);
  else if (cmd === 'search' && arg) await search(arg);
  else usage();
} catch (e) {
  console.error(`wherefrom: ${String((e && e.message) || e)}`);
  process.exit(2);
}
