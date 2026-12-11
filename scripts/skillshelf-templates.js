/* AI Skill Shelf の「ひな型の棚」ページを templates.json から作る(2026-12-11)。
 * 1 本足す = docs/kintone/kintone-skillshelf/templates/templates.json に 1 件 + files/ に .md(と見本)を置く。
 * build.js が docs/ を写す前に呼ぶ。単独でも: node scripts/skillshelf-templates.js
 * カードは HTML に全部書き出す(JS が動かない時は全部見える)。絞り込みは下の小さな JS が data-* を見て隠すだけ。 */
const fs = require('fs');
const path = require('path');

const DIR_REL = 'docs/kintone/kintone-skillshelf/templates';
const URL = 'https://plugbits.app/kintone/kintone-skillshelf/templates/';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const md = (d) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? `${+m[2]}/${+m[3]}` : ''; };

function check(data, dir) {
  const bad = [];
  const axes = (data.tagAxes || []).map((a) => a.key);
  const ids = new Set();
  for (const t of data.templates || []) {
    if (!t.id || ids.has(t.id)) bad.push(`id が無いか重なっています: ${t.id}`); ids.add(t.id);
    for (const k of ['name', 'added', 'job', 'file', 'fileName']) if (!t[k]) bad.push(`${t.id}: ${k} がありません`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(t.added || '')) bad.push(`${t.id}: added は YYYY-MM-DD`);
    for (const a of axes) if (!t.tags || !t.tags[a]) bad.push(`${t.id}: タグ ${a} がありません`);
    for (const f of [t.file, ...(t.samples || []).map((s) => s.file)]) if (f && !fs.existsSync(path.join(dir, f))) bad.push(`${t.id}: ファイルがありません ${f}`);
  }
  if (bad.length) throw new Error('templates.json: ' + bad.join(' / '));
}

function order(list, easy) {
  // 新しい順。同じ日なら、書類だけで試せる物が先。そのあとは JSON の順
  return list.map((t, i) => ({ t, i })).sort((a, b) => b.t.added.localeCompare(a.t.added) || ((a.t.tags.need === easy ? 0 : 1) - (b.t.tags.need === easy ? 0 : 1)) || a.i - b.i).map((x) => x.t);
}

function render(data) {
  const easy = data.easyTag || '';
  const list = order(data.templates || [], easy);
  const axes = data.tagAxes || [];
  const counts = (key) => { const m = new Map(); for (const t of list) m.set(t.tags[key], (m.get(t.tags[key]) || 0) + 1); return [...m]; };
  const first = list.find((t) => t.tags.need === easy);
  const card = (t) => {
    const attrs = axes.map((a) => ` data-${a.key}="${esc(t.tags[a.key])}"`).join('');
    const tag = (a) => { const v = t.tags[a.key]; const cls = a.key === 'work' ? 'work' : v === easy ? 'easy' : (a.key === 'action' && v === '入れる') ? 'write' : ''; return `<span class="tag${cls ? ' ' + cls : ''}">${esc(v)}</span>`; };
    const samples = (t.samples || []).map((s) => `<a class="lk" href="${esc(s.file)}" download="${esc(s.name)}">${esc(s.name)}</a>`).join('');
    return `<article class="card${t.tags.need === easy ? ' hl' : ''}" id="${esc(t.id)}"${attrs}>
<div class="tags">${axes.map(tag).join('')}</div>
<h3>${esc(t.name)}</h3>
<p>${esc(t.job)}</p>
<div class="need"><span class="nl">要る物</span><ul>${(t.needs || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
${samples ? `<div class="samples"><span class="nl">見本の書類</span>${samples}</div>` : ''}
<div class="foot"><a class="btn" href="${esc(t.file)}" download="${esc(t.fileName)}">ダウンロード(.md)</a><span class="date">${md(t.added)} に足した</span></div>
</article>`;
  };
  const facets = axes.map((a) => `<fieldset><legend>${esc(a.label)}</legend>${counts(a.key).map(([v, n]) => `<label><span><input type="checkbox" name="${esc(a.key)}" value="${esc(v)}"> ${esc(v)}</span><span class="n">${n}</span></label>`).join('')}</fieldset>`).join('');
  const names = list.map((t) => t.name).join('・');
  const desc = `AI Skill Shelf に入れて使う、kintone の仕事のひな型です。${names}。ダウンロードして、スキルの一覧の「ひな型を入れる」に入れます。`;
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ひな型の棚 | AI Skill Shelf for kintone | PlugBits</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${URL}">
<meta property="og:type" content="website">
<meta property="og:title" content="ひな型の棚 | AI Skill Shelf for kintone">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="https://plugbits.app/kintone/og-kintone.png">
<meta property="og:url" content="${URL}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<!-- Cloudflare Web Analytics --><script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "86511d1154774394986239de33d21882"}'></script><!-- End Cloudflare Web Analytics -->
<link rel="icon" href="/favicon.ico" sizes="any">
<style>
:root{--bg:#f6f8fb;--panel:#fff;--line:#e4e9f0;--text:#101828;--muted:#5c6b84;--accent:#2f6fed;--soft:#eaf1ff;--max:1160px}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text);font-family:"Inter","Noto Sans JP",system-ui,-apple-system,"Hiragino Sans",Meiryo,sans-serif;line-height:1.7;-webkit-font-smoothing:antialiased}
a{color:var(--accent)}
.wrap{width:min(calc(100% - 32px),var(--max));margin:0 auto}
.nav{display:flex;justify-content:space-between;align-items:center;height:60px;font-size:14px}
.brand{font-weight:700;color:var(--text);text-decoration:none}.brand small{color:var(--muted);font-weight:600;margin-left:4px}
.nav a.to{color:var(--muted);text-decoration:none}
.crumb{font-size:13px;color:var(--muted);margin:0}.crumb a{color:var(--muted)}
h1{font-size:clamp(28px,3.6vw,42px);letter-spacing:-.02em;font-weight:800;margin:14px 0 8px;line-height:1.25}
.lead{font-size:16px;color:#344054;margin:0 0 16px;max-width:720px}
.howrow{display:grid;grid-template-columns:1fr 1.25fr;gap:20px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px 18px;margin:0 0 22px}
.howrow p{margin:0;font-size:15px}.howrow b{color:var(--accent)}
.howrow img{width:100%;height:auto;display:block;border-radius:10px;border:1px solid var(--line)}
.side{display:grid;grid-template-columns:230px 1fr;gap:20px;align-items:start}
.facets{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:14px;font-size:14px;position:sticky;top:12px}
.facets summary{display:none}
.facets fieldset{border:0;margin:0 0 12px;padding:0}.facets legend{font-size:12px;color:var(--muted);font-weight:700;padding:0;margin:0 0 4px}
.facets label{display:flex;justify-content:space-between;align-items:center;padding:4px 0;color:#344054;cursor:pointer}
.facets .n{color:var(--muted);font-size:12px}
.clear{border:0;background:none;color:var(--accent);font:inherit;font-size:13px;padding:0;cursor:pointer}
.first{font-size:14px;background:#ecf8ef;border:1px solid #cdebd5;color:#1e5b2c;border-radius:12px;padding:9px 14px;margin:0 0 12px}
.first a{color:#1e5b2c}
.count{font-size:13px;color:var(--muted);margin:0 0 10px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:8px}
.card[hidden]{display:none}
.card.hl{border-color:#9fd3ad;box-shadow:0 0 0 3px #ecf8ef}
.tags{display:flex;gap:6px;flex-wrap:wrap}
.tag{font-size:12px;font-weight:600;border-radius:6px;padding:1px 8px;background:#f1f4f9;color:#475467;border:1px solid var(--line)}
.tag.work{background:var(--soft);color:#1d4fc4;border-color:#d4e2ff}.tag.write{background:#fff4e5;color:#8a5a00;border-color:#f3dcae}.tag.easy{background:#ecf8ef;color:#1e5b2c;border-color:#cdebd5}
.card h3{font-size:18px;margin:2px 0 0;letter-spacing:-.01em;line-height:1.4}.card p{margin:0;font-size:14px;color:#475467}
.nl{display:block;font-size:12px;color:var(--muted)}
.need ul{margin:0;padding:0;list-style:none;font-size:13px;color:#344054}.need li:before{content:"・";color:var(--muted)}
.samples{font-size:13px;display:flex;flex-direction:column}
.lk{font-size:13px}
.foot{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:auto;padding-top:6px;flex-wrap:wrap}
.btn{display:inline-flex;align-items:center;height:38px;padding:0 16px;border-radius:999px;font-weight:700;font-size:14px;background:var(--accent);color:#fff;text-decoration:none}
.date{font-size:12px;color:var(--muted)}
.none{background:var(--panel);border:1px dashed var(--line);border-radius:14px;padding:20px;font-size:14px;color:#475467}
.cta{margin:36px 0 18px;padding:18px 20px;border-radius:16px;background:var(--accent);color:#fff;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}.cta p{margin:0}.cta .btn{background:#fff;color:var(--accent)}
footer{font-size:12px;color:var(--muted);padding:0 0 32px}
@media(max-width:960px){.grid{grid-template-columns:repeat(2,1fr)}.side{grid-template-columns:1fr}.facets{position:static}}
@media(max-width:640px){.grid{grid-template-columns:1fr}.howrow{grid-template-columns:1fr}
.facets{padding:0;border-radius:999px;display:inline-block;background:#fff}.facets[open]{border-radius:14px;display:block;padding:0 14px 6px}
.facets summary{display:block;list-style:none;cursor:pointer;padding:7px 16px;font-size:14px}.facets summary::-webkit-details-marker{display:none}.facets[open] summary{padding:10px 0}}
</style>
</head>
<body>
<div class="wrap">
<header class="nav"><a class="brand" href="../">AI Skill Shelf <small>for kintone</small></a><a class="to" href="../">製品ページ</a></header>
<p class="crumb"><a href="../">AI Skill Shelf</a> › ひな型の棚</p>
<h1>ひな型の棚</h1>
<p class="lead">kintone の決まった仕事を、ひな型にしました。ダウンロードして入れると、あなたの kintone のアプリと欄に合わせて入ります。</p>
<div class="howrow"><p>使い方は 1 つです。ダウンロードした .md を、スキルの一覧の <b>「ひな型を入れる」</b> に入れます。</p><img src="drop.png" width="1366" height="262" alt="スキルの一覧の「ひな型を入れる」の画面。ひな型のファイルを置く枠がある"></div>
<div class="side">
<details class="facets" id="facets" open><summary>絞り込み ▾</summary><form id="ff">${facets}<button type="button" class="clear" id="clear" hidden>絞り込みを外す</button></form></details>
<div>
${first ? `<p class="first">はじめての方は「<a href="#${esc(first.id)}">${esc(first.name)}</a>」から。アプリが無くても、見本の書類だけで試せます。</p>` : ''}
<p class="count" id="count">${list.length} 本・新しい順</p>
<p class="none" id="none" hidden>当てはまるひな型がありません。絞り込みを外してください。</p>
<div class="grid" id="grid">
${list.map(card).join('\n')}
</div>
</div>
</div>
<div class="cta"><p>まだ AI Skill Shelf をお持ちでない方へ。最初の 10 社を募集しています。</p><a class="btn" href="../#first10">申し込む</a></div>
<footer>ひな型は無料です。使うには AI Skill Shelf が要ります。入れ方は<a href="../start/">はじめての入れ方</a>へ。</footer>
</div>
<script>
(function(){
  var axes=${JSON.stringify(axes.map((a) => a.key))};
  var form=document.getElementById('ff'),cards=[].slice.call(document.querySelectorAll('#grid .card'));
  var count=document.getElementById('count'),none=document.getElementById('none'),clear=document.getElementById('clear'),fac=document.getElementById('facets');
  if(window.matchMedia&&matchMedia('(max-width:640px)').matches)fac.removeAttribute('open');
  function picked(){var o={};axes.forEach(function(k){o[k]=[].slice.call(form.querySelectorAll('input[name="'+k+'"]:checked')).map(function(i){return i.value;});});return o;}
  function apply(push){
    var p=picked(),n=0,all=[];
    axes.forEach(function(k){all=all.concat(p[k]);});
    cards.forEach(function(c){var ok=axes.every(function(k){return !p[k].length||p[k].indexOf(c.getAttribute('data-'+k))>=0;});c.hidden=!ok;if(ok)n++;});
    count.textContent=n+' 本'+(all.length?'(絞り込み中)':'')+'・新しい順';
    none.hidden=n>0;clear.hidden=!all.length;
    if(push&&history.replaceState){var u=new URL(location.href);if(all.length)u.searchParams.set('tag',all.join(','));else u.searchParams.delete('tag');history.replaceState(null,'',u.pathname+u.search+u.hash);}
  }
  var q=new URLSearchParams(location.search).get('tag');
  if(q){var want=q.split(',');[].forEach.call(form.querySelectorAll('input[type=checkbox]'),function(i){if(want.indexOf(i.value)>=0)i.checked=true;});}
  form.addEventListener('change',function(){apply(true);});
  clear.addEventListener('click',function(){[].forEach.call(form.querySelectorAll('input:checked'),function(i){i.checked=false;});apply(true);});
  apply(false);
})();
</script>
</body>
</html>
`;
}

function build(root) {
  const dir = path.join(root, DIR_REL);
  const jsonPath = path.join(dir, 'templates.json');
  if (!fs.existsSync(jsonPath)) return false;
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  check(data, dir);
  fs.writeFileSync(path.join(dir, 'index.html'), render(data));
  return true;
}

module.exports = { build, render };
if (require.main === module) { build(path.join(__dirname, '..')); console.log('ひな型の棚: ' + path.join(DIR_REL, 'index.html')); }
