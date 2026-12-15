---
slug: kintone-zaico
title: kintoneとzaicoをつなぐ。公式の連携を試して分かった事と、APIが要る場面
description: クラウド在庫管理のzaicoとkintoneをつなぐ2つの道を、実際に試して書きます。公式の連携で出来る事・出来ない事(反映の速さ、CSVでは動かない事)と、APIで自分でつなぐ時の最小のコード、途中で止まった時の備えまで。
date: 2026-12-15
theme: B
keyword: kintone zaico 連携
product: none
approved: true
reviewed: true
---

「棚ごとの在庫を、kintone だけで持つのが苦しい。在庫は zaico のような専用のサービスに任せたい。」

「でも、kintone と zaico はどうつなぐのか。公式の連携でどこまで出来て、どこから自分で作るのか。」

この記事は、この問いに答えます。kintone を使っている会社の担当の方に向けて書いています。zaico を知らない方も読めるように、紹介から書きます。

先に答えです。

- 日本版の kintone なら、先に zaico の公式の連携を試す。画面で 1 件ずつ足す・直す・消す範囲は、コードを書かずにつながります。
- CSV の読み込みや、ボタンで裏から数を動かす仕組みは、公式の連携では zaico に届きません。そこは API で自分でつなぎます。
- どちらの道でも、在庫そのものは zaico に任せ、品目のマスタは kintone に置く、という分け方は同じです。

私の現場(板金部品の工場)は米国版の kintone なので、API でつないで在庫を回しています。

kintone だけで足りるかどうかを先に見分けたい方は、[kintoneで在庫管理アプリを作る前に](/blog/kintone-inventory-app/) の「3 つの問い」から読んでください。

## この記事の使い方

- zaico を知らない方: 「zaico とは」から順に読む。
- つなぎ方を決めたい方: 「kintone とつなぐ道は 2 つ」と「役割の分け方」だけ読む。
- コードを書く方: 「API の最小の形」から下を読む。

## zaico とは

zaico は、スマホで使えるクラウドの在庫管理のサービスです。

- スマホで QR コードやバーコードを読んで、入庫と出庫を記録できる
- 品物ごとに、数・保管場所・写真を持てる
- 棚卸しを、何人かで分けて進められる
- 発注点を決めて、減った物を一覧で見られる
- API があり、ほかの仕組みとつなげられる

在庫の事だけを、手軽に、しっかり持てる。API でほかの仕組みともつなげられる。良いサービスだと思います。

無料のプランと、30 日間の無料お試しがあります。料金は [公式のページ](https://www.zaico.co.jp/plans/) で確かめてください。

## kintone とつなぐ道は 2 つ

![kintone と zaico をつなぐ 2 つの道。公式の連携と、API で自分でつなぐ道](/assets/blog/img/kintone-zaico-fig1.png "つなぐ道は、公式の連携と API の 2 つです")

### 道 1: zaico の公式の連携

zaico には、公式の kintone 連携があります([外部サービス連携のページ](https://www.zaico.co.jp/features/system_linkage/))。

- kintone と zaico の間で、在庫データを同期する機能です。
- 使えるプランは、ベーシック以上です。

設定の手順は、公式のヘルプにあります。

- [初期設定: zaico → kintone の同期](https://support.zaico.co.jp/hc/ja/articles/23604769656985)
- [初期設定: kintone → zaico の同期](https://support.zaico.co.jp/hc/ja/articles/27514822875033)
- [kintone よくあるお問い合わせ(FAQ)](https://support.zaico.co.jp/hc/ja/articles/23720260144665)

私の現場では、この連携を使っていません。

私の現場の kintone は、米国版(kintone.com)です。公式の連携が使えるのは日本版(cybozu.com)のドメインで、kintone.com では設定できませんでした(2026 年 12 月に試しました)。

日本版の kintone では、設定できました。試して分かった事を書きます。

**設定の順番**

- 先に「zaico → kintone」の同期を設定します。「kintone → zaico」はその後です。

**zaico → kintone(zaico の在庫が、kintone に入る)**

- 欄は、zaico が自動で作ります。こちらで用意する必要はありません。
- zaico の在庫データ 1 件が、kintone の 1 レコードになります。同じ品番でも、棚が違えば在庫ID が別なので、別のレコードになります。
- 入る項目は、在庫ID・物品名・数量・保管場所・単位・カテゴリ・QRコード/バーコードの値・予定フリー在庫数・作成日・更新日などです。
- zaico に足してある追加項目も、欄になって入ります。
- すぐには入りません。私が試した時は、1 時間ほど待ちました。

**kintone → zaico(kintone で直した中身が、zaico に戻る)**

- kintone のアプリに、zaico のプラグインを入れます。設定は、API トークン・プランの種類・拠点 ID の 3 つです。
- 画面でレコードを足す・直す・消すと、すぐに zaico に反映されました。
- 消した時は、zaico の在庫データも消えます。間違って消すと影響が大きいので、アプリの削除の権限は絞っておくと安心です。
- 足した時は、zaico に在庫データが出来て、在庫ID が自動で入りました。
- 数量も、直して保存すると zaico の数が変わりました。

**2 つをつなぐ鍵は「KINTONE_SKU」**

設定が済むと、zaico の側に「KINTONE_SKU」という追加項目が自動で出来ます。kintone のレコード ID を入れておく欄です(公式の FAQ より)。

- KINTONE_SKU が空の在庫: 同期すると kintone にレコードが新しく作られ、そのレコード ID が入ります。
- KINTONE_SKU に値がある在庫: 同期すると、そのレコードが更新されます。

**出来ない事(公式の FAQ より・2026 年 12 月時点)**

- kintone の側で作った追加項目は、zaico に反映されません。追加項目は zaico の側で作ります。
- zaico に登録した画像は、kintone に入りません。

**画面の操作でしか、反映されない**

![公式の連携の向きと速さ。zaico から kintone は 1 時間ほど遅れて入り、kintone から zaico は画面の操作ですぐ反映される](/assets/blog/img/kintone-zaico-fig2.png "向きで速さが違い、画面の操作でない更新は届きません")

- CSV の読み込みでレコードを足しても、zaico には反映されませんでした。
- その CSV で入れたレコードを、後から画面で直して保存しても、在庫ID は付きませんでした。zaico に在庫データが出来るのは、画面で新しく足した時だけです。
- 反映されるのは、人が画面で足す・直す・消す時です。
- ほかのプラグインや自作の仕組みが裏で数を書き換える時も、同じく反映されない見込みです(こちらは試していません)。

**もう kintone に在庫のアプリがある方へ**

上の事から、今あるレコードを zaico に後から上げる事は、この連携では出来ません。

始める時は、zaico の側に在庫データを入れて、「zaico → kintone」の同期で kintone にレコードを作ってもらう順番になります。

**分からなかった事**

- 在庫の予約と引き当て。連携の設定には、それらしいメニューが見当たりませんでした。要る方は、入れる前に zaico に確かめてください。

### 道 2: API で自分でつなぐ

zaico には公開の API(v2)があります。私の現場は、こちらです。

kintone の画面で入荷や棚の移動を登録すると、kintone から zaico の数が書き換わります。

API は、どのプランでも使えるわけではありません。

私の現場はベーシックです。契約した時、下のプラン(当時の名前はライト)では API が使えませんでした。

今のプランでどこから使えるかは、申し込む前に zaico に確かめてください。
### どちらの道を選ぶか

![公式の連携で足りる場面と、API が要る場面を並べた図](/assets/blog/img/kintone-zaico-fig3.png "どちらの道を選ぶかの目安です")

日本版の kintone を使っているなら、先に公式の連携を試してください。

在庫データを作る・数を直す・中身を見る、までが、コードを書かずに出来ます。

API で自分でつなぐのは、次のどれかに当たる時です。

- 米国版(kintone.com)を使っている。
- 入荷や棚の移動を、ボタン 1 つの決まった手順にしたい(探す → 無ければ作る → 数を足す、を 1 回で)。
- 途中で止まった時に、どこまで進んだかを記録に残したい。
- 画面の操作ではなく、ほかの仕組みから数を動かしたい。
- kintone の品目マスタを正にして、そこから棚ごとの在庫データを作りたい。
- 使う分を先に予約して、引き当てたい。

私の現場は、1 つ目の理由で API にしました。作ってみて、2 つ目と 3 つ目が出来るようになりました。


## 役割の分け方

私の現場では、同じ部品が「この棚に 120 個、あの棚に 328 個」と置いてあります。

棚は数百か所、部品は約 100 種です。

役割は、こう分けました。

- 部品のマスタと部品表: kintone が正
- 今、棚にある在庫: zaico が正
- zaico は人が直接触らず、kintone から API で動かす

私の使い方では、zaico の在庫は、棚と品番の組み合わせで 1 件になります。棚の 1 マスごとの数を持つのに向いた形です。

zaico は、品目のマスタを先に作り込まなくても、在庫を 1 件ずつ足していけます。だから始めやすく、融通がききます。

その分、「品目は 1 つ、置き場所はいくつも」というつながりは、自分で持つ事になります。私の現場では、そこを kintone のマスタが受け持っています。

この形にしてから、作業する人が品番を間違えなくなりました。マスタから在庫を作るからです。

kintone での入荷から在庫までも、切れ目なくつながりました。

### 現場の人が触るのは、kintone の画面だけ

![kintone の画面のボタンから API で zaico を動かす図。人は zaico を開かない](/assets/blog/img/kintone-zaico-fig4.png "人が触るのは kintone のボタンだけで、zaico は裏で動きます")

現場の人は、zaico のアプリを開きません。

入荷・棚入れ・棚の移動のための画面を、kintone の中に作ってあります。

作業する人は、その画面でボタンを押すだけです。押すと、kintone から zaico の数が書き換わります。

zaico のスマホの読み取りは、私の現場では使っていません。

### 予約と引き当ても、kintone のボタンから

使う分を先に押さえる「予約と引き当て」も、kintone の画面に用意しています。

ボタンを押すと、API で zaico に反映されます。zaico の側では、出庫(出荷)の機能を使っています。

この形に決めるまでの経緯(全部 kintone に作ってやめた話)は、Qiita に書いています: [kintone で在庫管理を全部作れた。でも、やめました](https://qiita.com/PlugBits/items/fd0b65aaca42c5b417e2)


## API の最小の形

「kintone がマスタ、zaico が在庫」にする時、つなぐのは zaico の公開 API(v2)です。説明書は [ZAICO Public API V2](https://public-docs.zaico.co.jp/public-api-v2-doc/openapi.html) にあります。

### 先に用意する物

- zaico の「設定」→「利用機能設定」で、API を使えるようにする(管理者)。
- アカウント設定に出る API トークン。
- 会社の ID(company_id)。API の URL に入ります。分からなければ、`GET /api/v2/orgs/profile/me.json` の返事の `joined_companies` に載っています。

### 使う口

| やりたい事 | 口 |
|---|---|
| 棚と品番で在庫データを探す | `GET …/inventories.json?code=品番&place=棚` |
| 在庫データを作る | `POST …/inventories.json` |
| 数を書き換える | `PUT …/inventories/{id}.json` |
| 出庫を記録する | `POST …/packing_slips.json` |

`…` は `https://web.zaico.co.jp/api/v2/orgs/companies/{company_id}` です。

出庫は、状態を `completed_delivery`(出庫済み)にした時だけ、在庫が減ります。

### 最小のコード

kintone の JavaScript カスタマイズから `kintone.proxy` で呼ぶ形です。

私の現場で動かしているコードから、要る所だけを書き直しました。

```js
const ZAICO = 'https://web.zaico.co.jp/api/v2/orgs/companies/' + COMPANY_ID;

// 共通: zaico を呼ぶ。本文は文字にして渡す
async function zaico(path, method, body) {
  const [text, status] = await kintone.proxy(
    ZAICO + path, method,
    { 'Authorization': 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    method === 'GET' || body == null ? {} : JSON.stringify(body)
  );
  const json = text ? JSON.parse(text) : null;
  if (status < 200 || status >= 300) {
    // 誤りの中身は detail に入って返る
    throw new Error('zaico ' + status + ': ' + (json && (json.detail || json.title) || ''));
  }
  return json;
}

// 棚 × 品番で 1 件を探す
async function findInventory(code, place) {
  const q = '?code=' + encodeURIComponent(code) + '&place=' + encodeURIComponent(place);
  const res = await zaico('/inventories.json' + q, 'GET');
  // place は部分一致で返るので、自分で完全一致に絞る
  const rows = (res.data || []).filter((r) => r.code === code && r.place === place);
  if (rows.length > 1) throw new Error('同じ棚と品番の在庫データが 2 件以上あります');
  return rows[0] || null;
}

// 無ければ作る
async function createInventory(code, name, place, quantity) {
  const res = await zaico('/inventories.json', 'POST', {
    title: name,                 // 必須
    code: code,                  // kintone の品番。探す時の鍵
    place: place,                // 棚
    quantity: String(quantity),  // 数は文字で渡す
  });
  return res.data;
}

// 数を書き換える(足し引きではなく、その数にする)
async function setQuantity(inventory, quantity) {
  // title と quantity だけ送る。ほかの欄を送らないので、棚は変わらない
  const res = await zaico('/inventories/' + inventory.id + '.json', 'PUT', {
    title: inventory.title,
    quantity: String(quantity),
  });
  return res.data;
}
```

入荷を kintone に登録した時の流れは、こうなります。

1. `findInventory(品番, 棚)` で探す。
2. 無ければ `createInventory` で作る。
3. あれば、今の数に入荷の数を足して `setQuantity` で書き換える。

### コードを書いて分かった事

- **本文は文字にして渡す**: `kintone.proxy` に渡す本文は、`JSON.stringify` で文字にします。
- **棚は部分一致で返る**: 「A-1」で探すと「A-10」も返ります。返ってきた中から、完全に同じ物だけを自分で選びます。
- **数は「その数にする」**: 書き換えは足し引きではありません。今の数を読んでから、計算した数を送ります。
- **書き換えは、変える欄だけ送る**: 読んだ中身をそのまま送り返すと、変えたくない欄まで触る事になります。
- **トークンを画面のコードに書かない**: 画面のコードは、使う人全員が読めます。プラグインの秘匿の設定か、間に置くサーバーを通します。

### 途中で止まった時に、追えるようにする

zaico の数は「読んで、計算して、書く」で変えます。kintone と zaico の 2 か所を続けて書くので、途中で止まる事があります。

たとえば、zaico の数は変わったのに、kintone の入荷の記録が更新できなかった、という形です。

私の現場では、次の 4 つで備えています。

- **先に「作業の記録」を kintone に 1 件作る**: どの品番を、どの棚からどの棚へ、いくつ動かすか。zaico を動かすのは、その後です。
- **記録に進み具合を持たせる**: 「移す先まで済んだ」「全部済んだ」「誤り」のように、どこまで進んだかを状態で残します。動かす前と後の数も、一緒に控えます。
- **片方だけ済んだ時は、そう書き残す**: 「zaico は変わったが、kintone は更新できなかった」と記録に足します。後で人が見て、続きから直せます。
- **kintone の側は、同時の書き換えを弾く**: レコードを更新する時に、読んだ時点の版(revision)を付けます。その間にほかの人が書き換えていたら、更新は誤りになって止まります。同じボタンの 2 度押しも、画面の側で受け付けません。

zaico の側で「同時に 2 人」を止める仕組みは、入れていません。入口を kintone の 1 つにして、kintone の側で止めています。

### つなぐ時に決めておく事

- **鍵は品番**: zaico の `code` に kintone の品番を入れておくと、どちらからでも同じ品目を引けます。
- **在庫データは「棚 × 品番」で 1 件にした**: zaico の在庫データは、保管場所を 1 つ持ちます。同じ部品が 2 つの棚にあれば、在庫データは 2 件にしています。「この棚に 120 個」と「あの棚に 328 個」は、別の 1 件ずつになります。
- **マスタは kintone に置いた**: 私の現場では、品目の正を kintone に持ち、そこから棚ごとの在庫データを作っています。品名や単位を直す所が、kintone の 1 か所で済みます。
- **zaico を人が直接直さない**: 直す入口を kintone に 1 つにすると、ずれた時に追う場所が 1 つで済みます。

## まとめ

- zaico は、在庫の事だけを手軽に持てるサービスです。kintone とは、公式の連携と API の 2 つの道でつなげます。
- 公式の連携は、日本版の kintone で使えます。画面で足す・直す・消すと、すぐ zaico に反映されます。zaico から kintone へは、1 時間ほど遅れて入ります。
- CSV の読み込みや、裏から数を書き換える仕組みは、公式の連携では反映されません。
- そこまで要る時と、米国版の kintone を使う時は、API でつなぎます。先に「作業の記録」を作り、どこまで進んだかを残す形にしておくと、途中で止まっても追えます。

やる事は、こうです。

1. zaico に在庫データを 5〜10 件入れる。公式の連携が使えるのはベーシック以上なので、お試しの間に連携まで試せるかは、先に zaico に確かめます。
2. 公式の連携を設定して、kintone にレコードが出来るのを見る(1 時間ほど待ちます)。
3. kintone の画面で数を直して、zaico の数が変わるのを見る。
4. 自分の仕事が「画面で 1 件ずつ」で回るなら、そのまま使う。回らない所が出たら、そこだけ API で足す。

## 質問があれば

kintone と zaico のつなぎ方で、分からない所や「うちの場合はどうなる?」があれば、聞いてください。

現場で試した範囲で、お答えします。

- メール: [support@plugbits.app](mailto:support@plugbits.app)

「こういう事が出来るプラグインが欲しい」という声も、歓迎です。作る時の参考にします。
