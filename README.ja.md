<p align="center">
  <a href="https://opensource.org/licenses/ISC"><img src="https://img.shields.io/badge/License-ISC-blue.svg" alt="ライセンス: ISC" /></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg" alt="Node.js バージョン" /></a>
  <a href="https://react.dev"><img src="https://img.shields.io/badge/React-18-61DAFB.svg?logo=react&logoColor=white" alt="React" /></a>
  <a href="https://expressjs.com"><img src="https://img.shields.io/badge/Express-4-000000.svg?logo=express&logoColor=white" alt="Express" /></a>
  <a href="https://www.prisma.io"><img src="https://img.shields.io/badge/Prisma-MongoDB-2D3748.svg?logo=prisma&logoColor=white" alt="Prisma MongoDB" /></a>
  <a href="#-アクセシビリティとキーボードナビゲーション-wcag-21-aa"><img src="https://img.shields.io/badge/WCAG-2.1%20AA-purple.svg" alt="WCAG 2.1 AA" /></a>
</p>

# 🛡️ Pass-N-Go — モジュール式フルスタックCAPTCHAミドルウェアスイート

🌍 **言語オプション**: [English (英語)](README.md) | **日本語 (現在の言語)**

---

Pass-N-Goは、**Node.js、Express、Prisma、MongoDB、React**向けに作られた、安全で開発者に優しく、カスタマイズが簡単なCAPTCHAパッケージです。不要な画像ファイルを保存したりプロジェクトを肥大化させたりすることなく、自動ボット、スパムスクリプト、不正な自動攻撃からバックエンドAPIをしっかりと保護します。

## 🌐 ライブ対話型デモ
👉 **[Pass-N-Go ライブデモを試す](https://pass-n-go-captcha.up.railway.app/)**

---

## 📸 メディアとインターフェースショーケース

### 🚀 インタラクティブデモ＆フローの紹介

<p align="center">
  <b>⚡ 概要ヒーロー ライブプレビュー</b><br/>
  <img src="docs/assets/pass-n-go-landing.gif" alt="概要ヒーロー ライブプレビュー" width="850" />
</p>

アプリケーションでのPass-N-Goの活用例:

<table width="100%">
  <tr>
    <td width="50%" align="center" valign="top">
      <b>📋 フォーム保護の送信フロー</b><br/><br/>
      <img src="docs/assets/pass-n-go-protected-form.gif" alt="フォーム保護の送信フロー" width="100%" /><br/><br/>
      <sub>📋 <b>フォーム保護フロー:</b> お問い合わせ/ログインフォーム送信パイプラインの保護。</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <b>🔐 保護されたページへのアクセス</b><br/><br/>
      <img src="docs/assets/pass-n-go-protected-page.gif" alt="保護されたページへのアクセス" width="100%" /><br/><br/>
      <sub>🔐 <b>保護されたエンドポイントルーティング:</b> Expressルートガード（protectRoute）によるライブ検証。</sub>
    </td>
  </tr>
</table>

### 🎨 ダーク＆ライトテーマモード
フロントエンドコンポーネントは自動のダークモードとライトモードをサポートしており、アプリケーションのデザインシステムにシームレスに調和します:

<table width="100%">
  <tr>
    <td width="50%" align="center">
      <b>🌒 ダークテーマ (デフォルト)</b><br/><br/>
      <img src="docs/assets/pass-n-go-dark.png" alt="Pass-N-Go ダークテーマ" width="285" />
    </td>
    <td width="50%" align="center">
      <b>☀️ ライトテーマ</b><br/><br/>
      <img src="docs/assets/pass-n-go-light.png" alt="Pass-N-Go ライトテーマ" width="285" />
    </td>
  </tr>
</table>

### ♿ アクセシビリティとキーボードナビゲーション (WCAG 2.1 AA)
Pass-N-Goはアクセシビリティを最優先に設計されています。`Tab`キーを押すと、スクリーンリーダー利用者やキーボード操作向けの3x3対話型オーバーレイグリッドにフォーカスが当たります。

<table width="100%">
  <tr>
    <td width="40%" align="center">
      <b>⌨️ キーボードグリッド オーバーレイモード</b><br/><br/>
      <img src="docs/assets/pass-n-go-keyboard-accessibility.gif" alt="キーボードグリッド オーバーレイ" width="340" />
    </td>
    <td width="60%" align="center">
      <b>♿ ARIAライブ領域のアナウンス</b><br/><br/>
      <img src="docs/assets/pass-n-go-aria-accessibility.gif" alt="ARIAライブ領域のアナウンス" width="100%" />
    </td>
  </tr>
</table>

---

## 🎯 ユースケース

1. **公開フォームの保護:** 会員登録、お問い合わせ、ログイン画面などでのスパム送信を防ぎます。
2. **APIの保護:** ログイン画面やパスワードリセットなど、重要なAPI（例: `/api/login` や `/api/reset-password`）に対する自動アクセスや連続攻撃をブロックします。
3. **転売・不正ボット対策:** チケット予約、商品の購入決済、ネット投票などを自動で行う購入ボット（購入プログラム）からページを保護します。
4. **段階的なアクセス制限:** IP制限でユーザーを完全にブロックしてしまう前に、不審なアクセスに対してのみCAPTCHAを表示して確認することができます。

---

## 🛠️ 実装アプローチとコアアーキテクチャ

Pass-N-Goは、Node/ExpressバックエンドパッケージとReactクライアントサイドパッケージを標準的なHTTPリクエストを介して接続します。

### 1. サーバー主導の安全な検証
不正を防ぐため、すべての判定はサーバー側で行われます。サーバーが「どのアイコンをクリックさせるか」を決め、アクティブなセッションを管理し、クリック位置が正しいかを判定します。クライアント（ブラウザ）は、ユーザーがクリックした位置（％単位の縦横座標）を取得してサーバーに送るだけの役割に徹します。

### 2. グリッド画像の動的な自動生成
サーバーやデータベースの容量を圧迫しないよう、軽量で高速な仕組みを採用しています。
* 数千パターンのグリッド画像をあらかじめ保存しておくのではなく、サーバーには約30個のシンプルなアイコン画像だけを保存しています。
* ユーザーからリクエストがあった際に、サーバーは `node-canvas` を使ってアイコンをランダムに並べた3x3のグリッド画像をその場で合成します。
* 毎回ランダムに生成されるため、パターンの数は数百万通りになり、ボットが事前にクリックする場所を予測することは不可能です。

### 3. スマートな不正・ボット検知
* **スピード制限 (早すぎる操作のブロック):** チャレンジ開始から1.5秒未満での回答送信は、ボットによる自動操作とみなして即座に却下します。
* **機械的なクリック間隔の検知:** クリックとクリックの間の時間をチェックします。例えば「1.00秒ごとに正確にクリックする」といった機械的で規則正しい操作パターンは自動的に検出され、ブロックされます。
* **クリック回数制限 (スロットリング):** 当たり判定の総当たり攻撃を防ぐため、1つのトークンで試行できるクリック回数は最大5回までに制限されています。
* **「画面にない」ハニーポット（おとり機能）:** 画面上に指示されたアイテムが存在しないチャレンジを混ぜることがあります。人間は「画面上にありません」というボタンを簡単に選択できますが、手当たり次第に画面をクリックするボットは適当なセルを選んでしまい、検証に失敗します。
* **即時のセッションリセット:** 検証エラーやタイムアウトが発生した場合、サーバーはすぐにそのセッションデータを削除します。これにより、同じデータを再利用した攻撃（リプレイ攻撃）を完全に防ぎます。

---

## 📁 リポジトリ構造

このプロジェクトは、3つのワークスペースフォルダを含むnpmモノレポとして構成されています。

```
pass-n-go/
├── packages/
│   ├── pass-n-go-server/      # Express バックエンドルーターおよびルート保護ミドルウェア
│   │   ├── prisma/
│   │   │   └── schema.prisma  # データベースモデル (Challenge & CaptchaSession)
│   │   ├── public/assets/     # 高コントラストなアイコンアセット (~30個のベクター透過PNG)
│   │   └── src/               # ルーティング、テレメトリ、キャンバス描画のコアロジック
│   └── pass-n-go-client/      # React Captcha フロントエンドコンポーネント
│       ├── src/
│       │   ├── PassNGoCaptcha.jsx  # メインの対話型 React コンポーネント
│       │   └── PassNGoCaptcha.css  # ライト/ダークテーマ対応スタイルシート＆アニメーション
│       └── index.js
└── sandbox/
    └── express-react-demo/    # Express と Vite React を使用した統合サンドボックス
```

---

## ⚙️ インストールとセットアップ

### 前提条件
* **Node.js** (v18以上推奨)
* **MongoDB データベース** (無料の MongoDB Atlas クラウドサービスで十分動作します)
* **Canvas ビルドツール** (画像を生成するために必要です。もしインストール中にエラーが発生した場合は、[node-canvasのインストールガイド](https://github.com/Automattic/node-canvas#compiling)を確認してください。)

### 1. リポジトリのセットアップ
リポジトリをクローンし、ルートディレクトリからすべてのモノレポ依存関係をインストールします。
```bash
git clone https://github.com/createlsgo/pass-n-go.git
cd pass-n-go
npm install
```

### 2. バックエンドパッケージのセットアップ (pass-n-go-server)
サーバーパッケージに移動し、環境変数とPrismaをセットアップします。
```bash
cd packages/pass-n-go-server
```

MongoDB Atlas接続文字列を含む `.env` ファイルを作成します。
```env
DATABASE_URL="mongodb+srv://<username>:<password>@<cluster>.mongodb.net/pass-n-go?retryWrites=true&w=majority"
```

Prismaクライアントを生成し、データベースのシードスクリプトを実行して、30個のデフォルトベクターアイコンチャレンジを投入します。
```bash
# クライアントの生成
npx prisma generate

# MongoDB Atlasへチャレンジをシード
npx prisma db seed
```

### 3. サンドボックス統合デモの実行
`sandbox` フォルダには、ローカルモノレポパッケージと事前にリンクされたExpressアプリとReactアプリが含まれています。これらを同時に実行するには、ルートディレクトリで2つのターミナルタブを開きます。

* **タブ 1: サンドボックスバックエンドの起動**
  ```bash
  cd sandbox/express-react-demo
  npm run server
  ```
  *(http://localhost:4000 で起動)*

* **タブ 2: サンドボックスフロントエンドの起動**
  ```bash
  cd sandbox/express-react-demo
  npm run dev
  ```
  *(http://localhost:5173 で起動)*

---

## 💻 クイックスタートと統合コード

実装フローの完全な詳細については、[実装フロー＆チュートリアル](implementation_flow_tutorial.md) を確認してください。

### バックエンドの統合 (Express)
`configureCaptcha` を使用してCAPTCHAルーターを作成し、保護したいPOSTエンドポイントに `protectRoute` ミドルウェアを追加します。

```javascript
// server.js
import express from 'express';
import { configureCaptcha, protectRoute } from 'pass-n-go-server';

const app = express();
app.use(express.json());

// 1. CAPTCHA APIエンドポイントの登録 (/start と /validate)
app.use('/api/captcha', configureCaptcha());

// 2. 保護したい独自の機密エンドポイントに protectRoute を追加
app.post('/api/submit-form', protectRoute, (req, res) => {
  // 検証成功時、リクエストオブジェクトにセッション詳細が添付されます
  const { token, createdAt } = req.captchaSession;
  
  res.status(200).json({
    success: true,
    message: "Captcha検証に合格しました！",
    token
  });
});

app.listen(4000);
```

### フロントエンドの統合 (React)
Reactフォームにフロントエンドコンポーネントをインポートしてマウントします。

```jsx
// App.jsx
import { useState } from 'react';
import { PassNGoCaptcha } from 'pass-n-go-client';

export default function MyForm() {
  const [captchaToken, setCaptchaToken] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!captchaToken) {
      alert("CAPTCHAを解いてください！");
      return;
    }

    const response = await fetch('/api/submit-form', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-captcha-token': captchaToken // トークンヘッダーの送信
      },
      body: JSON.stringify({ data: "my-payload" })
    });
    
    const result = await response.json();
    console.log(result);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input type="text" placeholder="お名前" required />
      
      {/* CAPTCHA ウィジェットコンテナ (apiBaseUrlのデフォルト値は "/api/captcha" です) */}
      <PassNGoCaptcha 
        theme="dark"
        onSuccess={(token) => setCaptchaToken(token)}
        onError={(err) => console.error("Captchaエラー:", err)}
      />

      <button type="submit">フォーム送信</button>
    </form>
  );
}
```

---

## ♿ アクセシビリティ機能
* **スクリーンリーダー対応:** 進捗状況や現在のステップは、`aria-live="polite"` 領域を通じて自動で音声読み上げされます。
* **高コントラストとフォーカス表示:** 視覚的なアウトラインや色のコントラストは、アクセシビリティの標準規格であるWCAG 2.1 AAを意識して設計されています。
* **キーボード操作:** ユーザーは `Tab` キーや矢印キーを使ってグリッド内を移動し、決定キー（`Enter` または `Space`）で選択することができます。

---

## 📄 ライセンス
ISCライセンス。自由にコピー、変更、配布してください。
