---
format: skill-template/1
name: 請求書の登録
description: 届いた請求書の PDF か Excel を読み、同じ請求書番号がまだ無い事を確かめてから、1 件入れる案を出す。
what: 請求書を読んで、請求書アプリに 1 件入れます。二重に入れません。
kind: 書く
inputs:
  - { key: inv, name: 請求書ファイル, type: file, accept: "pdf,xlsx", required: true }
roles:
  - { id: app,   kind: app,   name: 請求書を入れるアプリ, note: "届いた請求書を 1 件ずつ記録するアプリ" }
  - { id: no,    kind: field, app: app, name: 請求書番号, type: text,   need: required, note: "請求書の番号(Invoice No. など)" }
  - { id: vend,  kind: field, app: app, name: 請求元,     type: text,   need: required, note: "請求してきた会社(仕入先・取引先)" }
  - { id: idate, kind: field, app: app, name: 請求日,     type: date,   need: optional, note: "請求書の日付" }
  - { id: due,   kind: field, app: app, name: 支払期限,   type: date,   need: optional, note: "支払いの期限。無ければ外す" }
  - { id: total, kind: field, app: app, name: 合計金額,   type: number, need: required, note: "請求書の合計(税込みの総額)" }
  - { id: lines, kind: table, app: app, name: 明細,       need: optional, note: "明細の表。無ければ外す" }
  - { id: item,  kind: field, app: app, in: lines, name: 品目, type: text,   need: optional, note: "明細の品名・品番" }
  - { id: qty,   kind: field, app: app, in: lines, name: 数量, type: number, need: optional, note: "明細の数量" }
  - { id: amt,   kind: field, app: app, in: lines, name: 金額, type: number, need: optional, note: "明細の金額" }
questions:
  - { id: tax,  ask: "合計は税込みの総額ですか", choices: ["税込みの総額", "税抜き"], default: "税込みの総額", note: "明細の合計と比べる時の見方が変わる" }
  - { id: dup,  ask: "同じ請求書番号は、何を見て重複とみなしますか", choices: ["番号だけで見る", "請求元も同じ時だけ"], default: "番号だけで見る", note: "「もう入っています」で止める条件が変わる" }
  - { id: cur,  ask: "金額の通貨", choices: ["円だけ", "外貨もある"], default: "円だけ", note: "金額を読む時の決まりが変わる" }
samples: []
---
# 請求書の登録

## 手順
1. 「請求書ファイル」から、【請求書番号】・【請求元】・【請求日】・【支払期限】・【合計金額】・【明細】(【品目】・【数量】・【金額】)を読む。明細は合計の行より上の行を全部読む。
2. 【請求書を入れるアプリ】に、同じ【請求書番号】のレコードがもうあるかを調べる(請求元は見ず、番号だけで見る)。あれば案を出さず、「もう入っています」とそのレコード(record: の形のリンク)を答えて終わる。
3. 明細を読んだ時は、明細の【金額】の合計と【合計金額】(税込みの総額)を道具で比べる。合わない時は、差を 1 行で書いた上で案を出す(税や送料の行が別にある事がある)。
4. 読めなかった欄は空のまま案に出す。作り替えない。金額は円として読む(¥・円・桁区切りは外して数だけにする)。
5. propose_changes で、【請求書を入れるアプリ】に入れる 1 件の案を出す。

決まり: 書けたとは言わない。入れるのは人が確認してから。金額は書類の数のまま(丸めない・通貨を変えない)。
