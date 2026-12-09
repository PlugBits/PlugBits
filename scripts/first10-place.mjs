// 使い方: node scripts/first10-place.mjs top|bottom
// 最初の10社の申し込み欄の置き場を切り替える。
//   top    = 動画の後ろ + 値段・試用の表記を隠す(買うパネル 2 つ + meta description + og:description)
//   bottom = データの扱いの後ろ + 値段・試用の表記は元のまま
import fs from 'node:fs';
const mode = process.argv[2];
if (!['top', 'bottom'].includes(mode)) { console.error('usage: first10-place.mjs top|bottom'); process.exit(1); }
const file = new URL('../docs/kintone/kintone-skillshelf/index.html', import.meta.url);
let html = fs.readFileSync(file, 'utf8');
const m = html.match(/<!--F10-BEGIN-->[\s\S]*?<!--F10-END-->\n?/);
if (!m) { console.error('F10-BEGIN/END not found'); process.exit(1); }
const block = m[0];
html = html.replace(block, '');
const slot = mode === 'top' ? '<!--F10-SLOT-TOP-->' : '<!--F10-SLOT-BOTTOM-->';
if (html.split(slot).length !== 2) { console.error('slot marker must appear exactly once: ' + slot); process.exit(1); }
html = html.replace(slot, slot + '\n' + block.trimEnd());
// 買うパネル: top のとき隠す・bottom のとき戻す
html = html.replace(/<div class="buy-panel"( style="display:none" data-f10-hidden)?>/g,
  mode === 'top' ? '<div class="buy-panel" style="display:none" data-f10-hidden>' : '<div class="buy-panel">');
const D = 'name="description"', O = 'property="og:description"';
const base = '請求書を置くと、kintone に入ります。';
const tail = (full) => '人が「入れる」を押した時だけ、kintone に入ります。';
const price = '買い切り 税込 ¥7,200(kintone のドメインごと)。14 日間、無料で試せます。';
const descPrice = base + 'PDF や Excel を置いて、ボタンを 1 つ。AI が読んで、入れる内容を 1 枚にまとめます。' + tail() + price;
const descFree = base + 'PDF や Excel を置いて、ボタンを 1 つ。AI が読んで、入れる内容を 1 枚にまとめます。' + tail();
const ogPrice = base + tail() + price, ogFree = base + tail();
const meta = (attr, val) => `<meta ${attr} content="${val}">`;
for (const [attr, a, b] of [[D, descPrice, descFree], [O, ogPrice, ogFree]]) {
  const from = meta(attr, mode === 'top' ? a : b), to = meta(attr, mode === 'top' ? b : a);
  if (html.includes(from)) html = html.replace(from, to);
  else if (!html.includes(to)) { console.error('meta not found: ' + attr); process.exit(1); }
}
fs.writeFileSync(file, html);
console.log('first10 form placed:', mode);
