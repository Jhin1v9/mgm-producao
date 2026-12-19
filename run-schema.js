
const fs = require('fs');
const TOKEN = process.argv[2];
const REF = process.argv[3];

const sql = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/supabase-schema.sql','utf8');

// split por ';' protegendo blocos $$
const stmts = [];
let cur = '', inD = false;
for (let i = 0; i < sql.length; i++) {
  if (sql[i] === '$' && sql[i+1] === '$') { inD = !inD; cur += '$$'; i++; continue; }
  cur += sql[i];
  if (sql[i] === ';' && !inD) { const t = cur.trim(); if (t && t !== ';') stmts.push(t); cur=''; }
}
const last = cur.trim(); if (last) stmts.push(last);

(async () => {
  const results = [];
  for (const st of stmts) {
    try {
      const resp = await fetch('https://api.supabase.com/v1/projects/' + REF + '/database/query', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: st })
      });
      const txt = await resp.text();
      results.push({ ok: resp.ok, first: st.slice(0,55).replace(/\s+/g,' ').slice(0,55), status: resp.status, err: resp.ok ? '' : txt.slice(0,180) });
    } catch(e) {
      results.push({ ok:false, first: st.slice(0,55), err: e.message });
    }
  }
  fs.writeFileSync('C:/Users/Abner/Documents/mgm-producao/schema-results.json', JSON.stringify(results,null,2));
  const fails = results.filter(r=>!r.ok);
  console.log('total:', results.length, '| ok:', results.length - fails.length, '| falhas:', fails.length);
  fails.forEach(f=>console.log('FALHA['+f.status+']:', f.first, '->', (f.err||'').slice(0,120)));
})();
