# React × Spring Boot Todo App

[English](README.md) | **日本語**

![スクリーンショット](docs/screenshot.png)

React(TypeScript)のフロントエンドと、Spring Boot の REST API で作った Todo アプリです。
1つのリポジトリに `frontend/` と `backend/` を置いています。

| | 技術 |
|---|---|
| frontend | React 19 / React Router 8 / TypeScript 7 / Vite 8 / lottie-web |
| backend | Spring Boot 4.2 / Java 21 / Spring Data JPA / Spring Security / MySQL |

## API(backend)

| メソッド | パス | 内容 |
|---|---|---|
| POST | `/auth/register` | ユーザー登録(JSON) |
| POST | `/auth/login` | ログイン(フォーム形式の `username` と `password`) |
| POST | `/auth/logout` | ログアウト |
| GET | `/auth/me` | ログイン中のユーザー。未ログインなら204 |
| GET | `/task/getAll` | 一覧 |
| GET | `/task/get/{id}` | 1件取得 |
| POST | `/task/add` | 作成 |
| PUT | `/task/update/{id}` | 更新 |
| DELETE | `/task/delete/{id}` | 削除 |

`title` と `url` は必須で、それぞれ255文字までです。`url` は http(s) のみ受け付けます。
入力が不正なら400、存在しないidなら404を返します。

`/task/**` はログインが必要で(未ログインは401)、自分のタスクだけを返します。
POST・PUT・DELETE では、Cookie の `XSRF-TOKEN` の値を `X-XSRF-TOKEN` ヘッダーに入れて送ります。

## 起動方法

Java 21以上、Node.js 22.22.2以上(24系は24.15以上)、MySQL が必要です。

データベースと、そのデータベースだけを操作できるユーザーを作ります。

```sql
CREATE DATABASE springboot_react;
CREATE USER 'todo'@'localhost' IDENTIFIED BY '<パスワード>';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES ON springboot_react.* TO 'todo'@'localhost';
```

```bash
# backend(http://localhost:8080)
cd backend
cp .env.example .env   # .env の DB_PASSWORD にパスワードを書く
./mvnw spring-boot:run

# frontend(http://localhost:3000)
cd frontend
npm install
npm start
```

Vite の開発サーバーが `/task/` と `/auth/` を backend に転送します。
本番ではフロントエンドと API を同じオリジンで配信し、存在しないパスには `index.html` を返してください。

http://localhost:3000 を開いてユーザー登録します。ログイン機能を足す前のタスクは、**最初に**登録したユーザーに引き継がれます。

backend は次の値を `backend/.env` か環境変数から読みます(両方あれば環境変数を優先)。
`.env` は git の対象外です。

| 変数 | 使う側 | 省略時 |
|---|---|---|
| `DB_URL` | backend | `jdbc:mysql://localhost/springboot_react` |
| `DB_USERNAME`, `DB_PASSWORD` | backend | なし(必須) |
| `SERVER_ADDRESS` | backend | `127.0.0.1` |
| `CORS_ALLOWED_ORIGINS` | backend | `http://localhost:3000`(カンマ区切り) |
| `COOKIE_SECURE` | backend | `false`(HTTPS で使うときは `true`) |

### テスト

```bash
cd backend && ./mvnw verify   # メモリ上のH2を使うので MySQL は不要
cd frontend && npm test
```

## セキュリティ

- ログインはサーバー側のセッション方式です。Cookie は HttpOnly・SameSite=Strict で、CSRF 対策も入れています。パスワードは bcrypt でハッシュ化して保存します。
- パスワードを10回続けて間違えると、そのアカウントを15分間ロックします。
- 初期設定では `127.0.0.1` でだけ待ち受けます。公開するときは HTTPS にして `COOKIE_SECURE=true` を設定してください。アプリに接続できる人は誰でもユーザー登録できます。
- CORS は設定したフロントエンドのオリジンだけを許可します。
- 入力はサーバー側で検証します。保存とリンク表示は http(s) の URL に限り、`javascript:` リンクを防ぎます。
- レスポンスにセキュリティヘッダーを付け、ビルドしたページには Content-Security-Policy を入れています。

## 履歴について

もとは `-Frontend` / `-Backend` の別リポジトリを submodule でまとめていました。
`git subtree` で取り込んでいるため、分かれていた期間のコミット履歴もこのリポジトリに残っています。
